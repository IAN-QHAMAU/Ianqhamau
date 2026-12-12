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

  const subject = `Project enquiry from ${org || name}`.slice(0, 150);
  const rows = [
    ['Name', name], ['Organisation', org], ['Email', email], ['Phone / WhatsApp', phone],
    ['What they need', needs.join(', ')],
  ].filter(([, v]) => v);
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}\n`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a">
<table style="border-collapse:collapse;margin-bottom:16px">${rows.map(([k, v]) =>
    `<tr><td style="padding:4px 16px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0"><strong>${esc(v)}</strong></td></tr>`).join('')}</table>
<p style="white-space:pre-wrap;margin:0">${esc(message)}</p>
<p style="color:#888;font-size:13px;margin-top:24px">Sent from the enquiry form on your portfolio. Reply to this email to answer ${esc(name)} directly.</p></div>`;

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
