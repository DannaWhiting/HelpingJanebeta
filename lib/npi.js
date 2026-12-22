// Find a doctor's NPI, full name and office address.
// Called by api/places-search.js. It lives in lib/ and not api/ because Vercel's Hobby plan
// allows at most 12 functions, and every file in api/ counts as one.
// GET /api/places-search?doctor=1&last=Nguyen&first=Anita&state=IL&city=Springfield
// Uses the free public NPI Registry run by Medicare (CMS). No key needed.
// The registry doesn't answer browsers directly, so the app asks through here.
// Only the doctor's name and area are sent. Nothing about the family is sent.

const REGISTRY = 'https://npiregistry.cms.hhs.gov/api/';

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const clean = (v) => String(v || '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 60);
const title = (s) => String(s || '').toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (m) => m.toUpperCase());

async function search(params) {
  const qs = new URLSearchParams({ version: '2.1', enumeration_type: 'NPI-1', limit: '20', ...params });
  const r = await fetch(REGISTRY + '?' + qs, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('Registry error ' + r.status);
  const data = await r.json();
  return Array.isArray(data.results) ? data.results : [];
}

export function shape(x) {
  const b = x.basic || {};
  const a = (x.addresses || []).find((y) => y.address_purpose === 'LOCATION') || (x.addresses || [])[0] || {};
  const t = (x.taxonomies || []).find((y) => y.primary) || (x.taxonomies || [])[0] || {};
  const zip = String(a.postal_code || '').slice(0, 5);
  return {
    npi: String(x.number || ''),
    first: title(b.first_name),
    last: title(b.last_name),
    credential: String(b.credential || ''),
    specialty: String(t.desc || ''),
    address: [title(a.address_1), title(a.address_2), title(a.city), `${a.state || ''} ${zip}`.trim()].filter(Boolean).join(', '),
    phone: String(a.telephone_number || ''),
  };
}

export async function npiLookup(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });
  const q = req.query || {};
  const last = clean(q.last);
  const first = clean(q.first);
  const city = clean(q.city);
  const state = /^[A-Z]{2}$/.test(String(q.state || '').toUpperCase()) ? String(q.state).toUpperCase() : '';
  if (last.length < 2) return res.status(400).json({ error: 'Missing last name' });
  const base = { last_name: last, ...(first ? { first_name: first } : {}), ...(state ? { state } : {}) };
  try {
    let list = city ? await search({ ...base, city }) : [];
    if (!list.length) list = await search(base);
    return res.status(200).json({ source: 'npi-registry', results: list.map(shape).filter((x) => x.npi).slice(0, 5) });
  } catch {
    return res.status(502).json({ error: 'The doctor registry did not answer' });
  }
}
