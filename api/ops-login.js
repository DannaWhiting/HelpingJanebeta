// Owner sign-in for the Founder & Developer Ops Dashboard (/ops).
// Until Supabase sign-in and the platform_admins table exist, owners unlock /ops with
// OPS_ACCESS_CODE (set it in Vercel → Settings → Environment Variables, never in code).
// On success this sets a signed, httpOnly cookie for 12 hours and sends the owner to /ops.
import crypto from 'node:crypto';

const COOKIE = 'hj_ops';
const TTL_MS = 12 * 60 * 60 * 1000;

export function sign(exp, secret) {
  return crypto.createHmac('sha256', secret).update('ops:' + exp).digest('hex');
}
export function opsSecret() {
  return process.env.OPS_SESSION_SECRET || process.env.OPS_ACCESS_CODE || '';
}

function same(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

const page = (msg) => `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Owner sign-in</title>
<style>body{font-family:system-ui,sans-serif;max-width:380px;margin:12vh auto;padding:0 20px;color:#1f2937}input,button{font-size:17px;padding:12px;width:100%;box-sizing:border-box;margin-top:10px;border-radius:10px;border:1px solid #cbd5e1}button{background:#1e3a4c;color:#fff;border:0}p{color:#b91c1c}</style>
<h1>Owner sign-in</h1><form method="post"><input type="password" name="code" placeholder="Owner access code" autocomplete="current-password" required autofocus><button>Open ops dashboard</button></form>${msg ? `<p>${msg}</p>` : ''}`;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const code = process.env.OPS_ACCESS_CODE;
  if (!code) return res.status(503).send(page('OPS_ACCESS_CODE is not set in Vercel yet.'));
  if (req.method === 'GET') return res.status(200).setHeader('Content-Type', 'text/html').send(page(''));
  if (req.method !== 'POST') return res.status(405).send('Use POST');
  const body = typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : req.body || {};
  if (!same(body.code || '', code)) {
    await new Promise((r) => setTimeout(r, 800));
    return res.status(401).setHeader('Content-Type', 'text/html').send(page('That code didn’t work.'));
  }
  const exp = Date.now() + TTL_MS;
  const val = `${exp}.${sign(exp, opsSecret())}`;
  res.setHeader('Set-Cookie', `${COOKIE}=${val}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${TTL_MS / 1000}`);
  res.setHeader('Location', '/ops');
  return res.status(303).end();
}
