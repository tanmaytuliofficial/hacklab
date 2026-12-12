interface TelemetryEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: TelemetryEnv;
}

interface MemberTelemetry {
  userId: string;
  email: string;
  memberId: string;
  fullName: string;
  lastLoginAt: string;
  lastActiveAt: string;
  totalSeconds: number;
  lecturesCount: number;
  lecturesWatched: string[];
  lastTab?: string;
}

interface CloudActivityEntry {
  id: string;
  userId: string;
  userName: string;
  memberId?: string;
  userRole: string;
  module: string;
  action: string;
  details: string;
  timestamp: string;
}

async function readContent<T>(
  supabaseUrl: string,
  serviceKey: string,
  key: string,
  fallback: T
): Promise<T> {
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/website_content?key=eq.${encodeURIComponent(key)}&select=content`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    if (!res.ok) return fallback;
    const rows = (await res.json()) as Array<{ content?: T }>;
    return rows[0]?.content !== undefined ? rows[0].content : fallback;
  } catch {
    return fallback;
  }
}

async function writeContent(
  supabaseUrl: string,
  serviceKey: string,
  key: string,
  content: unknown
): Promise<void> {
  await fetch(`${supabaseUrl}/rest/v1/website_content`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({
      key,
      content,
      updated_at: new Date().toISOString(),
    }),
  });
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
      action?: 'fetch' | 'ping' | 'event';
      userId?: string;
      email?: string;
      memberId?: string;
      fullName?: string;
      role?: string;
      deltaSeconds?: number;
      isLogin?: boolean;
      currentTab?: string;
      module?: string;
      eventAction?: string;
      details?: string;
      lectureTitle?: string;
    };

    if (body.action === 'fetch') {
      const [telemetry, feed] = await Promise.all([
        readContent<Record<string, MemberTelemetry>>(supabaseUrl, serviceKey, 'member_telemetry', {}),
        readContent<CloudActivityEntry[]>(supabaseUrl, serviceKey, 'activity_feed', []),
      ]);
      return new Response(
        JSON.stringify({ ok: true, telemetry, feed }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const keyId = (body.email || body.userId || '').trim().toLowerCase();
    if (!keyId) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const now = new Date().toISOString();

    if (body.action === 'ping') {
      const telemetry = await readContent<Record<string, MemberTelemetry>>(
        supabaseUrl,
        serviceKey,
        'member_telemetry',
        {}
      );
      const existing = telemetry[keyId] || {
        userId: body.userId || keyId,
        email: (body.email || '').trim().toLowerCase(),
        memberId: body.memberId || '',
        fullName: body.fullName || 'Member',
        lastLoginAt: now,
        lastActiveAt: now,
        totalSeconds: 0,
        lecturesCount: 0,
        lecturesWatched: [],
      };

      const delta = Math.min(Math.max(0, Number(body.deltaSeconds || 0)), 120);
      telemetry[keyId] = {
        ...existing,
        userId: body.userId || existing.userId,
        email: (body.email || existing.email).trim().toLowerCase(),
        memberId: body.memberId || existing.memberId,
        fullName: body.fullName || existing.fullName,
        lastLoginAt: body.isLogin ? now : existing.lastLoginAt || now,
        lastActiveAt: now,
        totalSeconds: (existing.totalSeconds || 0) + delta,
        lastTab: body.currentTab || existing.lastTab,
      };

      await writeContent(supabaseUrl, serviceKey, 'member_telemetry', telemetry);

      if (body.isLogin) {
        const feed = await readContent<CloudActivityEntry[]>(
          supabaseUrl,
          serviceKey,
          'activity_feed',
          []
        );
        const entry: CloudActivityEntry = {
          id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId: body.userId || keyId,
          userName: body.fullName || 'Member',
          memberId: body.memberId,
          userRole: body.role || 'TEAM_MEMBER',
          module: 'AUTH',
          action: 'SESSION_STARTED',
          details: `${body.fullName || 'Member'} (${body.memberId || 'HL'}) opened Command Center`,
          timestamp: now,
        };
        await writeContent(supabaseUrl, serviceKey, 'activity_feed', [entry, ...feed].slice(0, 150));
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (body.action === 'event') {
      const [telemetry, feed] = await Promise.all([
        readContent<Record<string, MemberTelemetry>>(supabaseUrl, serviceKey, 'member_telemetry', {}),
        readContent<CloudActivityEntry[]>(supabaseUrl, serviceKey, 'activity_feed', []),
      ]);

      if (body.lectureTitle) {
        const existing = telemetry[keyId] || {
          userId: body.userId || keyId,
          email: (body.email || '').trim().toLowerCase(),
          memberId: body.memberId || '',
          fullName: body.fullName || 'Member',
          lastLoginAt: now,
          lastActiveAt: now,
          totalSeconds: 0,
          lecturesCount: 0,
          lecturesWatched: [],
        };
        const watched = Array.isArray(existing.lecturesWatched) ? existing.lecturesWatched : [];
        if (!watched.includes(body.lectureTitle)) {
          watched.push(body.lectureTitle);
        }
        telemetry[keyId] = {
          ...existing,
          lastActiveAt: now,
          lecturesCount: watched.length,
          lecturesWatched: watched,
        };
        await writeContent(supabaseUrl, serviceKey, 'member_telemetry', telemetry);
      }

      const entry: CloudActivityEntry = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: body.userId || keyId,
        userName: body.fullName || 'Member',
        memberId: body.memberId,
        userRole: body.role || 'TEAM_MEMBER',
        module: body.module || 'SYSTEM',
        action: body.eventAction || 'ACTION',
        details: body.details || '',
        timestamp: now,
      };
      await writeContent(supabaseUrl, serviceKey, 'activity_feed', [entry, ...feed].slice(0, 150));

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: false }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
