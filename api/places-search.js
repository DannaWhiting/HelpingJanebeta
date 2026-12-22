// Vercel serverless function: nearby places for Ask Jane.
// GET /api/places-search?q=starbucks&lat=39.80&lng=-89.64
//   or  /api/places-search?q=starbucks&near=HSHS St. John's Hospital, Springfield IL
// Returns the top 3 results: name, formattedAddress, lat, lng, openNow, distanceMiles.
//
// Uses Google Places API (New) with the GOOGLE_MAPS_API_KEY environment variable
// (Vercel → Settings → Environment Variables). The key stays on the server.
// Until that key is added, this returns realistic TEST locations in Springfield, IL
// so Ask Jane and the map buttons can be tried. Once the key is set, it switches to
// live Google results automatically. No code change needed.

import { npiLookup } from '../lib/npi.js';

export const config = { maxDuration: 20 };

const SEARCH_URL = 'https://places.googleapis.com/v1/places:searchText';
const FIELDS = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.currentOpeningHours.openNow',
  'places.regularOpeningHours.openNow',
].join(',');

// Test locations (real places and coordinates in Springfield, IL).
const MOCK_ORIGIN = { label: "HSHS St. John's Hospital", lat: 39.8055691, lng: -89.6450105 };
const MOCK = [
  {
    id: 'mock-starbucks',
    name: 'Starbucks',
    formattedAddress: '700 E Adams St, Springfield, IL 62701',
    lat: 39.801,
    lng: -89.6463,
    hours: [6, 18], // 6 AM – 6 PM Central
    words: /starbucks|coffee|cafe|café|latte|tea|breakfast|drink/,
  },
  {
    id: 'mock-walgreens',
    name: 'Walgreens (24-hour pharmacy)',
    formattedAddress: '2020 S MacArthur Blvd, Springfield, IL 62704',
    lat: 39.7818,
    lng: -89.6773,
    hours: null, // open 24 hours
    words: /pharm|walgreens|cvs|drug|medicine|prescription|rx|24|store/,
  },
  {
    id: 'mock-stjohns',
    name: "HSHS St. John's Hospital",
    formattedAddress: '800 E Carpenter St, Springfield, IL 62769',
    lat: 39.8055691,
    lng: -89.6450105,
    hours: null,
    words: /hospital|\ber\b|emergency|urgent|medical/,
  },
];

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
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

function chicagoHour() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
  const h = Number(p.find((x) => x.type === 'hour').value) % 24;
  const m = Number(p.find((x) => x.type === 'minute').value);
  return h + m / 60;
}

function mockResults(q, origin) {
  const low = q.toLowerCase();
  const now = chicagoHour();
  return MOCK.map((p) => ({
    id: p.id,
    name: p.name,
    formattedAddress: p.formattedAddress,
    lat: p.lat,
    lng: p.lng,
    openNow: p.hours ? now >= p.hours[0] && now < p.hours[1] : true,
    distanceMiles: miles(origin, p),
    match: p.words.test(low),
  }))
    .filter((r) => r.match || r.distanceMiles > 0.05) // don't list the starting point itself
    .sort((a, b) => b.match - a.match || a.distanceMiles - b.distanceMiles)
    .slice(0, 3)
    .map(({ match, ...r }) => r);
}

async function google(key, body, extra) {
  const r = await fetch(SEARCH_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': extra ? FIELDS + ',' + extra : FIELDS },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (data && data.error && data.error.message) || 'Google Places error ' + r.status;
    throw Object.assign(new Error(msg), { status: r.status });
  }
  return data.places || [];
}

export default async function handler(req, res) {
  if (req.query && req.query.doctor) return npiLookup(req, res); // doctor lookup shares this function
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Use GET or POST' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });

  const src = req.method === 'POST' ? (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}) : req.query || {};
  const q = String(src.q || src.query || '').trim().slice(0, 200);
  const near = String(src.near || '').trim().slice(0, 200);
  const lat = Number(src.lat);
  const lng = Number(src.lng);
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);

  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (req.method === 'GET' && !q) return res.status(200).json({ ok: true, live: Boolean(key) });
  if (!q) return res.status(400).json({ error: 'Missing q' });

  // No key yet: realistic test locations.
  if (!key) {
    const origin = hasPoint ? { label: near || 'your location', lat, lng } : MOCK_ORIGIN;
    return res.status(200).json({
      source: 'mock',
      note: 'Test locations. Live map search turns on when GOOGLE_MAPS_API_KEY is added in Vercel.',
      origin,
      results: mockResults(q, origin),
    });
  }

  try {
    // Work out where "near" is, so distances make sense.
    let origin = hasPoint ? { label: near || 'your location', lat, lng } : null;
    if (!origin && near) {
      const [o] = await google(key, { textQuery: near, maxResultCount: 1 });
      if (o && o.location) origin = { label: (o.displayName && o.displayName.text) || near, lat: o.location.latitude, lng: o.location.longitude };
    }

    const body = { textQuery: q, maxResultCount: 5 };
    if (origin) {
      body.locationBias = { circle: { center: { latitude: origin.lat, longitude: origin.lng }, radius: 8000 } };
      body.rankPreference = 'DISTANCE';
    } else if (near) {
      body.textQuery = `${q} near ${near}`;
    }

    // Phone numbers only when asked (src.phone), since that field costs more per search.
    const wantPhone = String(src.phone || '') === '1';
    const places = await google(key, body, wantPhone ? 'places.nationalPhoneNumber' : '');
    let results = places
      .filter((p) => p.location)
      .map((p) => {
        const r = {
          id: p.id,
          name: (p.displayName && p.displayName.text) || 'Unnamed place',
          formattedAddress: p.formattedAddress || '',
          lat: p.location.latitude,
          lng: p.location.longitude,
          openNow: p.currentOpeningHours?.openNow ?? p.regularOpeningHours?.openNow ?? null,
        };
        if (p.nationalPhoneNumber) r.phone = p.nationalPhoneNumber;
        if (origin) r.distanceMiles = miles(origin, r);
        return r;
      });
    if (origin) results.sort((a, b) => a.distanceMiles - b.distanceMiles);
    results = results.slice(0, 3);

    return res.status(200).json({ source: 'google', origin, results });
  } catch (e) {
    return res.status(502).json({ error: 'Map search failed', detail: String(e.message || e).slice(0, 200) });
  }
}
