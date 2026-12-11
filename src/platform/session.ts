/**
 * The logged-in Instagram session, read from the page itself: cookies for the
 * REST API, and the page tokens (fb_dtsg, lsd, Bloks version) that the
 * "Your activity" screens need. Nothing is ever sent anywhere else.
 */

import { IgApiError, type BloksTokens } from '../core/api';

// Captured at document-start, before any other script can wrap window.fetch.
const realFetch = window.fetch.bind(window);
export const nativeFetch: typeof fetch = (input, init) => realFetch(input, init);

export function readCookie(name: string): string | null {
  for (const part of document.cookie.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) {
      try {
        return decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        return part.slice(i + 1).trim();
      }
    }
  }
  return null;
}

export const csrfToken = () => readCookie('csrftoken');

/** Id of the logged-in account (the `sessionid` cookie itself is HttpOnly and never read). */
export const sessionUserId = () => {
  const id = readCookie('ds_user_id');
  return id && /^\d+$/.test(id) ? id : null;
};

/** X-IG-WWW-Claim as the web app stores it. */
export function wwwClaim(): string | null {
  try {
    return sessionStorage.getItem('www-claim-v2') || null;
  } catch {
    return null;
  }
}

// ---- page tokens -----------------------------------------------------------------------

type PageRequire = (name: string) => any;

/** The web app's module system, when it is reachable from the page. */
function pageRequire(): PageRequire | null {
  const req = (window as unknown as { require?: PageRequire }).require;
  return typeof req === 'function' ? req : null;
}

function fromModules(): Partial<BloksTokens> {
  const req = pageRequire();
  if (!req) return {};
  const get = (name: string) => {
    try {
      return req(name);
    } catch {
      return null;
    }
  };
  const out: Partial<BloksTokens> = {};
  const dtsg = get('DTSGInitialData')?.token;
  const lsd = get('LSD')?.token;
  const bkv = get('WebBloksVersioningID')?.versioningID;
  if (typeof dtsg === 'string') out.dtsg = dtsg;
  if (typeof lsd === 'string') out.lsd = lsd;
  if (typeof bkv === 'string') out.bkv = bkv;
  // __dyn, __csr, __hs, __rev… exactly as the page sends them.
  try {
    const params = get('getAsyncParams')?.('POST');
    if (params && typeof params === 'object') {
      const extra: Record<string, string> = {};
      for (const [k, v] of Object.entries(params)) if (typeof v === 'string' || typeof v === 'number') extra[k] = String(v);
      delete extra.fb_dtsg;
      delete extra.lsd;
      delete extra.jazoest;
      out.extra = extra;
    }
  } catch { /* optional */ }
  return out;
}

export function tokensFromHtml(html: string): Partial<BloksTokens> {
  const out: Partial<BloksTokens> = {};
  const dtsg = /"DTSGInitialData",\[\],\{"token":"([^"]+)"/.exec(html) ?? /"dtsg":\{"token":"([^"]+)"/.exec(html);
  const lsd = /"LSD",\[\],\{"token":"([^"]+)"/.exec(html);
  const bkv = /"WebBloksVersioningID",\[\],\{"versioningID":"([0-9a-f]+)"/.exec(html);
  if (dtsg) out.dtsg = dtsg[1];
  if (lsd) out.lsd = lsd[1];
  if (bkv) out.bkv = bkv[1];
  return out;
}

const complete = (t: Partial<BloksTokens>): t is BloksTokens => !!(t.dtsg && t.lsd && t.bkv);

let cached: BloksTokens | null = null;
let inflight: Promise<BloksTokens> | null = null;

/**
 * Tokens for /async/wbloks/fetch/. Taken from the page when possible, otherwise
 * from the HTML of a "Your activity" page (same origin, your own session).
 */
export function getBloksTokens(fresh: boolean, signal?: AbortSignal): Promise<BloksTokens> {
  if (!fresh && cached) return Promise.resolve(cached);
  if (!fresh) {
    const live = fromModules();
    if (complete(live)) return Promise.resolve((cached = live));
  }
  inflight ??= (async () => {
    try {
      const resp = await nativeFetch('/your_activity/interactions/comments/', { credentials: 'include', signal });
      const html = await resp.text();
      const found = { ...fromModules(), ...tokensFromHtml(html) };
      if (!complete(found)) {
        throw new IgApiError(/login/i.test(resp.url) ? 'login' : 'drift', resp.status, 'Page tokens not found');
      }
      return (cached = found);
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export const resetBloksTokens = () => (cached = null);
