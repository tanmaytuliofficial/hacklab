interface ResolveEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: ResolveEnv;
}

function normalizeDigits(val: string): string {
  return val.replace(/\D/g, '');
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const supabaseUrl = (context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !serviceKey) {
    return new Response(
      JSON.stringify({ ok: false, unconfigured: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await context.request.json()) as { identifier?: string };
    const clean = (body.identifier || '').trim();
    if (!clean) {
      return new Response(
        JSON.stringify({ ok: false }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const cleanHandle = clean.replace(/^@/, '');
    const digits = normalizeDigits(clean);

    // 1. Query public.profiles with service role key (bypasses RLS safely on server)
    const orFilters = [
      `username.ilike.${clean}`,
      `username.ilike.${cleanHandle}`,
      `member_id.ilike.${clean}`,
      `email.ilike.${clean}`,
    ];
    if (digits.length >= 7) {
      orFilters.push(`phone.ilike.%${digits.slice(-10)}%`);
    }

    const url = new URL(`${supabaseUrl}/rest/v1/profiles`);
    url.searchParams.set('select', 'email,phone');
    url.searchParams.set('or', `(${orFilters.join(',')})`);
    url.searchParams.set('limit', '1');

    const profileRes = await fetch(url.toString(), {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    });

    if (profileRes.ok) {
      const rows = (await profileRes.json()) as Array<{ email?: string; phone?: string | null }>;
      if (rows && rows.length > 0 && (rows[0]?.email || rows[0]?.phone)) {
        return new Response(
          JSON.stringify({
            ok: true,
            email: rows[0].email || undefined,
            phone: rows[0].phone || undefined,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // 2. Fallback: check Supabase Auth users metadata (in case username was saved in user_metadata)
    const authUsersRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?per_page=200`, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    });

    if (authUsersRes.ok) {
      const authPayload = (await authUsersRes.json()) as {
        users?: Array<{
          email?: string;
          phone?: string;
          user_metadata?: { username?: string; member_id?: string; phone?: string };
        }>;
      };
      const lower = clean.toLowerCase();
      const lowerHandle = cleanHandle.toLowerCase();
      const matched = (authPayload.users || []).find((u) => {
        const metaUser = (u.user_metadata?.username || '').replace(/^@/, '').toLowerCase();
        const metaId = (u.user_metadata?.member_id || '').toLowerCase();
        const emailPrefix = (u.email || '').split('@')[0].toLowerCase();
        const uDigits = normalizeDigits(u.phone || u.user_metadata?.phone || '');
        return (
          (u.email && u.email.toLowerCase() === lower) ||
          (metaUser && (metaUser === lowerHandle || metaUser === lower)) ||
          (metaId && metaId === lower) ||
          emailPrefix === lowerHandle ||
          (digits.length >= 7 && uDigits.length >= 7 && uDigits.slice(-10) === digits.slice(-10))
        );
      });

      if (matched && (matched.email || matched.phone)) {
        return new Response(
          JSON.stringify({
            ok: true,
            email: matched.email || undefined,
            phone: matched.phone || undefined,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(
      JSON.stringify({ ok: false }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
