// Contact form: sends the message to the author over SMTP (nodemailer).
// Env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO.
import nodemailer from 'nodemailer';

const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);

const ORIGINS = ['https://caesarstenth.com', 'https://www.caesarstenth.com'];
const SITES = { 'caesarstenth.com': 'caesarstenth.com', 'davidarrowhead.com': 'davidarrowhead.com' };

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'POST only' });
  }
  const body = typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : (req.body || {});
  if (body._gotcha) return res.status(200).json({ ok: true }); // a bot filled the hidden field

  const name = clean(body.name, 120).replace(/\n/g, ' ');
  const email = clean(body.email, 200);
  const message = clean(body.message, 8000);
  const site = SITES[clean(body.site, 40)] || 'davidarrowhead.com';
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || message.length < 4) {
    return res.status(400).json({ ok: false, error: 'Missing or invalid fields' });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_FROM || !MAIL_TO) {
    console.error('contact: SMTP env not set');
    return res.status(500).json({ ok: false, error: 'Mail not configured' });
  }

  const port = Number(SMTP_PORT || 587);
  const transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  try {
    await transport.sendMail({
      from: MAIL_FROM,
      to: MAIL_TO,
      replyTo: { name, address: email },
      subject: `${site} contact: ${name}`,
      text: `From: ${name} <${email}>\n\n${message}\n`,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('contact: send failed', err && err.message);
    return res.status(502).json({ ok: false, error: 'Send failed' });
  }
}
