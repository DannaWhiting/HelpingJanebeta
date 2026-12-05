// Vercel serverless function: Ask Jane and Chatty Jane.
// Forwards the app's conversation to the Anthropic Messages API using the
// ANTHROPIC_API_KEY environment variable (set it in Vercel → Settings → Environment Variables).
// Tools (opening screens, adding events, flagging concerns) run in the browser;
// this function only relays one model turn at a time.

export const config = { maxDuration: 60 };

const MODELS = {
  default: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
  quick: process.env.ANTHROPIC_MODEL_QUICK || 'claude-haiku-5-5',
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

export default async function handler(req, res) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ok: Boolean(key) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!key) return res.status(503).json({ error: 'ANTHROPIC_API_KEY is not set in Vercel' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const { messages, tools, tier } = body;
  if (!Array.isArray(messages) || !messages.length || messages.length > 80) {
    return res.status(400).json({ error: 'Bad messages' });
  }
  if (JSON.stringify(body).length > 400000) return res.status(413).json({ error: 'Too large' });

  const quick = tier === 'quick';
  const payload = {
    model: quick ? MODELS.quick : MODELS.default,
    max_tokens: quick ? 500 : 1500,
    messages,
  };
  if (Array.isArray(tools) && tools.length) payload.tools = tools.slice(0, 32);

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the Anthropic API' });
  }
}
