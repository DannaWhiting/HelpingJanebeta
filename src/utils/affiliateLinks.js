// Amazon affiliate links for Helping Jane.
// The tag comes from the Vercel environment variable VITE_AMAZON_TAG
// (or NEXT_PUBLIC_AMAZON_TAG). If neither is set, links go to Amazon with no tag,
// so they still work and no one else's tag is ever used by mistake.
const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};
export const amazonTag = String(env.VITE_AMAZON_TAG || env.NEXT_PUBLIC_AMAZON_TAG || '').trim();

export const AFFILIATE_DISCLOSURE =
  'As an Amazon Associate, Helping Jane earns from qualifying purchases at no additional cost to you.';

// Adds ?tag= (or &tag=) to amazon.com links. Any other link comes back unchanged.
export function getAffiliateUrl(url, tag = amazonTag) {
  try {
    const u = new URL(url);
    if (!tag || !/(^|\.)amazon\.com$/i.test(u.hostname)) return url;
    u.searchParams.set('tag', tag);
    return u.toString();
  } catch {
    return url;
  }
}

// Outbound product links always open in a new tab with these attributes.
export const AFFILIATE_LINK_ATTRS = { target: '_blank', rel: 'nofollow sponsored noopener' };

// The app engine (src/legacy/helpingJane.js) is plain JavaScript; it reads the tag from here.
if (typeof window !== 'undefined') window.HJ_AMAZON_TAG = amazonTag;
