interface AlertEnv {
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
}

interface CfProperties {
  city?: string;
  region?: string;
  country?: string;
}

interface PagesContext {
  request: Request & { cf?: CfProperties };
  env: AlertEnv;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseDevice(ua: string): { device: string; browser: string } {
  let browser = 'Unknown Browser';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';

  let device = 'Unknown Device';
  if (/iPhone/i.test(ua)) device = 'iPhone';
  else if (/iPad/i.test(ua)) device = 'iPad';
  else if (/Android/i.test(ua)) device = 'Android Device';
  else if (/Windows NT/i.test(ua)) device = 'Windows PC';
  else if (/Macintosh|Mac OS X/i.test(ua)) device = 'Mac';
  else if (/Linux/i.test(ua)) device = 'Linux PC';

  return { device, browser };
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const resendKey = context.env.RESEND_API_KEY || '';
  const fromAddress = context.env.MAIL_FROM || 'HackLab Security <onboarding@resend.dev>';

  if (!resendKey) {
    return new Response(JSON.stringify({ ok: false, unconfigured: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = (await context.request.json()) as {
      email?: string;
      fullName?: string;
      appName?: string;
    };

    const email = (body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return new Response(JSON.stringify({ ok: false, error: 'Valid email required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const name = (body.fullName || email.split('@')[0]).trim();
    const appName = (body.appName || 'HackLab Command Center').trim();
    const ua = context.request.headers.get('user-agent') || '';
    const { device, browser } = parseDevice(ua);

    const ip =
      context.request.headers.get('cf-connecting-ip') ||
      context.request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'Unknown';

    const cf = context.request.cf;
    const locationParts = [cf?.city, cf?.region, cf?.country].filter(Boolean);
    const location = locationParts.length > 0 ? locationParts.join(', ') : 'Unknown Location';

    const timeIst = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const url = new URL(context.request.url);
    const origin = url.origin;
    const secureUrl = `${origin}/settings`;
    const logoUrl = `${origin}/hacklab-email-logo.png`;

    const subject = `New sign-in to your HackLab account (${device})`;

    const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:32px 16px;background:#050507;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#ffffff;">
  <div style="max-width:560px;margin:0 auto;background:#0b0d14;border:1px solid rgba(255,255,255,0.12);border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(90deg,#0055ff,#0099ff);padding:22px 28px;">
      <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
        <tr>
          <td style="vertical-align:middle;padding-right:12px;">
            <img src="${escapeHtml(logoUrl)}" width="40" height="40" alt="HackLab" style="display:block;border-radius:10px;border:1px solid rgba(255,255,255,0.22);" />
          </td>
          <td style="vertical-align:middle;">
            <div style="font-family:monospace;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:rgba(255,255,255,0.88);">HACKLAB SECURITY ALERT</div>
            <h1 style="margin:4px 0 0;font-size:18px;font-weight:800;color:#ffffff;line-height:1.25;">New sign-in detected</h1>
          </td>
        </tr>
      </table>
    </div>
    <div style="padding:26px 28px;">
      <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">
        Hi <strong style="color:#ffffff;">${escapeHtml(name)}</strong>,
      </p>
      <p style="margin:0 0 18px;line-height:1.6;color:#d4d4d8;font-size:14px;">
        Your HackLab account (<strong style="color:#38bdf8;">${escapeHtml(email)}</strong>) was just signed in on a device. Here are the details:
      </p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#05070b;border:1px solid rgba(255,255,255,0.1);border-radius:12px;margin-bottom:20px;">
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;color:#9ca3af;width:120px;">App</td>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;color:#ffffff;font-weight:600;">${escapeHtml(appName)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;color:#9ca3af;">Device</td>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;color:#ffffff;font-weight:600;">${escapeHtml(browser)} on ${escapeHtml(device)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;color:#9ca3af;">Location</td>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;color:#ffffff;font-weight:600;">${escapeHtml(location)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;color:#9ca3af;">IP Address</td>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;font-family:monospace;color:#e4e4e7;">${escapeHtml(ip)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;font-size:12px;color:#9ca3af;">Time (IST)</td>
          <td style="padding:10px 14px;font-size:13px;color:#ffffff;">${escapeHtml(timeIst)}</td>
        </tr>
      </table>
      <p style="margin:0 0 18px;line-height:1.6;color:#d4d4d8;font-size:14px;">
        If this was you, you can safely ignore this email. If <strong style="color:#f87171;">this wasn&apos;t you</strong>, tap below immediately to change your password and secure your account:
      </p>
      <div style="margin:6px 0 18px;">
        <a href="${escapeHtml(secureUrl)}" target="_blank" rel="noreferrer" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#ef4444;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">
          Not You? Secure Your Account &rarr;
        </a>
      </div>
      <p style="margin:0;font-size:11px;color:#6b7280;line-height:1.5;">
        Sent automatically by HackLab Security &bull; On a Mission
      </p>
    </div>
  </div>
</body>
</html>`;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [email],
        subject,
        html,
      }),
    });

    return new Response(JSON.stringify({ ok: res.ok }), {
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
