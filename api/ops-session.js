// Tells the app whether this visitor may see the Ops Dashboard (/ops).
// Today: a valid signed cookie from /api/ops-login. After Supabase sign-in is added,
// this should instead check that the signed-in user is listed in the platform_admins table.
import crypto from 'node:crypto';
import { sign, opsSecret } from './ops-login.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = opsSecret();
  const raw = String(req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith('hj_ops='));
  let admin = false;
  if (secret && raw) {
    const [exp, sig] = raw.slice(7).split('.');
    if (exp && sig && Number(exp) > Date.now()) {
      const want = sign(exp, secret);
      admin = want.length === sig.length && crypto.timingSafeEqual(Buffer.from(want), Buffer.from(sig));
    }
  }
  return res.status(200).json({ admin });
}
