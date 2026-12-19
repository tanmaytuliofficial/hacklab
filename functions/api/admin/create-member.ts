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
        error: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for centralized member creation.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await context.request.json()) as {
      email?: string;
      password?: string;
      username?: string;
      fullName?: string;
      role?: string;
      designation?: string;
      divisionId?: string;
      memberId?: string;
      college?: string;
      course?: string;
      year?: string;
      phone?: string;
    };

    const email = (body.email || '').trim().toLowerCase();
    const fullName = (body.fullName || '').trim();
    const password = body.password || `HackLab#${Math.random().toString(36).slice(2, 10)}`;

    if (!email || !fullName) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Email and full name are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 1. Create user in Supabase Auth (auth.users)
    const authRes = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          username: body.username || undefined,
          role: body.role || 'TEAM_MEMBER',
          designation: body.designation || 'Member',
          member_id: body.memberId || undefined,
        },
      }),
    });

    const authData = (await authRes.json()) as { id?: string; msg?: string; message?: string };
    let userId = authData.id;

    if (!authRes.ok || !userId) {
      // If user already exists in auth.users, look them up and upsert their profile
      const listRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?per_page=200`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      });
      if (listRes.ok) {
        const listPayload = (await listRes.json()) as {
          users?: Array<{ id: string; email?: string }>;
        };
        const existing = (listPayload.users || []).find(
          (u) => u.email && u.email.toLowerCase() === email
        );
        if (existing) {
          userId = existing.id;
        }
      }

      if (!userId) {
        return new Response(
          JSON.stringify({ ok: false, error: authData.msg || authData.message || 'Failed to create auth user.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // 2. Upsert into unified public.profiles table
    const profilePayload = {
      id: userId,
      email,
      username: body.username || null,
      full_name: fullName,
      role: body.role || 'TEAM_MEMBER',
      designation: body.designation || 'Member',
      division_id: body.divisionId || null,
      member_id: body.memberId || `HL-${Date.now().toString().slice(-4)}`,
      college: body.college || null,
      course: body.course || null,
      year: body.year || null,
      phone: body.phone || null,
      status: 'active',
      points: 100,
    };

    let profileRes = await fetch(`${supabaseUrl}/rest/v1/profiles`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify(profilePayload),
    });

    if (!profileRes.ok) {
      const errText = await profileRes.text();
      if (errText.includes('23503') || errText.includes('profiles_division_id_fkey')) {
        profileRes = await fetch(`${supabaseUrl}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=representation',
          },
          body: JSON.stringify({ ...profilePayload, division_id: null }),
        });
      } else {
        return new Response(
          JSON.stringify({ ok: false, error: `Auth user created, but profile insert failed: ${errText}` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    if (!profileRes.ok) {
      const errText = await profileRes.text();
      return new Response(
        JSON.stringify({ ok: false, error: `Auth user created, but profile insert failed: ${errText}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Remove from removed_members blocklist if this email/id was previously deleted
    try {
      const remRes = await fetch(
        `${supabaseUrl}/rest/v1/website_content?key=eq.removed_members&select=content`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      );
      if (remRes.ok) {
        const rows = (await remRes.json()) as Array<{ content?: Array<{ id?: string; email?: string }> }>;
        const list = rows[0]?.content;
        if (Array.isArray(list) && list.length > 0) {
          const filtered = list.filter(
            (item) =>
              (item.email || '').trim().toLowerCase() !== email &&
              (item.id || '').trim().toLowerCase() !== userId!.toLowerCase()
          );
          if (filtered.length !== list.length) {
            await fetch(`${supabaseUrl}/rest/v1/website_content`, {
              method: 'POST',
              headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
                'Content-Type': 'application/json',
                Prefer: 'resolution=merge-duplicates',
              },
              body: JSON.stringify({
                key: 'removed_members',
                content: filtered,
                updated_at: new Date().toISOString(),
              }),
            });
          }
        }
      }
    } catch {
      // Non-fatal
    }

    return new Response(
      JSON.stringify({ ok: true, id: userId }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Malformed request body.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
