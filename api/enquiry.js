// Vercel serverless function: emails each portfolio enquiry to Ian through Resend.
// Needs RESEND_API_KEY in the Vercel project's environment variables.
// Optional: ENQUIRY_TO (defaults to Ian's inbox) and ENQUIRY_FROM (needs a domain verified in Resend;
// until then Resend's shared onboarding@resend.dev sender is used, which can only deliver to the
// email address the Resend account was created with).

const TO = process.env.ENQUIRY_TO || 'kamauian118@gmail.com';
const FROM = process.env.ENQUIRY_FROM || 'Portfolio enquiries <onboarding@resend.dev>';
const LIMITS = { name: 120, org: 160, email: 200, phone: 40, message: 5000 };

const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

// Kenyan numbers as typed (0712..., +254 712..., 712...) to the 2547... form WhatsApp links need
const waNumber = phone => {
  let d = String(phone || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0') && d.length === 10) d = '254' + d.slice(1);
  else if (d.length === 9 && /^[71]/.test(d)) d = '254' + d;
  return d.length >= 10 ? d : '';
};

// Email-safe HTML: tables and inline styles, so it reads the same in Gmail, Outlook and phone mail apps
function emailHtml({ name, org, email, phone, wa, message, needs, received, replyHref }) {
  const ink = '#141826', muted = '#6B6F7B', line = '#E7E1D3', amber = '#F0B164', night = '#0F1322';
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const label = t => `<div style="font:600 11px/1 ${font};letter-spacing:1.6px;text-transform:uppercase;color:${muted};margin:0 0 12px">${t}</div>`;
  const chips = needs.length
    ? needs.map(n => `<span style="display:inline-block;margin:0 6px 8px 0;padding:8px 14px;border-radius:999px;background:#FCEBD3;border:1px solid #F3C98F;color:#5A3A0F;font:600 14px/1 ${font}">${esc(n)}</span>`).join('')
    : `<span style="font:15px/1.4 ${font};color:${muted}">Not specified. Check their message below.</span>`;
  const btn = (href, text, primary) => `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border-radius:999px;text-decoration:none;font:600 14px/1 ${font};${primary ? `background:${amber};color:#1A1308;` : `background:#fff;color:${ink};border:1px solid ${line};`}">${text}</a>`;
  const contactRow = (k, v) => `<tr><td width="110" style="width:110px;padding:6px 16px 6px 0;font:13px/1.4 ${font};color:${muted};white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;font:600 15px/1.4 ${font};color:${ink}">${v}</td></tr>`;
  const preheader = esc(message.replace(/\s+/g, ' ').slice(0, 110));

  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#F4F1EA">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EA"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:18px;overflow:hidden;border:1px solid ${line}">
  <tr><td style="background:${night};padding:22px 28px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="vertical-align:middle"><span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:${amber};color:#1A1308;text-align:center;font:italic 700 17px/34px Georgia,serif;vertical-align:middle">ik</span>
        <span style="font:600 17px/1 ${font};color:#F3ECDC;vertical-align:middle;margin-left:10px">New enquiry</span></td>
      <td align="right" style="font:12px/1.3 ${font};color:#A9A493;vertical-align:middle">${esc(received)}</td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:28px 28px 8px">
    <div style="font:700 24px/1.25 ${font};color:${ink};margin:0 0 4px">${esc(org || name)}</div>
    <div style="font:15px/1.4 ${font};color:${muted};margin:0 0 24px">${org ? `${esc(name)} wants to work with you` : 'wants to work with you'}</div>
    ${label('What they need')}
    <div style="margin:0 0 20px">${chips}</div>
  </td></tr>
  <tr><td style="padding:0 28px 8px">
    ${label('In their words')}
    <div style="border-left:4px solid ${amber};background:#FBF8F2;border-radius:0 12px 12px 0;padding:16px 18px;font:16px/1.6 ${font};color:${ink};white-space:pre-wrap;margin:0 0 24px">${esc(message)}</div>
  </td></tr>
  <tr><td style="padding:0 28px 12px">
    ${label('Get back to them')}
    <div style="margin:0 0 16px">${btn(replyHref, 'Reply by email', true)}${wa ? btn(`https://wa.me/${wa}`, 'WhatsApp') : ''}${phone ? btn(`tel:${esc(phone.replace(/[^\d+]/g, ''))}`, 'Call') : ''}</div>
    <table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid ${line};width:100%;padding-top:8px">
      ${contactRow('Name', esc(name))}
      ${org ? contactRow('Organisation', esc(org)) : ''}
      ${contactRow('Email', `<a href="mailto:${esc(email)}" style="color:${ink}">${esc(email)}</a>`)}
      ${phone ? contactRow('Phone', esc(phone)) : ''}
    </table>
  </td></tr>
  <tr><td style="padding:16px 28px 24px;font:12px/1.5 ${font};color:${muted};border-top:1px solid ${line}">
    Sent from the enquiry form on ianqhamau.vercel.app. Pressing Reply answers ${esc(name)} directly.
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  if (!process.env.RESEND_API_KEY) {
    return res.status(503).json({ ok: false, error: 'Email is not configured yet' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  // Spam guards: a hidden field people never fill, and a minimum time on the page.
  if (body.website) return res.status(200).json({ ok: true });
  const started = Number(body.t);
  if (started && Date.now() - started < 3000) return res.status(200).json({ ok: true });

  const name = clean(body.name, LIMITS.name);
  const org = clean(body.org, LIMITS.org);
  const email = clean(body.email, LIMITS.email);
  const phone = clean(body.phone, LIMITS.phone);
  const message = clean(body.message, LIMITS.message);
  const needs = (Array.isArray(body.needs) ? body.needs : []).map(n => clean(n, 60)).filter(Boolean).slice(0, 10);

  if (!name || !message || !isEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please add your name, a valid email and a short message.' });
  }

  const lead = org || name;
  const subject = `New enquiry · ${lead}${needs.length ? ` · ${needs.slice(0, 2).join(' + ')}${needs.length > 2 ? ` +${needs.length - 2} more` : ''}` : ''}`.slice(0, 150);
  const received = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' EAT';
  const wa = waNumber(phone);
  const replyHref = `mailto:${email}?subject=${encodeURIComponent(`Re: your project enquiry${org ? ` for ${org}` : ''}`)}`;

  const text = [
    `NEW PROJECT ENQUIRY (${received})`,
    '',
    `WHAT THEY NEED: ${needs.join(', ') || 'Not specified'}`,
    '',
    'IN THEIR WORDS:',
    message,
    '',
    `FROM: ${name}${org ? `, ${org}` : ''}`,
    `Email: ${email}`,
    phone ? `Phone / WhatsApp: ${phone}` : '',
    '',
    'Reply to this email to answer them directly.',
  ].filter(l => l !== null).join('\n');

  const html = emailHtml({ name, org, email, phone, wa, message, needs, received, replyHref });

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject, text, html }),
    });
    if (!r.ok) {
      console.error('Resend error', r.status, await r.text());
      return res.status(502).json({ ok: false, error: 'Could not send right now' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend request failed', err);
    return res.status(502).json({ ok: false, error: 'Could not send right now' });
  }
}
