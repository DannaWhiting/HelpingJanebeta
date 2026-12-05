// Vercel serverless function: turns the caregiver's recorded voice into words.
// Uses OpenAI's transcription API with the OPENAI_API_KEY environment variable.
// Built for noisy places (an ER waiting room, a car with music on): the phone
// records the sound, this function writes down the words, and Jane answers.
// Change the model with OPENAI_STT_MODEL (default gpt-4o-transcribe).

export const config = { maxDuration: 30 };

const PROMPT =
  'A family caregiver talking to Jane, a care assistant, about their parent. ' +
  'Often about a hospital or ER visit: what happened, which hospital, doctors, medicines, ' +
  'and texts to family members. There may be music, traffic or hospital noise in the background.';

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new Error('too big');
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

async function transcribe(key, model, audio, type) {
  const ext = /mp4|m4a|aac/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : 'webm';
  const form = new FormData();
  form.append('file', new Blob([audio], { type: type || 'audio/webm' }), `voice.${ext}`);
  form.append('model', model);
  form.append('language', 'en');
  form.append('prompt', PROMPT);
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  const body = await r.text();
  if (!r.ok) throw Object.assign(new Error(body.slice(0, 400)), { status: r.status });
  try {
    return String(JSON.parse(body).text || '').trim();
  } catch {
    return body.trim();
  }
}

export default async function handler(req, res) {
  const key = process.env.OPENAI_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ok: Boolean(key) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!key) return res.status(503).json({ error: 'OPENAI_API_KEY is not set in Vercel' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });

  let audio = null;
  try {
    // Vercel may have already read the body (Buffer for application/octet-stream).
    const b = req.body;
    if (Buffer.isBuffer(b)) audio = b;
    else if (b instanceof Uint8Array) audio = Buffer.from(b);
  } catch {}
  if (!audio || !audio.length) {
    try {
      audio = await readBody(req, 12 * 1024 * 1024);
    } catch {
      return res.status(413).json({ error: 'Recording too long' });
    }
  }
  if (!audio.length) return res.status(400).json({ error: 'No sound' });
  const type = String(req.headers['x-audio-type'] || 'audio/webm').split(';')[0];
  const model = process.env.OPENAI_STT_MODEL || 'gpt-4o-transcribe';

  try {
    let text;
    try {
      text = await transcribe(key, model, audio, type);
    } catch (e) {
      // If the newer model isn't available on this key, fall back to Whisper.
      if (model !== 'whisper-1' && (e.status === 400 || e.status === 404)) text = await transcribe(key, 'whisper-1', audio, type);
      else throw e;
    }
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: 'Transcription failed: ' + String(e.message || e).slice(0, 200) });
  }
}
