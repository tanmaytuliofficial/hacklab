interface AdminEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: AdminEnv;
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const supabaseUrl = (context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !serviceKey) {
    return new Response(
      JSON.stringify({ ok: false, unconfigured: true, error: 'Supabase service key not configured.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await context.request.json()) as { id?: string; email?: string };
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let resolvedId = body.id && uuidRegex.test(body.id) ? body.id : undefined;
    const cleanEmail = (body.email || '').trim().toLowerCase();

    if (!resolvedId && !cleanEmail) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Member id or email is required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Resolve Auth UUID by email if needed
    if (!resolvedId && cleanEmail) {
      const usersRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?per_page=200`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      });
      if (usersRes.ok) {
        const usersPayload = (await usersRes.json()) as {
          users?: Array<{ id: string; email?: string }>;
        };
        const found = (usersPayload.users || []).find(
          (u) => u.email && u.email.toLowerCase() === cleanEmail
        );
        if (found) resolvedId = found.id;
      }
    }

    // 1. Delete from public.profiles
    const profileFilter = resolvedId
      ? `id=eq.${encodeURIComponent(resolvedId)}`
      : `email=ilike.${encodeURIComponent(cleanEmail)}`;

    const profileDelRes = await fetch(`${supabaseUrl}/rest/v1/profiles?${profileFilter}`, {
      method: 'DELETE',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    });

    if (!profileDelRes.ok) {
      const errText = await profileDelRes.text();
      return new Response(
        JSON.stringify({ ok: false, error: `Failed to delete profile: ${errText}` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Delete from Supabase Auth (auth.users) so auto-sync never re-adds them
    if (resolvedId) {
      const authDelRes = await fetch(
        `${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(resolvedId)}`,
        {
          method: 'DELETE',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      );

      if (!authDelRes.ok && authDelRes.status !== 404) {
        const errText = await authDelRes.text();
        return new Response(
          JSON.stringify({ ok: false, error: `Profile deleted, but auth user delete failed: ${errText}` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Malformed request.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
