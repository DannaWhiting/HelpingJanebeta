// Vercel serverless function: place an APPROVED supplies/grocery order.
// POST /api/orders  { store, method, items:[{n,q,p}], ship_to }
// GET  /api/orders  → { live:boolean }
//
// The app only calls this after the family admin taps "Approve & send order".
// Until an ordering partner is connected, this returns { placed:false } and the
// app keeps the order as a demo order (tracked inside Helping Jane).
//
// Plan (see MASTER_CHECKLIST.md, Phase 3 "Real supplies & grocery ordering"):
//   - Supplies shipped to the parent (Amazon, Walmart, Target, CVS, Walgreens…):
//     a buyer-side checkout partner such as Rye Universal Checkout (ORDER_PARTNER=rye,
//     ORDER_API_KEY) or Zinc. Payment with a card saved through Stripe.
//   - Groceries delivered same/next day: Instacart Partner API (optional, needs
//     Instacart approval) or the local store's own delivery/curbside (Jane sends
//     the approved list by email/text once Resend/Twilio are live).
//   - Order status updates come back by the partner's webhooks → Supabase → app.

export const config = { maxDuration: 20 };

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
  const live = Boolean(process.env.ORDER_API_KEY && process.env.ORDER_PARTNER);
  if (req.method === 'GET') return res.status(200).json({ ok: true, live, partner: live ? process.env.ORDER_PARTNER : null });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });

  let b = req.body || {};
  if (typeof b === 'string') {
    try { b = JSON.parse(b || '{}'); } catch { b = {}; }
  }
  const items = Array.isArray(b.items) ? b.items.slice(0, 60) : [];
  if (!items.length) return res.status(400).json({ error: 'No items' });

  if (!live) return res.status(200).json({ placed: false, reason: 'not_configured' });

  // The partner integration is written once the partner account, payment setup
  // and Supabase order records exist. Never place an order without them.
  return res.status(200).json({ placed: false, reason: 'partner_not_built', partner: process.env.ORDER_PARTNER });
}
