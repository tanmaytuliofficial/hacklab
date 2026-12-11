interface ProfileEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: ProfileEnv;
}

interface AuthUserRow {
  id: string;
  email?: string;
  phone?: string;
  created_at?: string;
  user_metadata?: {
    full_name?: string;
    name?: string;
    username?: string;
    avatar_url?: string;
    picture?: string;
    role?: string;
    designation?: string;
    member_id?: string;
  };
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

      const [profilesRes, authRes, removedRes, socialsRes] = await Promise.all([
        fetch(listUrl.toString(), {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }),
        fetch(`${supabaseUrl}/auth/v1/admin/users?per_page=200`, {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }),
        fetch(`${supabaseUrl}/rest/v1/website_content?key=eq.removed_members&select=content`, {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }),
        fetch(`${supabaseUrl}/rest/v1/website_content?key=eq.member_socials&select=content`, {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }),
      ]);

      const rawProfiles: Array<Record<string, any>> = profilesRes.ok ? await profilesRes.json() : [];
      const authPayload: { users?: AuthUserRow[] } = authRes.ok ? await authRes.json() : { users: [] };
      const authUsers = authPayload.users || [];

      let socialsMap: Record<string, Record<string, string | null>> = {};
      if (socialsRes.ok) {
        const sRows = (await socialsRes.json()) as Array<{
          content?: Record<string, Record<string, string | null>>;
        }>;
        if (sRows[0]?.content && typeof sRows[0].content === 'object') {
          socialsMap = sRows[0].content;
        }
      }

      const removedIds = new Set<string>();
      const removedEmails = new Set<string>();
      if (removedRes.ok) {
        const removedRows = (await removedRes.json()) as Array<{
          content?: Array<{ id?: string; email?: string }>;
        }>;
        const list = removedRows[0]?.content;
        if (Array.isArray(list)) {
          for (const item of list) {
            if (item.id) removedIds.add(String(item.id).toLowerCase());
            if (item.email) removedEmails.add(String(item.email).trim().toLowerCase());
          }
        }
      }

      const profiles = rawProfiles.filter((p) => {
        const pid = String(p.id || '').toLowerCase();
        const pemail = String(p.email || '').trim().toLowerCase();
        return !removedIds.has(pid) && !(pemail && removedEmails.has(pemail));
      });

      const existingIds = new Set(profiles.map((p) => String(p.id || '').toLowerCase()));
      const existingEmails = new Set(
        profiles.map((p) => String(p.email || '').trim().toLowerCase()).filter(Boolean)
      );
      const usedHlNums = new Set<number>();
      for (const p of profiles) {
        const m = /^HL-(\d+)$/i.exec(String(p.member_id || '').trim());
        if (m) usedHlNums.add(parseInt(m[1], 10));
      }
      const nextSequentialId = (isPres: boolean): string => {
        if (isPres && !usedHlNums.has(1)) {
          usedHlNums.add(1);
          return 'HL-0001';
        }
        let n = 1;
        while (usedHlNums.has(n)) n += 1;
        usedHlNums.add(n);
        return `HL-${String(n).padStart(4, '0')}`;
      };

      // Include any Supabase Auth user missing from public.profiles and backfill them
      for (const au of authUsers) {
        const auId = (au.id || '').toLowerCase();
        const auEmail = (au.email || '').trim().toLowerCase();
        if (
          removedIds.has(auId) ||
          (auEmail && removedEmails.has(auEmail)) ||
          existingIds.has(auId) ||
          (auEmail && existingEmails.has(auEmail))
        ) {
          continue;
        }
        const meta = au.user_metadata || {};
        const isPres = meta.role === 'PRESIDENT' || auEmail === 'career.tanmaytuli@gmail.com';
        const fallbackRow = {
          id: au.id,
          email: auEmail,
          username: meta.username || null,
          full_name: meta.full_name || meta.name || (auEmail ? auEmail.split('@')[0] : 'Member'),
          avatar_url: meta.avatar_url || meta.picture || null,
          role: meta.role || (isPres ? 'PRESIDENT' : 'TEAM_MEMBER'),
          designation: meta.designation || (isPres ? 'President & Founder' : 'Member'),
          member_id: meta.member_id || nextSequentialId(isPres),
          status: 'active',
          points: 100,
          joined_at: au.created_at || new Date().toISOString(),
        };

        profiles.push(fallbackRow);

        // Best-effort backfill into public.profiles so future queries find it directly
        fetch(`${supabaseUrl}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates',
          },
          body: JSON.stringify(fallbackRow),
        }).catch(() => {});
      }

      const mergedProfiles = profiles.map((p) => {
        const pid = String(p.id || '').toLowerCase();
        const pemail = String(p.email || '').trim().toLowerCase();
        const extra = socialsMap[pid] || (pemail ? socialsMap[pemail] : undefined);
        return extra ? { ...p, ...extra } : p;
      });

      return new Response(JSON.stringify({ ok: true, profiles: mergedProfiles }), {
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

    const [res, socialsRes] = await Promise.all([
      fetch(url.toString(), {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }),
      fetch(`${supabaseUrl}/rest/v1/website_content?key=eq.member_socials&select=content`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }),
    ]);

    if (res.ok) {
      const rows = (await res.json()) as Array<Record<string, unknown>>;
      if (rows && rows.length > 0) {
        let profile = rows[0];
        if (socialsRes.ok) {
          const sRows = (await socialsRes.json()) as Array<{
            content?: Record<string, Record<string, string | null>>;
          }>;
          const socialsMap = sRows[0]?.content;
          if (socialsMap && typeof socialsMap === 'object') {
            const pid = String(profile.id || '').toLowerCase();
            const pemail = String(profile.email || '').trim().toLowerCase();
            const extra = socialsMap[pid] || (pemail ? socialsMap[pemail] : undefined);
            if (extra) profile = { ...profile, ...extra };
          }
        }
        return new Response(JSON.stringify({ ok: true, profile }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(JSON.stringify({ ok: false }), {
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
