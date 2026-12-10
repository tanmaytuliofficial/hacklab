interface ProfileEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: ProfileEnv;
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
    const body = (await context.request.json()) as {
      id?: string;
      email?: string;
      memberId?: string;
      list?: boolean;
    };

    if (body.list) {
      const listUrl = new URL(`${supabaseUrl}/rest/v1/profiles`);
      listUrl.searchParams.set('select', '*');
      listUrl.searchParams.set('order', 'joined_at.asc');

      const res = await fetch(listUrl.toString(), {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      });

      if (!res.ok) {
        return new Response(JSON.stringify({ ok: false }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const profiles = await res.json();
      return new Response(JSON.stringify({ ok: true, profiles }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const orFilters: string[] = [];
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (body.id && uuidRegex.test(body.id)) {
      orFilters.push(`id.eq.${body.id}`);
    }
    if (body.email) {
      orFilters.push(`email.ilike.${body.email.trim()}`);
    }
    if (body.memberId) {
      orFilters.push(`member_id.ilike.${body.memberId.trim()}`);
    }

    if (orFilters.length === 0) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(`${supabaseUrl}/rest/v1/profiles`);
    url.searchParams.set('select', '*');
    url.searchParams.set('or', `(${orFilters.join(',')})`);
    url.searchParams.set('limit', '1');

    const res = await fetch(url.toString(), {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    });

    if (!res.ok) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const rows = (await res.json()) as Array<Record<string, unknown>>;
    if (!rows || rows.length === 0) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, profile: rows[0] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
