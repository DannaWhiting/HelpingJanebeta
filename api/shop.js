// Vercel serverless function: shopping helpers for the family's OWN store accounts.
//   GET /api/shop                      → { amazonTag }   (Amazon Associates tag for "Add to my Amazon cart")
//   GET /api/shop?resolve=<short link> → { url }         (turns a.co / amzn.to / walmrt.us share links into the full product link)
//
// Environment variables (Vercel → Settings → Environment Variables):
//   AMAZON_ASSOCIATE_TAG  Helping Jane's one Amazon Associates tag (e.g. helpingjane-20).
//                         One account for the company, used for every family's cart link.
// Only Amazon and Walmart short-link hosts are followed, and only their redirect
// headers are read (no page content is fetched or stored).

export const config = { maxDuration: 15 };

const SHORT = /^(a\.co|amzn\.to|walmrt\.us)$/i;
const FINAL = /(^|\.)(amazon\.[a-z.]+|walmart\.com)$/i;

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });
  const raw = String((req.query && req.query.resolve) || '').trim();
  if (!raw) return res.status(200).json({ amazonTag: process.env.AMAZON_ASSOCIATE_TAG || '' });

  let u;
  try { u = new URL(raw); } catch { return res.status(400).json({ error: 'Not a link' }); }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return res.status(400).json({ error: 'Not a link' });
  if (!SHORT.test(u.hostname)) return res.status(400).json({ error: 'Only Amazon and Walmart share links' });

  let cur = u.toString();
  for (let i = 0; i < 5; i++) {
    let r;
    try {
      r = await fetch(cur, { method: 'HEAD', redirect: 'manual', headers: { 'User-Agent': 'HelpingJane/1.0 (link check)' } });
    } catch {
      return res.status(200).json({ url: '' });
    }
    const loc = r.headers.get('location');
    if (!loc) break;
    let next;
    try { next = new URL(loc, cur); } catch { break; }
    cur = next.toString();
    if (FINAL.test(next.hostname)) return res.status(200).json({ url: cur });
    if (!SHORT.test(next.hostname)) break;
  }
  return res.status(200).json({ url: FINAL.test(new URL(cur).hostname) ? cur : '' });
}
