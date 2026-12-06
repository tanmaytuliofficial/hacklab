export interface AuthEnv {
  HACKLAB_AUTH_USERNAME?: string;
  HACKLAB_AUTH_EMAIL?: string;
  HACKLAB_AUTH_MEMBER_ID?: string;
  HACKLAB_AUTH_PHONE?: string;
  HACKLAB_AUTH_PASSWORD_HASH?: string;
  HACKLAB_AUTH_PASSWORD?: string;
}

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function verifyPbkdf2Hash(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'pbkdf2_sha256') {
    return false;
  }

  const salt = hexToBytes(parts[1]);
  const expected = hexToBytes(parts[2]);

  const encoder = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBuffer = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt.buffer.slice(salt.byteOffset, salt.byteOffset + salt.byteLength) as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    expected.length * 8
  );

  return timingSafeEqualBytes(new Uint8Array(derivedBuffer), expected);
}

function matchesIdentifier(rawIdentifier: string, env: AuthEnv): boolean {
  const clean = rawIdentifier.trim().toLowerCase();
  if (!clean) return false;

  const cleanHandle = clean.replace(/^@/, '');
  const candidates = [
    env.HACKLAB_AUTH_USERNAME,
    env.HACKLAB_AUTH_EMAIL,
    env.HACKLAB_AUTH_MEMBER_ID,
  ]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.trim().toLowerCase());

  if (candidates.some((c) => c === clean || c.replace(/^@/, '') === cleanHandle)) {
    return true;
  }

  if (env.HACKLAB_AUTH_PHONE) {
    const inputDigits = normalizeDigits(rawIdentifier);
    const phoneDigits = normalizeDigits(env.HACKLAB_AUTH_PHONE);
    if (
      inputDigits.length >= 7 &&
      phoneDigits.length >= 7 &&
      inputDigits.slice(-10) === phoneDigits.slice(-10)
    ) {
      return true;
    }
  }

  return false;
}

export async function verifyServerLogin(
  identifier: string,
  password: string,
  env: AuthEnv
): Promise<{ configured: boolean; ok: boolean }> {
  const hasSecret = Boolean(env.HACKLAB_AUTH_PASSWORD_HASH || env.HACKLAB_AUTH_PASSWORD);
  const hasIdentity = Boolean(
    env.HACKLAB_AUTH_USERNAME || env.HACKLAB_AUTH_EMAIL || env.HACKLAB_AUTH_MEMBER_ID
  );

  if (!hasSecret || !hasIdentity) {
    return { configured: false, ok: false };
  }

  if (!matchesIdentifier(identifier, env) || !password) {
    return { configured: true, ok: false };
  }

  if (env.HACKLAB_AUTH_PASSWORD_HASH) {
    const ok = await verifyPbkdf2Hash(password, env.HACKLAB_AUTH_PASSWORD_HASH);
    return { configured: true, ok };
  }

  const encoder = new TextEncoder();
  const ok = timingSafeEqualBytes(
    encoder.encode(password),
    encoder.encode(env.HACKLAB_AUTH_PASSWORD || '')
  );
  return { configured: true, ok };
}
