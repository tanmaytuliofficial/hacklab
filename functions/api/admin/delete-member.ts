interface AdminEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: AdminEnv;
}

async function recordRemovedMember(
  supabaseUrl: string,
  serviceKey: string,
  id?: string,
  email?: string
): Promise<void> {
  try {
    const getRes = await fetch(
      `${supabaseUrl}/rest/v1/website_content?key=eq.removed_members&select=content`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );

    let list: Array<{ id?: string; email?: string }> = [];
    if (getRes.ok) {
      const rows = (await getRes.json()) as Array<{ content?: Array<{ id?: string; email?: string }> }>;
      if (rows[0] && Array.isArray(rows[0].content)) {
        list = rows[0].content;
      }
    }

    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanId = (id || '').trim().toLowerCase();
    const exists = list.some(
      (item) =>
        (cleanEmail && (item.email || '').toLowerCase() === cleanEmail) ||
        (cleanId && (item.id || '').toLowerCase() === cleanId)
    );

    if (!exists) {
      list.push({
        ...(cleanId ? { id: cleanId } : {}),
        ...(cleanEmail ? { email: cleanEmail } : {}),
      });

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
          content: list,
          updated_at: new Date().toISOString(),
        }),
      });
    }
  } catch {
    // Best-effort blocklist persistence
  }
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
      listRemoved?: boolean;
      restore?: boolean;
    };

    if (body.listRemoved) {
      const getRes = await fetch(
        `${supabaseUrl}/rest/v1/website_content?key=eq.removed_members&select=content`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      );
      const rows = getRes.ok
        ? ((await getRes.json()) as Array<{ content?: Array<{ id?: string; email?: string }> }>)
        : [];
      const removed = Array.isArray(rows[0]?.content) ? rows[0].content : [];
      return new Response(JSON.stringify({ ok: true, removed }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (body.restore) {
      const targetEmail = (body.email || '').trim().toLowerCase();
      const targetId = (body.id || '').trim().toLowerCase();
      const getRes = await fetch(
        `${supabaseUrl}/rest/v1/website_content?key=eq.removed_members&select=content`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      );
      const rows = getRes.ok
        ? ((await getRes.json()) as Array<{ content?: Array<{ id?: string; email?: string }> }>)
        : [];
      const existing = Array.isArray(rows[0]?.content) ? rows[0].content : [];
      const filtered = existing.filter(
        (item) =>
          !(targetEmail && (item.email || '').toLowerCase() === targetEmail) &&
          !(targetId && (item.id || '').toLowerCase() === targetId)
      );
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
      return new Response(JSON.stringify({ ok: true, removed: filtered }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let resolvedId = body.id && uuidRegex.test(body.id) ? body.id : undefined;
    const cleanEmail = (body.email || '').trim().toLowerCase();

    if (!resolvedId && !cleanEmail) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Member id or email is required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Always resolve matching Auth UUID by email if we have email
    if (cleanEmail) {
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

    // 1. Delete from public.profiles by id and/or email
    if (resolvedId) {
      await fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(resolvedId)}`, {
        method: 'DELETE',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      });
    }
    if (cleanEmail) {
      await fetch(`${supabaseUrl}/rest/v1/profiles?email=ilike.${encodeURIComponent(cleanEmail)}`, {
        method: 'DELETE',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      });
    }

    // 2. Record in removed_members so shared auth users (e.g. Settlr) are never re-imported
    await recordRemovedMember(supabaseUrl, serviceKey, resolvedId || body.id, cleanEmail);

    // 3. Best-effort delete from Supabase Auth (auth.users)
    if (resolvedId) {
      await fetch(
        `${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(resolvedId)}`,
        {
          method: 'DELETE',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      ).catch(() => {});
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
