// Vercel serverless function: "Contact us" form → support@helpingjane.com.
// POST /api/contact  { topic, msg, reply, from, page }
//
// Sends the message by email through Resend (https://resend.com) using these
// environment variables (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY   required to send. Until it is set, this returns {sent:false}
//                    and the app opens the person's email app instead, addressed
//                    to support@helpingjane.com, so no message is lost.
//   CONTACT_TO       optional, default support@helpingjane.com
//   CONTACT_FROM     optional, default "Helping Jane <noreply@helpingjane.com>"
//                    (the domain must be verified in Resend).

export const config = { maxDuration: 15 };

const TO = () => process.env.CONTACT_TO || 'support@helpingjane.com';
const FROM = () => process.env.CONTACT_FROM || 'Helping Jane <noreply@helpingjane.com>';

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const clip = (v, n) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method === 'GET') return res.status(200).json({ ok: true, live: Boolean(process.env.RESEND_API_KEY), to: TO() });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });

  let b = req.body || {};
  if (typeof b === 'string') {
    try { b = JSON.parse(b || '{}'); } catch { b = {}; }
  }
  const topic = clip(b.topic, 60) || 'Contact us';
  const msg = String(b.msg || '').trim().slice(0, 4000);
  const reply = clip(b.reply, 120);
  const from = clip(b.from, 80);
  const page = clip(b.page, 80);
  if (!msg) return res.status(400).json({ error: 'Message is empty' });

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(200).json({ sent: false, reason: 'not_configured', to: TO() });

  const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reply);
  const text = `${msg}\n\n---\nFrom: ${from || '(not given)'}\nReply to: ${reply || '(not given)'}\nTopic: ${topic}${page ? `\nPage: ${page}` : ''}\nSent from the Helping Jane app`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM(),
        to: [TO()],
        subject: `Helping Jane: ${topic}${from ? ` (from ${from})` : ''}`,
        text,
        ...(isEmail ? { reply_to: reply } : {}),
      }),
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => '');
      return res.status(200).json({ sent: false, reason: 'send_failed', status: r.status, detail: detail.slice(0, 200), to: TO() });
    }
    return res.status(200).json({ sent: true, to: TO() });
  } catch (e) {
    return res.status(200).json({ sent: false, reason: 'send_failed', to: TO() });
  }
}
