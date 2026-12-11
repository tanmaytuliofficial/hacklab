interface MailEnv {
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: MailEnv;
}

interface Recipient {
  email: string;
  name?: string;
  username?: string;
  memberId?: string;
}

interface MailLogEntry {
  id: string;
  subject: string;
  recipients: string[];
  sentBy: string;
  sentAt: string;
  provider: string;
}

interface MailTemplate {
  id: string;
  label: string;
  subject: string;
  message: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineMarkdown(escaped: string): string {
  return escaped
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" style="color:#38bdf8;text-decoration:underline;" target="_blank" rel="noreferrer">$1</a>'
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#ffffff;font-weight:700;">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em style="color:#f4f4f5;">$1</em>');
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildHtmlEmail(
  subject: string,
  message: string,
  senderName: string,
  origin: string,
  ctaLabel?: string,
  ctaUrl?: string
): string {
  const blocks = message.split(/\n{2,}/);
  const bodyHtml = blocks
    .map((block) => {
      const lines = block.split('\n');
      const isBulletList = lines.every((l) => /^\s*[-•]\s+/.test(l));
      if (isBulletList) {
        const items = lines
          .map((l) => l.replace(/^\s*[-•]\s+/, ''))
          .map(
            (item) =>
              `<li style="margin:0 0 6px;line-height:1.6;color:#e4e4e7;font-size:15px;">${formatInlineMarkdown(escapeHtml(item))}</li>`
          )
          .join('');
        return `<ul style="margin:0 0 14px;padding-left:20px;">${items}</ul>`;
      }

      if (lines.length === 1 && /^##\s+/.test(lines[0])) {
        const headingText = lines[0].replace(/^##\s+/, '');
        return `<h2 style="margin:18px 0 10px;font-size:17px;font-weight:700;color:#ffffff;">${formatInlineMarkdown(escapeHtml(headingText))}</h2>`;
      }

      const rendered = lines
        .map((l) => formatInlineMarkdown(escapeHtml(l)))
        .join('<br/>');
      return `<p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">${rendered}</p>`;
    })
    .join('');

  const safeCtaUrl = ctaUrl ? normalizeUrl(ctaUrl) : '';
  const ctaHtml =
    ctaLabel && safeCtaUrl
      ? `<div style="margin:22px 0 6px;"><a href="${escapeHtml(safeCtaUrl)}" target="_blank" rel="noreferrer" style="display:inline-block;padding:12px 24px;border-radius:10px;background:linear-gradient(90deg,#0055ff,#0099ff);color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">${escapeHtml(ctaLabel)} &rarr;</a></div>`
      : '';

  const logoUrl = `${origin.replace(/\/+$/, '')}/hacklab-email-logo.png`;

  return `<!DOCTYPE html>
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
            <div style="font-family:monospace;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:rgba(255,255,255,0.88);">HACKLAB COMMUNITY</div>
            <h1 style="margin:4px 0 0;font-size:19px;font-weight:800;color:#ffffff;line-height:1.25;">${escapeHtml(subject)}</h1>
          </td>
        </tr>
      </table>
    </div>
    <div style="padding:28px;">
      ${bodyHtml}
      ${ctaHtml}
      <hr style="border:none;border-top:1px solid rgba(255,255,255,0.1);margin:24px 0 16px;" />
      <p style="margin:0;font-size:12px;color:#9ca3af;">Sent via HackLab Command Center by <strong style="color:#ffffff;">${escapeHtml(senderName)}</strong></p>
    </div>
  </div>
</body>
</html>`;
}

async function getMailLogs(supabaseUrl: string, serviceKey: string): Promise<MailLogEntry[]> {
  if (!supabaseUrl || !serviceKey) return [];
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/website_content?key=eq.mail_logs&select=content`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{ content?: MailLogEntry[] }>;
    return Array.isArray(rows[0]?.content) ? rows[0].content : [];
  } catch {
    return [];
  }
}

async function appendMailLog(
  supabaseUrl: string,
  serviceKey: string,
  entry: MailLogEntry
): Promise<void> {
  if (!supabaseUrl || !serviceKey) return;
  try {
    const existing = await getMailLogs(supabaseUrl, serviceKey);
    const next = [entry, ...existing].slice(0, 30);
    await fetch(`${supabaseUrl}/rest/v1/website_content`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        key: 'mail_logs',
        content: next,
        updated_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Non-fatal
  }
}

async function getMailTemplates(supabaseUrl: string, serviceKey: string): Promise<MailTemplate[]> {
  if (!supabaseUrl || !serviceKey) return [];
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/website_content?key=eq.mail_templates&select=content`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{ content?: MailTemplate[] }>;
    return Array.isArray(rows[0]?.content) ? rows[0].content : [];
  } catch {
    return [];
  }
}

async function saveMailTemplates(
  supabaseUrl: string,
  serviceKey: string,
  templates: MailTemplate[]
): Promise<boolean> {
  if (!supabaseUrl || !serviceKey) return false;
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/website_content`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        key: 'mail_templates',
        content: templates,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const supabaseUrl = (context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const resendKey = context.env.RESEND_API_KEY || '';
  const mailFrom = context.env.MAIL_FROM || 'HackLab Community <onboarding@resend.dev>';

  try {
    const body = (await context.request.json()) as {
      history?: boolean;
      saveTemplate?: Omit<MailTemplate, 'id'> & { id?: string };
      deleteTemplateId?: string;
      to?: Recipient[];
      subject?: string;
      message?: string;
      senderName?: string;
      ctaLabel?: string;
      ctaUrl?: string;
    };

    if (body.history) {
      const [logs, templates] = await Promise.all([
        getMailLogs(supabaseUrl, serviceKey),
        getMailTemplates(supabaseUrl, serviceKey),
      ]);
      return new Response(
        JSON.stringify({ ok: true, configured: Boolean(resendKey), logs, templates }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (body.saveTemplate) {
      const label = (body.saveTemplate.label || '').trim();
      const tplSubject = (body.saveTemplate.subject || '').trim();
      const tplMsg = (body.saveTemplate.message || '').trim();
      if (!label || !tplSubject || !tplMsg) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Template name, subject, and message are required.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      const existing = await getMailTemplates(supabaseUrl, serviceKey);
      const newTpl: MailTemplate = {
        id: body.saveTemplate.id || `tpl-${Date.now()}`,
        label,
        subject: tplSubject,
        message: tplMsg,
        ctaLabel: body.saveTemplate.ctaLabel?.trim() || undefined,
        ctaUrl: body.saveTemplate.ctaUrl?.trim() || undefined,
      };
      const updated = [newTpl, ...existing.filter((t) => t.id !== newTpl.id)];
      await saveMailTemplates(supabaseUrl, serviceKey, updated);
      return new Response(
        JSON.stringify({ ok: true, template: newTpl, templates: updated }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (body.deleteTemplateId) {
      const existing = await getMailTemplates(supabaseUrl, serviceKey);
      const updated = existing.filter((t) => t.id !== body.deleteTemplateId);
      await saveMailTemplates(supabaseUrl, serviceKey, updated);
      return new Response(
        JSON.stringify({ ok: true, templates: updated }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const recipients = (body.to || []).filter((r) => r.email && r.email.includes('@'));
    const subject = (body.subject || '').trim();
    const message = (body.message || '').trim();
    const senderName = (body.senderName || 'HackLab Team').trim();
    const ctaLabel = (body.ctaLabel || '').trim();
    const ctaUrl = (body.ctaUrl || '').trim();
    const origin = new URL(context.request.url).origin;
    const ctaTextSuffix = ctaLabel && ctaUrl ? `\n\n${ctaLabel}: ${normalizeUrl(ctaUrl)}` : '';

    if (recipients.length === 0 || !subject || !message) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Recipients, subject, and message are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!resendKey) {
      return new Response(
        JSON.stringify({
          ok: false,
          unconfigured: true,
          error: 'RESEND_API_KEY is not configured in Cloudflare Pages environment variables.',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const hasPersonalization =
      subject.includes('{name}') ||
      message.includes('{name}') ||
      subject.includes('{username}') ||
      message.includes('{username}') ||
      subject.includes('{email}') ||
      message.includes('{email}') ||
      subject.includes('{memberId}') ||
      message.includes('{memberId}');

    const personalizeText = (raw: string, r: Recipient) => {
      const displayName = (r.name || 'Builder').trim();
      const displayUsername = (r.username || r.email || '').trim();
      const displayMemberId = (r.memberId || '').trim();
      return raw
        .replace(/\{name\}/g, displayName)
        .replace(/\{username\}/g, displayUsername)
        .replace(/\{email\}/g, r.email.trim())
        .replace(/\{memberId\}/g, displayMemberId);
    };

    let sentCount = 0;
    const errors: string[] = [];

    if (hasPersonalization) {
      for (const r of recipients) {
        const personalSubject = personalizeText(subject, r);
        const personalMsg = personalizeText(message, r);

        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: mailFrom,
            to: [r.email],
            subject: personalSubject,
            text: personalMsg + ctaTextSuffix,
            html: buildHtmlEmail(personalSubject, personalMsg, senderName, origin, ctaLabel, ctaUrl),
          }),
        });
        if (res.ok) {
          sentCount += 1;
        } else {
          errors.push(`${r.email}: ${await res.text()}`);
        }
      }
    } else {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: mailFrom,
          to: recipients.length === 1 ? [recipients[0].email] : [mailFrom],
          bcc: recipients.length > 1 ? recipients.map((r) => r.email) : undefined,
          subject,
          text: message + ctaTextSuffix,
          html: buildHtmlEmail(subject, message, senderName, origin, ctaLabel, ctaUrl),
        }),
      });
      if (res.ok) {
        sentCount = recipients.length;
      } else {
        errors.push(await res.text());
      }
    }

    if (sentCount === 0) {
      return new Response(
        JSON.stringify({ ok: false, error: errors[0] || 'Failed to send email via Resend.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await appendMailLog(supabaseUrl, serviceKey, {
      id: `mail-${Date.now()}`,
      subject,
      recipients: recipients.map((r) => r.email),
      sentBy: senderName,
      sentAt: new Date().toISOString(),
      provider: 'Resend',
    });

    return new Response(
      JSON.stringify({ ok: true, sentCount, partialErrors: errors.length > 0 ? errors : undefined }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Malformed mail request.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
