/**
 * The logged-in Instagram session, read from the page itself: cookies for the
 * REST API, and the page tokens (fb_dtsg, lsd, Bloks version) that the
 * "Your activity" screens need. Nothing is ever sent anywhere else.
 */

import { IgApiError, type BloksTokens, type GraphTokens } from '../core/api';
import type { IgUser } from '../core/types';
import { AbortedError } from '../core/util';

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
  if (!id || !/^\d+$/.test(id)) return null;
  firstUserId ??= id;
  return id;
};

/** First account seen in this page. */
let firstUserId: string | null = null;
/** Account written in the page itself. */
let pageOwner: string | null = null;

/**
 * Account this page was loaded for. Cookies are shared by all tabs: switching account in
 * another one changes who is logged in here too, while the page still shows the first account.
 */
export const pageAccountId = () => pageOwner ?? firstUserId;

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

/**
 * A module of the web app, when the page has loaded it. Its own list of modules is checked
 * first: asking for one that doesn't exist gets reported to Instagram as an error of the page.
 */
export function pageModule(name: string): any {
  const req = (window as unknown as { require?: PageRequire }).require;
  if (typeof req !== 'function') return null;
  try {
    const known = req('__debug')?.modulesMap;
    if (known && !(known instanceof Map ? known.has(name) : name in known)) return null;
    return req(name) ?? null;
  } catch {
    return null;
  }
}

const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);

/** fb_dtsg as the page would send it right now (it is renewed while the tab stays open). */
function liveDtsg(): string | undefined {
  try {
    const token = str(pageModule('DTSG')?.getToken?.());
    if (token) return token;
  } catch { /* fall through */ }
  return str(pageModule('DTSGInitialData')?.token);
}

/** __dyn, __csr, __hs, __rev… exactly as the page sends them. */
function pageParams(): Record<string, string> | undefined {
  try {
    const params = pageModule('getAsyncParams')?.('POST');
    if (!params || typeof params !== 'object') return undefined;
    const extra: Record<string, string> = {};
    for (const [k, v] of Object.entries(params)) if (typeof v === 'string' || typeof v === 'number') extra[k] = String(v);
    delete extra.fb_dtsg;
    delete extra.lsd;
    delete extra.jazoest;
    return extra;
  } catch {
    return undefined;
  }
}

