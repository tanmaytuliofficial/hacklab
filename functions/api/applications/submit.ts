interface SubmitEnv {
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: SubmitEnv;
}

const LEADERSHIP_EMAILS = [
  'career.tanmaytuli@gmail.com',
  'letsmailanshjain@gmail.com',
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBrandedHtml(
  origin: string,
  title: string,
  bodyHtml: string,
  ctaLabel?: string,
  ctaUrl?: string
): string {
  const logoUrl = `${origin.replace(/\/+$/, '')}/hacklab-email-logo.png`;
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `<div style="margin:22px 0 6px;"><a href="${escapeHtml(ctaUrl)}" target="_blank" rel="noreferrer" style="display:inline-block;padding:12px 24px;border-radius:10px;background:linear-gradient(90deg,#0055ff,#0099ff);color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">${escapeHtml(ctaLabel)} &rarr;</a></div>`
      : '';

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
            <h1 style="margin:4px 0 0;font-size:19px;font-weight:800;color:#ffffff;line-height:1.25;">${escapeHtml(title)}</h1>
          </td>
        </tr>
      </table>
    </div>
    <div style="padding:28px;">
      ${bodyHtml}
      ${ctaBlock}
      <hr style="border:none;border-top:1px solid rgba(255,255,255,0.1);margin:24px 0 16px;" />
      <p style="margin:0;font-size:12px;color:#9ca3af;">HackLab Community • Automated Admissions Notification</p>
    </div>
  </div>
</body>
</html>`;
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const supabaseUrl = (context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const resendKey = context.env.RESEND_API_KEY || '';
  const mailFrom = context.env.MAIL_FROM || 'HackLab Community <hacklab@scalyth.tech>';
  const origin = new URL(context.request.url).origin;

  try {
    const app = (await context.request.json()) as {
      decision?: 'approved' | 'rejected';
      reviewNote?: string;
      id?: string;
      fullName?: string;
      email?: string;
      phone?: string;
      college?: string;
      course?: string;
      year?: string;
      skills?: string[];
      interests?: string[];
      github?: string;
      linkedin?: string;
      whyJoin?: string;
      status?: string;
      submittedAt?: string;
    };

    const fullName = (app.fullName || '').trim();
    const applicantEmail = (app.email || '').trim().toLowerCase();
    if (!fullName || !applicantEmail || !applicantEmail.includes('@')) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Valid full name and email are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Decision branch: Approval or Rejection email + status sync
    if (app.decision === 'approved' || app.decision === 'rejected') {
      const isApproved = app.decision === 'approved';
      const note = (app.reviewNote || '').trim();

      if (supabaseUrl && serviceKey && app.id) {
        try {
          const getRes = await fetch(
            `${supabaseUrl}/rest/v1/website_content?key=eq.applications_inbox&select=content`,
            {
              headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
              },
            }
          );
          if (getRes.ok) {
            const rows = (await getRes.json()) as Array<{ content?: Array<Record<string, unknown>> }>;
            const list = Array.isArray(rows[0]?.content) ? rows[0].content : [];
            const updatedList = list.map((item) =>
              item.id === app.id
                ? {
                    ...item,
                    status: app.decision,
                    reviewNote: note || item.reviewNote,
                    reviewedAt: new Date().toISOString(),
                  }
                : item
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
                key: 'applications_inbox',
                content: updatedList,
                updated_at: new Date().toISOString(),
              }),
            });
          }
        } catch {
          // Non-fatal
        }
      }

      let mailed = false;
      if (resendKey) {
        const noteBlock = note
          ? `<div style="margin:16px 0;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);color:#e4e4e7;font-size:13px;line-height:1.5;"><strong style="color:#38bdf8;display:block;margin-bottom:4px;">Note from HackLab Team:</strong>${escapeHtml(note)}</div>`
          : '';

        const subject = isApproved
          ? `Welcome to HackLab Community, ${fullName}! 🎉`
          : `Update on your HackLab Community application`;

        const html = isApproved
          ? buildBrandedHtml(
              origin,
              `You're In, ${fullName}!`,
              `
                <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Hey <strong style="color:#ffffff;">${escapeHtml(fullName)}</strong>,</p>
                <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Congratulations! Your application to <strong style="color:#ffffff;">HackLab Community</strong> has been <strong style="color:#34d399;">accepted</strong>.</p>
                <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">You'll receive your official HackLab credentials shortly so you can access your Digital ID Card, courses, projects, and the HackLab Team portal.</p>
                ${noteBlock}
              `,
              'Open HackLab Team Portal',
              `${origin}/team`
            )
          : buildBrandedHtml(
              origin,
              'Application Update',
              `
                <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Hey <strong style="color:#ffffff;">${escapeHtml(fullName)}</strong>,</p>
                <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Thank you for applying to be a part of <strong style="color:#ffffff;">HackLab Community</strong>. After reviewing your submission, we&apos;re unable to offer a spot in this cohort right now.</p>
                ${noteBlock}
                <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Keep shipping and building — you&apos;re always welcome to apply again in the next intake!</p>
              `,
              'Explore HackLab Projects',
              `${origin}/#projects`
            );

        const text = isApproved
          ? `Hey ${fullName},\n\nCongratulations! Your application to HackLab Community has been accepted.\n${note ? `Note: ${note}\n` : ''}\nOpen Portal: ${origin}/team`
          : `Hey ${fullName},\n\nThank you for applying to HackLab Community. We're unable to move forward with your application at this time.\n${note ? `Note: ${note}\n` : ''}\nKeep building and feel free to apply again next cohort!`;

        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: mailFrom,
            to: [applicantEmail],
            subject,
            text,
            html,
          }),
        });
        mailed = mailRes.ok;
      }

      return new Response(
        JSON.stringify({ ok: true, mailed }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const record = {
      id: app.id || `APP-${Date.now()}`,
      fullName,
      email: applicantEmail,
      phone: (app.phone || '').trim(),
      college: (app.college || '').trim(),
      course: (app.course || 'Engineering').trim(),
      year: (app.year || '2nd Year').trim(),
      skills: Array.isArray(app.skills) ? app.skills : [],
      interests: Array.isArray(app.interests) ? app.interests : [],
      github: (app.github || '').trim(),
      linkedin: (app.linkedin || '').trim(),
      whyJoin: (app.whyJoin || '').trim(),
      status: app.status || 'pending',
      submittedAt: app.submittedAt || new Date().toISOString(),
    };

    // 1. Save into Supabase website_content (`applications_inbox`) so President & VP see it across devices
    if (supabaseUrl && serviceKey) {
      try {
        const getRes = await fetch(
          `${supabaseUrl}/rest/v1/website_content?key=eq.applications_inbox&select=content`,
          {
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
            },
          }
        );
        let list: Array<Record<string, unknown>> = [];
        if (getRes.ok) {
          const rows = (await getRes.json()) as Array<{ content?: Array<Record<string, unknown>> }>;
          if (Array.isArray(rows[0]?.content)) list = rows[0].content;
        }
        const nextList = [record, ...list.filter((item) => item.id !== record.id)].slice(0, 100);
        await fetch(`${supabaseUrl}/rest/v1/website_content`, {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates',
          },
          body: JSON.stringify({
            key: 'applications_inbox',
            content: nextList,
            updated_at: new Date().toISOString(),
          }),
        });
      } catch {
        // Non-fatal
      }
    }

    // 2. Send confirmation email to Applicant + notification email to Tanmay & Ansh via Resend
    let applicantMailed = false;
    let leadershipMailed = false;

    if (resendKey) {
      const applicantBodyHtml = `
        <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Hey <strong style="color:#ffffff;">${escapeHtml(fullName)}</strong>,</p>
        <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Congrats! We&apos;ve received your <strong style="color:#ffffff;">Be a Part of HackLab</strong> application (Reference: <code style="color:#38bdf8;">${escapeHtml(record.id)}</code>).</p>
        <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">Our leadership team is reviewing your profile, tracks (<strong style="color:#ffffff;">${escapeHtml(record.interests.join(', ') || 'General')}</strong>), and builds — we&apos;ll reach out to you soon!</p>
      `;

      const applicantRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: mailFrom,
          to: [applicantEmail],
          subject: `Congrats ${fullName} — We received your HackLab application!`,
          text: `Hey ${fullName},\n\nCongrats! We've received your Be a Part of HackLab application (Ref: ${record.id}).\nOur team will review your profile and reach out soon.\n\n— HackLab Community`,
          html: buildBrandedHtml(
            origin,
            'Application Received!',
            applicantBodyHtml,
            'Explore HackLab Projects',
            `${origin}/#projects`
          ),
        }),
      });
      applicantMailed = applicantRes.ok;

      const leadBodyHtml = `
        <p style="margin:0 0 14px;line-height:1.6;color:#e4e4e7;font-size:15px;">A new builder just submitted the <strong style="color:#ffffff;">Be a Part</strong> form:</p>
        <ul style="margin:0 0 16px;padding-left:18px;color:#e4e4e7;font-size:14px;line-height:1.7;">
          <li><strong>Name:</strong> ${escapeHtml(fullName)}</li>
          <li><strong>Email:</strong> ${escapeHtml(applicantEmail)}</li>
          ${record.phone ? `<li><strong>Phone:</strong> ${escapeHtml(record.phone)}</li>` : ''}
          <li><strong>College:</strong> ${escapeHtml(record.college)} (${escapeHtml(record.course)} • ${escapeHtml(record.year)})</li>
          <li><strong>Tracks:</strong> ${escapeHtml(record.interests.join(', ') || '—')}</li>
          <li><strong>Skills:</strong> ${escapeHtml(record.skills.join(', ') || '—')}</li>
          <li><strong>GitHub:</strong> <a href="${escapeHtml(record.github)}" style="color:#38bdf8;">${escapeHtml(record.github)}</a></li>
          ${record.linkedin ? `<li><strong>LinkedIn:</strong> <a href="${escapeHtml(record.linkedin)}" style="color:#38bdf8;">${escapeHtml(record.linkedin)}</a></li>` : ''}
        </ul>
        <div style="padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);color:#e4e4e7;font-size:13px;line-height:1.5;">
          <strong style="color:#38bdf8;display:block;margin-bottom:4px;">Why / Proof of Work:</strong>
          ${escapeHtml(record.whyJoin).replace(/\n/g, '<br/>')}
        </div>
      `;

      const leadRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: mailFrom,
          to: LEADERSHIP_EMAILS,
          subject: `New Be a Part Application: ${fullName} (${record.college})`,
          text: `New HackLab Application\nName: ${fullName}\nEmail: ${applicantEmail}\nPhone: ${record.phone}\nCollege: ${record.college} (${record.course} - ${record.year})\nTracks: ${record.interests.join(', ')}\nGitHub: ${record.github}\n\n${record.whyJoin}\n\nReview: ${origin}/team`,
          html: buildBrandedHtml(
            origin,
            `New Application: ${fullName}`,
            leadBodyHtml,
            'Review in Command Center',
            `${origin}/team`
          ),
        }),
      });
      leadershipMailed = leadRes.ok;
    }

    return new Response(
      JSON.stringify({ ok: true, application: record, applicantMailed, leadershipMailed }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Malformed application payload.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
