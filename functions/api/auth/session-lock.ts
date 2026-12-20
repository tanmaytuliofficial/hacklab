interface LockEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: LockEnv;
}

interface ActiveSessionRecord {
  token: string;
  updatedAt: string;
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const supabaseUrl = (context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ ok: true, valid: true, unconfigured: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = (await context.request.json()) as {
      action?: 'register' | 'check' | 'clear';
      userId?: string;
      email?: string;
      sessionToken?: string;
    };

    const action = body.action || 'check';
    const sessionKey = (body.email || body.userId || '').trim().toLowerCase();
    const token = (body.sessionToken || '').trim();

    if (!sessionKey || !token) {
      return new Response(JSON.stringify({ ok: true, valid: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const readRes = await fetch(
      `${supabaseUrl}/rest/v1/website_content?key=eq.active_sessions&select=content`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );

    let map: Record<string, ActiveSessionRecord> = {};
    if (readRes.ok) {
      const rows = (await readRes.json()) as Array<{
        content?: Record<string, ActiveSessionRecord>;
      }>;
      if (rows[0]?.content && typeof rows[0].content === 'object') {
        map = rows[0].content;
      }
    }

    const saveMap = async () => {
      await fetch(`${supabaseUrl}/rest/v1/website_content`, {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          key: 'active_sessions',
          content: map,
          updated_at: new Date().toISOString(),
        }),
      });
    };

    if (action === 'register') {
      map[sessionKey] = {
        token,
        updatedAt: new Date().toISOString(),
      };
      await saveMap();
      return new Response(JSON.stringify({ ok: true, valid: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (action === 'clear') {
      if (map[sessionKey]?.token === token) {
        delete map[sessionKey];
        await saveMap();
      }
      return new Response(JSON.stringify({ ok: true, valid: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // action === 'check'
    const current = map[sessionKey];
    if (!current || !current.token) {
      // No lock recorded yet (legacy session) — claim it cleanly
      map[sessionKey] = {
        token,
        updatedAt: new Date().toISOString(),
      };
      await saveMap();
      return new Response(JSON.stringify({ ok: true, valid: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const valid = current.token === token;
    return new Response(JSON.stringify({ ok: true, valid }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: true, valid: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