function fromModules(): Partial<BloksTokens> {
  const found: Partial<BloksTokens> = {
    dtsg: liveDtsg(),
    lsd: str(pageModule('LSD')?.token),
    bkv: str(pageModule('WebBloksVersioningID')?.versioningID),
    extra: pageParams(),
  };
  for (const k of Object.keys(found) as (keyof BloksTokens)[]) if (found[k] === undefined) delete found[k];
  return found;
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

/** HTML of one of Instagram's pages, with a time limit (a timeout is not the user pressing Stop). */
async function loadPage(path: string, signal?: AbortSignal, timeLimit = 20_000): Promise<{ resp: Response; html: string }> {
  const inner = new AbortController();
  const abort = () => inner.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(abort, timeLimit);
  try {
    const resp = await nativeFetch(path, { credentials: 'include', headers: { Accept: 'text/html' }, signal: inner.signal });
    return { resp, html: await resp.text() };
  } catch (err) {
    if (signal?.aborted) throw new AbortedError();
    throw new IgApiError('network', 0, `Network error: ${(err as Error).message}`);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

// ---- GraphQL (web messenger) ---------------------------------------------------------------

let pageTokens: GraphTokens | null = null;
/** Never sent again: the page keeps giving its token even once Instagram no longer takes it. */
const refusedTokens = new Set<string>();

/**
 * Tokens for /api/graphql, read again before every request. `refused` is the fb_dtsg Instagram
 * just turned down: only then is a fresh one taken from the HTML of a page of yours.
 */
export async function getGraphTokens(refused: string | null, signal?: AbortSignal): Promise<GraphTokens> {
  if (refused) refusedTokens.add(refused);
  const live = fromModules();
  const usable = (t: Partial<GraphTokens> | null): t is GraphTokens => !!t?.dtsg && !refusedTokens.has(t.dtsg);
  if (usable(live)) return live;
  if (usable(pageTokens)) return pageTokens;
  const { resp, html } = await loadPage('/your_activity/interactions/comments/', signal);
  const found = tokensFromHtml(html);
  if (!found.dtsg) throw new IgApiError(/\/accounts\/login/.test(resp.url) ? 'login' : 'drift', resp.status, 'Page tokens not found');
  // Instagram still hands out this very token: it was not the problem, don't load a page for every request.
  refusedTokens.delete(found.dtsg);
  return (pageTokens = { ...live, lsd: found.lsd ?? live.lsd, dtsg: found.dtsg });
}

/** The id the open page itself would use for a GraphQL operation, with the page flags that go with it. */
export function pageDocument(name: string): { docId: string; flags: Record<string, unknown> | null } | null {
  for (const module of [`${name}$Parameters`, `${name}.graphql`]) {
    const found = pageModule(module);
    const params = found?.params ?? found?.default?.params;
    const docId = String(params?.id ?? '');
    if (!/^\d+$/.test(docId)) continue;
    const flags: Record<string, unknown> = {};
    try {
      for (const [key, provider] of Object.entries<any>(params.providedVariables ?? {})) {
        flags[key] = (provider?.get ?? provider?.default?.get)?.call(provider?.get ? provider : provider?.default);
      }
    } catch {
      return { docId, flags: null };
    }
    return { docId, flags };
  }
  const id = pageModule(`${name}_instagramRelayOperation`);
  const docId = String(id?.default ?? id ?? '');
  return /^\d+$/.test(docId) ? { docId, flags: null } : null;
}

// ---- who is logged in ----------------------------------------------------------------------

const USERNAME = /^[A-Za-z0-9._]{1,30}$/;

/** Finds the ["PolarisViewer", [...], {data, id}] entry anywhere in a JSON block. */
function findViewer(root: unknown): any {
  const stack: unknown[] = [root];
  while (stack.length) {
    const value = stack.pop();
    if (Array.isArray(value)) {
      if (value[0] === 'PolarisViewer' && Array.isArray(value[1]) && value[2] && typeof value[2] === 'object') return value[2];
      for (const x of value) if (x && typeof x === 'object') stack.push(x);
    } else if (value && typeof value === 'object') {
      for (const x of Object.values(value)) if (x && typeof x === 'object') stack.push(x);
    }
  }
  return null;
}

interface Viewer {
  id: string;
  info: Partial<IgUser>;
}

/** Null when nobody is logged in there. */
function readViewer(viewer: any): Viewer | null {
  const data = viewer?.data;
  const id = String(data?.id ?? viewer?.id ?? '');
  if (!data || typeof data !== 'object' || !/^\d+$/.test(id)) return null;
  const username = str(data.username);
  const info = {
    username: username && USERNAME.test(username) ? username : undefined,
    full_name: str(data.full_name),
    profile_pic_url: str(data.profile_pic_url_hd) ?? str(data.profile_pic_url),
  };
  return { id, info };
}

function viewerInJson(json: string): Viewer | null {
  if (!json.includes('"PolarisViewer"')) return null;
  try {
    return readViewer(findViewer(JSON.parse(json)));
  } catch {
    return null;
  }
}

/** Same thing in the HTML of a page, and only if it is the expected account. */
export function viewerFromHtml(html: string, userId: string): Partial<IgUser> | null {
  for (const m of html.matchAll(/<script\b[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)) {
    const found = viewerInJson(m[1]);
    if (found?.id === userId) return found.info;
  }
  return null;
}

/**
 * Your profile link in Instagram's own navigation: a link to /name/ around one picture whose
 * description contains that same name, whatever the language. Other people's avatars (feed,
 * stories) are never next to the Home, Reels and Messages links.
 */
function viewerFromNavigation(): Partial<IgUser> | null {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const name = /^\/([A-Za-z0-9._]{1,30})\/$/.exec(link.getAttribute('href') ?? '')?.[1];
    if (!name) continue;
    const pictures = link.querySelectorAll('img');
    if (pictures.length !== 1 || !pictures[0].alt.includes(name) || link.closest('[role="dialog"], main, article')) continue;
    let bar: HTMLElement | null = link.parentElement;
    while (bar && !(bar.querySelector('a[href="/"]') && bar.querySelector('a[href^="/direct/"]'))) bar = bar.parentElement;
    if (!bar || bar.querySelector('main, article')) continue;
    return { username: name, profile_pic_url: pictures[0].currentSrc || pictures[0].src || undefined };
  }
  return null;
}

/** Everything the open page says about the logged-in account, without any request. */
export function pageViewer(userId: string): Partial<IgUser> {
  const found: Partial<IgUser> = {};
  const add = (more: Partial<IgUser>) => {
    for (const k of ['username', 'full_name', 'profile_pic_url'] as const) found[k] ??= more[k];
  };
  const addViewer = (viewer: Viewer | null) => {
    if (!viewer) return;
    pageOwner ??= viewer.id;
    if (viewer.id === userId) add(viewer.info);
  };
  const complete = () => !!(found.username && found.profile_pic_url);
  for (const script of document.querySelectorAll('script[type="application/json"]')) {
    addViewer(viewerInJson(script.textContent ?? ''));
    if (complete()) return found;
  }
  addViewer(readViewer(pageModule('PolarisViewer')));
  // The navigation bar carries no id: worthless if the page was loaded for another account.
  if (complete() || pageAccountId() !== userId) return found;
  const nav = viewerFromNavigation();
  // It must also agree with what is already known.
  if (nav && (!found.username || found.username === nav.username)) add(nav);
  return found;
}

/** Last resort for the name and the picture: the same block, in a freshly loaded home page. */
export async function fetchViewer(userId: string, signal?: AbortSignal): Promise<Partial<IgUser> | null> {
  // Short limit: the caller still has another source to try.
  return viewerFromHtml((await loadPage('/', signal, 8000)).html, userId);
}
