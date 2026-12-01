// Vercel serverless function: where hospitals send discharge packets.
// GET /api/intake-config → { efax, efaxLive, domain, domainLive }
//
// Set these in Vercel → Settings → Environment Variables when they're ready:
//   CENTRAL_EFAX_NUMBER   the real toll-free eFax number (e.g. "(888) 123-4567")
//   INTAKE_EMAIL_DOMAIN   the inbound email subdomain (e.g. "intake.yourdomain.com")
// Until then the app shows the test values with a "TEST — NOT ACTIVE" tag,
// so a printed face sheet never sends a hospital to a number that isn't ours.

const TEST_EFAX = '(888) 555-0199';
const TEST_DOMAIN = 'intake.helpingjane.com';

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });
  const efax = String(process.env.CENTRAL_EFAX_NUMBER || '').trim();
  const domain = String(process.env.INTAKE_EMAIL_DOMAIN || '').trim().replace(/^@/, '');
  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.status(200).json({
    efax: efax || TEST_EFAX,
    efaxLive: Boolean(efax),
    domain: domain || TEST_DOMAIN,
    domainLive: Boolean(domain),
  });
}
