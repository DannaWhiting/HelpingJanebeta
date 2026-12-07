// Vercel serverless function: ride services near the loved one's ZIP code.
// GET /api/ride-options?zip=62704&near=412 Maple Ave, Springfield, IL 62704
// Returns { source:'google', origin, groups:{ transit, senior, nemt, taxi } }.
// Each place: id, name, formattedAddress, phone, web, distanceMiles (within 40 miles, closest first).
//
// Uses Google Places API (New) with the same GOOGLE_MAPS_API_KEY as /api/places-search.
// The key stays on the server. Until it is set, this answers { source:'mock' } and the
// app shows its labeled sample listings. No code change needed when the key is added.

export const config = { maxDuration: 20 };

const SEARCH_URL = 'https://places.googleapis.com/v1/places:searchText';
const FIELDS = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.nationalPhoneNumber',
  'places.websiteUri',
  'places.businessStatus',
].join(',');

const BIAS_METERS = 40234; // about 25 miles
const MAX_MILES = 40;
const PER_GROUP = 5;

// One or two searches per group; results are merged and de-duplicated.
const GROUPS = {
  transit: ['paratransit ADA ride service', 'public transit dial-a-ride'],
  senior: ['senior transportation volunteer driver program'],
  nemt: ['wheelchair van medical transportation', 'non-emergency medical transportation'],
  taxi: ['taxi cab company'],
};

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function miles(a, b) {
  const R = 3958.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function search(key, textQuery, origin) {
  const body = { textQuery, pageSize: 10 };
  if (origin) body.locationBias = { circle: { center: { latitude: origin.lat, longitude: origin.lng }, radius: BIAS_METERS } };
  const r = await fetch(SEARCH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (data && data.error && data.error.message) || 'Google Places error ' + r.status;
    throw new Error(msg);
  }
  return (data && data.places) || [];
}

function shape(p, origin) {
  const loc = p.location || {};
  const pt = typeof loc.latitude === 'number' ? { lat: loc.latitude, lng: loc.longitude } : null;
  const d = pt && origin ? miles(origin, pt) : null;
  return {
    id: p.id,
    name: (p.displayName && p.displayName.text) || 'Unnamed service',
    formattedAddress: p.formattedAddress || '',
    phone: p.nationalPhoneNumber || '',
    web: p.websiteUri || '',
    distanceMiles: d == null ? null : Math.round(d * 10) / 10,
    closed: p.businessStatus === 'CLOSED_PERMANENTLY',
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Not allowed' });

  const zip = String((req.query && req.query.zip) || '').replace(/[^0-9]/g, '').slice(0, 5);
  const near = String((req.query && req.query.near) || '').trim().slice(0, 200);
  if (!/^\d{5}$/.test(zip)) return res.status(400).json({ error: 'A 5-digit ZIP code is required' });

  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    return res.status(200).json({
      source: 'mock',
      note: 'Sample listings. Real ride services turn on when GOOGLE_MAPS_API_KEY is added in Vercel.',
    });
  }

  try {
    // 1) Find the center point: the home address if given, otherwise the ZIP code.
    let origin = null;
    for (const q of [near && near !== zip ? near : null, 'ZIP code ' + zip + ' USA'].filter(Boolean)) {
      const hit = (await search(key, q, null))[0];
      if (hit && hit.location) {
        origin = { label: hit.formattedAddress || q, lat: hit.location.latitude, lng: hit.location.longitude };
        break;
      }
    }

    // 2) Search each group near that point.
    const groups = {};
    await Promise.all(
      Object.entries(GROUPS).map(async ([k, queries]) => {
        const seen = new Set();
        const list = [];
        const results = await Promise.all(queries.map((q) => search(key, q, origin).catch(() => [])));
        for (const p of results.flat()) {
          if (!p || !p.id || seen.has(p.id)) continue;
          seen.add(p.id);
          const s = shape(p, origin);
          if (s.closed) continue;
          if (s.distanceMiles != null && s.distanceMiles > MAX_MILES) continue;
          delete s.closed;
          list.push(s);
        }
        list.sort((a, b) => (a.distanceMiles ?? 999) - (b.distanceMiles ?? 999));
        groups[k] = list.slice(0, PER_GROUP);
      })
    );

    return res.status(200).json({ source: 'google', zip, origin, groups });
  } catch (e) {
    return res.status(502).json({ error: String((e && e.message) || e).slice(0, 200) });
  }
}
