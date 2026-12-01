// Vercel serverless function: Caregiver Cheat Sheet for one medicine.
// 1) Looks up the medicine's official label on openFDA (free; OPENFDA_API_KEY is optional).
// 2) Asks Claude to turn the label into three plain-English lines for family caregivers.
// Keys live only in Vercel → Settings → Environment Variables. Nothing about the patient is sent.

export const config = { maxDuration: 30 };

const MODEL = process.env.ANTHROPIC_MODEL_QUICK || 'claude-haiku-5-5';

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const clip = (v, n) => (Array.isArray(v) ? v.join(' ') : String(v || '')).replace(/\s+/g, ' ').slice(0, n);

async function fdaLabel(name) {
  const q = name.replace(/["\\]/g, '').trim();
  const search = `openfda.brand_name:"${q}" openfda.generic_name:"${q}" openfda.substance_name:"${q}"`;
  const key = process.env.OPENFDA_API_KEY ? `&api_key=${encodeURIComponent(process.env.OPENFDA_API_KEY)}` : '';
  const url = `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(search)}&limit=1${key}`;
  const r = await fetch(url);
  if (!r.ok) return null;
  const j = await r.json();
  const d = j && j.results && j.results[0];
  if (!d) return null;
  return {
    generic: clip(d.openfda && d.openfda.generic_name, 120),
    indications: clip(d.indications_and_usage, 1200),
    boxed: clip(d.boxed_warning, 1200),
    warnings: clip(d.warnings_and_cautions || d.warnings, 1800),
    adverse: clip(d.adverse_reactions, 1000),
    dosing: clip(d.dosage_and_administration, 1200),
    patient: clip(d.patient_counseling_information || d.information_for_patients, 1200),
    interactions: clip(d.drug_interactions, 1000),
  };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });
  const name = String((req.query && req.query.name) || '').slice(0, 80).trim();
  if (!name) return res.status(400).json({ error: 'Add ?name=' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: 'ANTHROPIC_API_KEY is not set in Vercel' });

  let label = null;
  try {
    label = await fdaLabel(name);
  } catch {
    label = null;
  }

  const prompt = `You write caregiver medicine cheat sheets in plain English (6th-grade reading level) for family caregivers of an older adult. Use neutral wording (no he/she). Medicine: ${name}.
${label ? `Base your answer on this official FDA label text:\n${JSON.stringify(label)}` : 'No FDA label was found; use well-established drug information only.'}
Reply with JSON only: {"treats":"what it treats, one short sentence","watch":"common side effects and fall risks to watch for, one short sentence","stop":"the worst warning signs that mean stop and call the doctor right away (or 911), one short sentence","how":"how to give it, including timing, food or empty stomach, and anything that changes how it works such as grapefruit, calcium, iron, antacids or alcohol, one or two short sentences"}. If this is not a medicine you recognize, reply {"unknown":true}.`;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 600, messages: [{ role: 'user', content: prompt }] }),
    });
    const data = await r.json();
    const text = ((data && data.content) || []).map((b) => b.text || '').join('');
    const out = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    if (!out || out.unknown || !out.treats) return res.status(404).json({ error: 'Not found' });
    res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=86400');
    return res.status(200).json({ treats: out.treats, watch: out.watch, stop: out.stop, how: out.how, fda: Boolean(label) });
  } catch {
    return res.status(502).json({ error: 'Could not build the cheat sheet' });
  }
}
