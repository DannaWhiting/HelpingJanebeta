// Vercel serverless function: Jane's natural voice.
// Turns text into speech with OpenAI's text-to-speech API using the
// OPENAI_API_KEY environment variable. If the key isn't set, the app falls
// back to the phone or computer's built-in voice.

export const config = { maxDuration: 30 };

// The four voice choices in Settings map to these voices.
const VOICES = { airy: 'shimmer', buttery: 'coral', rounded: 'sage', glassy: 'nova' };

// Matches the "Calm" style on openai.fm. Override with OPENAI_TTS_INSTRUCTIONS if you like.
const STYLE =
  process.env.OPENAI_TTS_INSTRUCTIONS ||
  'Voice: warm, calm and reassuring, like a kind nurse who knows this person well. ' +
  'Pacing: a normal, natural conversational pace. Do not slow down or drag out words; keep it flowing like everyday speech. ' +
  'Tone: gentle and friendly, never robotic or overly dramatic. ' +
  'If the words are about getting help, sound caring and steady, with a little more urgency, not alarmed.';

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
  const key = process.env.OPENAI_API_KEY;
  // Playback speed in the app (1.0 = as generated). gpt-4o-mini-tts ignores the API's speed setting,
  // so the app speeds playback up itself, keeping her pitch natural. Change with OPENAI_TTS_RATE.
  if (req.method === 'GET') {
    const rate = Math.min(1.5, Math.max(0.8, parseFloat(process.env.OPENAI_TTS_RATE || '1.15') || 1.15));
    return res.status(200).json({ ok: Boolean(key), rate });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!key) return res.status(503).json({ error: 'OPENAI_API_KEY is not set in Vercel' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const text = String(body.text || '').trim().slice(0, 1500);
  if (!text) return res.status(400).json({ error: 'No text' });
  const voice = process.env.OPENAI_TTS_VOICE || VOICES[body.voice] || 'shimmer';

  try {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
        voice,
        input: text,
        instructions: STYLE,
        response_format: 'mp3',
      }),
    });
    if (!r.ok) {
      const err = await r.text();
      return res.status(r.status).json({ error: err.slice(0, 500) });
    }
    const audio = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'private, max-age=86400');
    return res.status(200).send(audio);
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the speech service' });
  }
}
