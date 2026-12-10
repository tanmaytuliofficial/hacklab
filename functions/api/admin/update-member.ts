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
    const body = (await context.request.json()) as {
      id?: string;
      email?: string;
      username?: string;
      fullName?: string;
      avatarUrl?: string;
      role?: string;
      designation?: string;
      divisionId?: string;
      memberId?: string;
      college?: string;
      course?: string;
      year?: string;
      phone?: string;
      skills?: string[];
      bio?: string;
      githubUrl?: string;
      linkedinUrl?: string;
      instagramUrl?: string;
      twitterUrl?: string;
      portfolioUrl?: string;
      status?: string;
      points?: number;
    };

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const filter =
      body.id && uuidRegex.test(body.id)
        ? `id=eq.${encodeURIComponent(body.id)}`
        : body.email
          ? `email=ilike.${encodeURIComponent(body.email.trim())}`
          : '';

    if (!filter) {
      return new Response(JSON.stringify({ ok: false, error: 'Member id or email required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (body.fullName !== undefined) patch.full_name = body.fullName;
    if (body.username !== undefined) patch.username = body.username || null;
    if (body.email !== undefined) patch.email = body.email.trim().toLowerCase();
    if (body.avatarUrl !== undefined) patch.avatar_url = body.avatarUrl || null;
    if (body.role !== undefined) patch.role = body.role;
    if (body.designation !== undefined) patch.designation = body.designation;
    if (body.divisionId !== undefined) patch.division_id = body.divisionId || null;
    if (body.memberId !== undefined) patch.member_id = body.memberId;
    if (body.college !== undefined) patch.college = body.college || null;
    if (body.course !== undefined) patch.course = body.course || null;
    if (body.year !== undefined) patch.year = body.year || null;
    if (body.phone !== undefined) patch.phone = body.phone || null;
    if (body.skills !== undefined) patch.skills = body.skills;
    if (body.bio !== undefined) patch.bio = body.bio || null;
    if (body.githubUrl !== undefined) patch.github_url = body.githubUrl || null;
    if (body.linkedinUrl !== undefined) patch.linkedin_url = body.linkedinUrl || null;
    if (body.instagramUrl !== undefined) patch.instagram_url = body.instagramUrl || null;
    if (body.twitterUrl !== undefined) patch.twitter_url = body.twitterUrl || null;
    if (body.portfolioUrl !== undefined) patch.portfolio_url = body.portfolioUrl || null;
    if (body.status !== undefined) patch.status = body.status;
    if (body.points !== undefined) patch.points = body.points;

    const res = await fetch(`${supabaseUrl}/rest/v1/profiles?${filter}`, {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(patch),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(JSON.stringify({ ok: false, error: errText }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const updatedRows = (await res.json()) as Array<Record<string, unknown>>;
    let authUserId: string | undefined =
      updatedRows && updatedRows.length > 0 && typeof updatedRows[0]?.id === 'string'
        ? updatedRows[0].id
        : body.id && uuidRegex.test(body.id)
          ? body.id
          : undefined;

    if (!updatedRows || updatedRows.length === 0) {
      let resolvedId = authUserId;

      if (!resolvedId && body.email) {
        const usersRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?per_page=200`, {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        });
        if (usersRes.ok) {
          const usersData = (await usersRes.json()) as {
            users?: Array<{ id: string; email?: string }>;
          };
          const cleanEmail = body.email.trim().toLowerCase();
          const found = (usersData.users || []).find(
            (u) => u.email && u.email.toLowerCase() === cleanEmail
          );
          if (found) resolvedId = found.id;
        }
      }

      if (resolvedId) {
        authUserId = resolvedId;
        const upsertRes = await fetch(`${supabaseUrl}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=representation',
          },
          body: JSON.stringify({
            id: resolvedId,
            ...patch,
          }),
        });
        if (!upsertRes.ok) {
          const errText = await upsertRes.text();
          return new Response(JSON.stringify({ ok: false, error: errText }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }
      }
    }

    // Keep auth.users user_metadata in sync with public.profiles
    if (authUserId) {
      const metaUpdate: Record<string, unknown> = {};
      if (body.fullName !== undefined) metaUpdate.full_name = body.fullName;
      if (body.username !== undefined) metaUpdate.username = body.username || null;
      if (body.memberId !== undefined) metaUpdate.member_id = body.memberId;
      if (body.role !== undefined) metaUpdate.role = body.role;
      if (body.designation !== undefined) metaUpdate.designation = body.designation;
      if (body.avatarUrl !== undefined) metaUpdate.avatar_url = body.avatarUrl || null;

      if (Object.keys(metaUpdate).length > 0) {
        await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(authUserId)}`, {
          method: 'PUT',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ user_metadata: metaUpdate }),
        }).catch(() => {});
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Malformed request.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
