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
      JSON.stringify({
        ok: false,
        unconfigured: true,
        error: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await context.request.json()) as {
      userId?: string;
      email?: string;
      newPassword?: string;
      fullName?: string;
      role?: string;
      memberId?: string;
    };

    const newPassword = (body.newPassword || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    let targetUid = (body.userId || '').trim();

    if (newPassword.length < 6) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Password must be at least 6 characters.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(targetUid) && email) {
      const listRes = await fetch(
        `${supabaseUrl}/auth/v1/admin/users?email=${encodeURIComponent(email)}`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      );
      if (listRes.ok) {
        const listData = (await listRes.json()) as { users?: Array<{ id: string; email?: string }> };
        const matched = listData.users?.find((u) => u.email?.toLowerCase() === email);
        if (matched) targetUid = matched.id;
      }
    }

    if (!uuidRegex.test(targetUid)) {
      if (!email) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Auth user not found for this member.' }),
          { status: 404, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const createRes = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password: newPassword,
          email_confirm: true,
          user_metadata: {
            full_name: body.fullName || email.split('@')[0],
            role: body.role || 'TEAM_MEMBER',
            member_id: body.memberId || '',
          },
        }),
      });

      if (!createRes.ok) {
        const errText = await createRes.text();
        return new Response(
          JSON.stringify({ ok: false, error: errText || 'Could not provision auth user.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const createdUser = (await createRes.json()) as { id: string };
      return new Response(
        JSON.stringify({ ok: true, id: createdUser.id, created: true }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const updateRes = await fetch(`${supabaseUrl}/auth/v1/admin/users/${targetUid}`, {
      method: 'PUT',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password: newPassword }),
    });

    if (!updateRes.ok) {
      const errText = await updateRes.text();
      return new Response(
        JSON.stringify({ ok: false, error: errText || 'Failed to update password.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Malformed request body.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
