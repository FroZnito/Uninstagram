/**
 * Instagram media ids. A post's numeric id ("pk") is a 64-bit integer, so all
 * arithmetic goes through BigInt: plain numbers silently lose precision above 2^53.
 *
 * The shortcode in /p/CODE/ and /reel/CODE/ is that same pk written in base 64
 * with the alphabet below. Longer shortcodes (private accounts) carry extra
 * characters after the first 11, which do not belong to the id.
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const INDEX = new Map([...ALPHABET].map((c, i) => [c, BigInt(i)]));

/** Instagram's id epoch: ids carry the creation time in milliseconds in their top 41 bits. */
export const IG_EPOCH = 1314220021721n;

export const isMediaPk = (value: unknown): value is string => typeof value === 'string' && /^\d{6,25}$/.test(value);

export const isShortcode = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Za-z0-9_-]{5,}$/.test(value);

/**
 * Share links of private posts append a 28-character token to the real
 * shortcode (which is 5 to 11 characters long): strip exactly that suffix.
 */
export function cleanShortcode(code: string): string {
  const raw = code.trim();
  return raw.length > 28 ? raw.slice(0, -28) : raw;
}

export function shortcodeToPk(code: string): string | null {
  const clean = cleanShortcode(code);
  if (!isShortcode(clean) || clean.length > 12) return null;
  let n = 0n;
  for (const c of clean) {
    const v = INDEX.get(c);
    if (v === undefined) return null;
    n = n * 64n + v;
  }
  return n > 0n ? n.toString() : null;
}

export function pkToShortcode(pk: string): string {
  let n = BigInt(pk);
  if (n <= 0n) return 'A';
  let out = '';
  while (n > 0n) {
    out = ALPHABET[Number(n % 64n)] + out;
    n /= 64n;
  }
  return out;
}

/** "1234_5678" (media id with owner) → "1234". */
export const mediaPk = (id: string | number) => String(id).split('_')[0];

/** Creation time of a media, derived from its pk (only meaningful for ids minted since 2011). */
export function pkToDate(pk: string): Date | null {
  try {
    const ms = (BigInt(mediaPk(pk)) >> 23n) + IG_EPOCH;
    const d = new Date(Number(ms));
    return d.getFullYear() >= 2010 && d.getFullYear() <= 2100 ? d : null;
  } catch {
    return null;
  }
}

/** Extracts the shortcode from an instagram.com post / reel / tv link. */
export function shortcodeFromUrl(url: string): string | null {
  const m = /instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([A-Za-z0-9_-]{5,})/i.exec(url) ?? /^\/(?:p|reels?|tv)\/([A-Za-z0-9_-]{5,})/.exec(url);
  return m ? m[1] : null;
}

/** Username from an instagram.com profile link ("https://www.instagram.com/_u/name" too). */
export function usernameFromUrl(url: string): string | null {
  const m = /instagram\.com\/(?:_u\/)?([A-Za-z0-9._]{1,30})\/?(?:[?#].*)?$/i.exec(url.trim());
  if (!m) return null;
  const name = m[1].toLowerCase();
  return RESERVED.has(name) ? null : name;
}

const RESERVED = new Set([
  'p', 'reel', 'reels', 'tv', 'stories', 'explore', 'direct', 'accounts', 'your_activity', 'about', 'legal', 'developer',
  'api', 'graphql', 'web', 'challenge', 'emails', 'session', 'privacy', 'terms', 'help',
]);

export function compareIds(a: string, b: string): number {
  const x = BigInt(mediaPk(a));
  const y = BigInt(mediaPk(b));
  return x < y ? -1 : x > y ? 1 : 0;
}
