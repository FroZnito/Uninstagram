/**
 * Client for the internal endpoints the instagram.com web app itself calls.
 * Everything runs same-origin with the user's own cookies; nothing is ever
 * sent anywhere but www.instagram.com.
 *
 * Two transports:
 *  - REST  (`/api/v1/...`): JSON, CSRF header + web app id.
 *  - Bloks (`/async/wbloks/fetch/`): the "Your activity" screens (the only
 *    place that lists your own comments and likes) and their bulk actions.
 */

import { asBloksMap, findIdsAfter, readBloksAnswer, scanBloks, stringifyParams, type BloksValue } from './bloks';
import { mediaPk, shortcodeToPk } from './shortcode';
import { mediaKindOf, type IgMedia, type IgUser, type Item } from './types';
import { isAbortError, sleep as defaultSleep, throwIfAborted, type Sleeper } from './util';

export const IG_APP_ID = '936619743392459';
export const ASBD_ID = '359341';

/**
 * - login:      session expired / logged out.
 * - checkpoint: Instagram wants the user to confirm it's them: stop everything.
 * - blocked:    "Action blocked" / feedback_required / "Please wait a few minutes": stop and wait hours.
 * - rate:       HTTP 429 that kept coming back.
 * - notfound:   the thing is already gone.
 * - forbidden:  not allowed (private, blocked…).
 * - drift:      Instagram answered something we don't understand (changed endpoint / format).
 * - server / network / fail: everything else.
 */
export type IgErrorKind =
  | 'login' | 'checkpoint' | 'blocked' | 'rate' | 'notfound' | 'forbidden' | 'drift' | 'server' | 'network' | 'fail';

export class IgApiError extends Error {
  constructor(
    public kind: IgErrorKind,
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = 'IgApiError';
  }
}

export const isFatal = (err: unknown) =>
  err instanceof IgApiError && (err.kind === 'login' || err.kind === 'checkpoint' || err.kind === 'blocked');

export interface RateLimitInfo {
  waitMs: number;
  route: string;
}

export interface ApiHooks {
  onRateLimit?(info: RateLimitInfo): void;
  onRetry?(reason: string, attempt: number, waitMs: number): void;
}

/** Tokens the web app puts in every Bloks / GraphQL form body. */
export interface BloksTokens {
  dtsg: string;
  lsd: string;
  /** WebBloksVersioningID: 64 hex chars. */
  bkv: string;
  /** Extra page parameters (__dyn, __csr, __hs, __rev…) when the page exposes them. */
  extra?: Record<string, string>;
}

export interface ApiConfig {
  getCsrf: () => string | null;
  /** X-IG-WWW-Claim as last used by the page itself; '0' when unknown (a stale claim gets a 401). */
  getClaim?: () => string | null;
  getBloksTokens: (fresh: boolean, signal?: AbortSignal) => Promise<BloksTokens>;
  baseUrl?: string;
  fetch?: typeof fetch;
  sleep?: Sleeper;
  now?: () => number;
  hooks?: ApiHooks;
}

type Query = Record<string, string | number | boolean | undefined>;

interface RestOptions {
  query?: Query;
  form?: Record<string, string>;
  signal?: AbortSignal;
  maxRetries?: number;
  /** How many 429 answers to wait out before giving up (default 6: up to about 45 minutes). */
  maxRateLimits?: number;
}

const LOGIN_RE = /login_required|not.?logged|log ?in/i;
const BLOCK_RE = /feedback_required|please wait a few minutes|action.?blocked|try again later|spam|restrict/i;
const CHECKPOINT_RE = /checkpoint_required|challenge_required|consent_required/i;

/** Turns an error body into an error kind. */
export function classifyFailure(status: number, body: any): IgErrorKind {
  const text = typeof body === 'string' ? body : JSON.stringify(body ?? '');
  const msg = `${body?.message ?? ''} ${body?.error_type ?? ''} ${body?.feedback_title ?? ''}`;
  if (CHECKPOINT_RE.test(msg) || body?.checkpoint_url || body?.challenge) return 'checkpoint';
  if (status === 401 || body?.require_login || LOGIN_RE.test(String(body?.message ?? ''))) return 'login';
  if (body?.spam || BLOCK_RE.test(msg)) return 'blocked';
  if (status === 429) return 'rate';
  if (status === 404 || /not.?found|does not exist|media_not_found|deleted/i.test(msg)) return 'notfound';
  if (status === 403) return /login/i.test(text) ? 'login' : 'forbidden';
  if (status >= 500) return 'server';
  return 'fail';
}

async function readText(resp: Response): Promise<string> {
  return resp.text().catch(() => '');
}

const backoff = (attempt: number) => Math.min(120_000, 2000 * 2 ** attempt);

// ---- activity center (Bloks) ---------------------------------------------------------

export type ActivityKind = 'comments' | 'likes';

const APPS: Record<ActivityKind, { screen: string; next: string; refresh: string; action: string; defaults: number[] }> = {
  comments: {
    screen: 'com.instagram.privacy.activity_center.comments_screen',
    next: 'com.instagram.privacy.activity_center.comments_next',
    refresh: 'com.instagram.privacy.activity_center.comments_refresh',
    action: 'com.instagram.privacy.activity_center.comments_delete',
    defaults: [1038143070, 1038143071],
  },
  likes: {
    screen: 'com.instagram.privacy.activity_center.liked_media_screen',
    next: 'com.instagram.privacy.activity_center.liked_next',
    refresh: 'com.instagram.privacy.activity_center.liked_refresh',
    action: 'com.instagram.privacy.activity_center.liked_unlike',
    defaults: [338448940, 338448941],
  },
};

export const activityApps = (kind: ActivityKind) => APPS[kind];

/** Sort / date window of an activity listing (dates in unix seconds, -1 = open). */
export interface ActivityQuery {
  oldestFirst: boolean;
  start: number;
  end: number;
}

export const defaultActivityQuery = (): ActivityQuery => ({ oldestFirst: false, start: -1, end: -1 });
export const isDefaultQuery = (q: ActivityQuery) => !q.oldestFirst && q.start === -1 && q.end === -1;

/** The screen's "Sort & filter" fields, exactly as its own Apply button sends them. */
export function activityState(q: ActivityQuery): Record<string, string | number | boolean> {
  return {
    main_order_state_value: !q.oldestFirst,
    main_attribute_order_state_value: q.oldestFirst ? 'oldest_to_newest' : 'newest_to_oldest',
    main_date_start_state_value: q.start,
    main_date_end_state_value: q.end,
    main_authors_state_value: '',
    main_filter_to_visible_on_facebook_value: false,
    main_includes_location_value: false,
    main_liked_privately_value: false,
    main_content_type_value: 0,
    main_content_types_value: 'Posts, Reels',
    main_account_history_events_state_value: '',
    entrypoint: '',
    shared_user_id: '',
    main_filter_to_visible_from_facebook_value: false,
  };
}

export interface ActivityPage {
  items: Item[];
  /** Params of the next page (echoed verbatim), or null at the end. */
  next: Record<string, string> | null;
  /** content_container_id / content_element_id needed by the bulk action. */
  ids: number[];
  /** Maps that looked like rows but could not be read (format drift). */
  unreadable: number;
}

const s = (v: BloksValue | undefined): string => (v === null || v === undefined ? '' : typeof v === 'object' ? '' : String(v));
const yes = (v: BloksValue | undefined) => v === true || v === 'true' || v === 1;
const no = (v: BloksValue | undefined) => v === false || v === 'false' || v === 0;

const UNITS: Record<string, number> = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5, y: 31_536e6 };

/** "3w", "5d", "2 h", "104w" → an estimated timestamp (Your activity shows ages, not dates). */
export function parseRelativeAge(age: string, now = Date.now()): number | null {
  const m = /^\s*(\d+)\s*([smhdwy])/i.exec(age);
  if (m) return now - Number(m[1]) * UNITS[m[2].toLowerCase()];
  const d = Date.parse(age);
  return Number.isFinite(d) ? d : null;
}

const safeUrl = (u: string) => (/^https:\/\//i.test(u) ? u : null);

export function parseCommentRows(maps: Record<string, BloksValue>[], now = Date.now()): Item[] {
  const posts = new Map<string, { image: string; author: string }>();
  for (const m of maps) {
    if (m.comment_id !== undefined || m.post_id === undefined) continue;
    posts.set(s(m.post_id), { image: s(m.post_image_url), author: s(m.post_author_username) });
  }
  const out: Item[] = [];
  for (const m of maps) {
    const id = s(m.comment_id);
    const postId = mediaPk(s(m.post_id));
    if (!/^\d+$/.test(id) || !/^\d+$/.test(postId)) continue;
    if (no(m.user_created_this_comment) || no(m.should_include_checkbox) || no(m.is_selectable)) continue;
    const code = s(m.post_media_code);
    const ctx = posts.get(s(m.post_id));
    out.push({
      key: id,
      category: 'comments',
      mediaId: postId,
      text: s(m.comment_text),
      owner: s(m.post_author_username) || ctx?.author || '',
      timestamp: parseRelativeAge(s(m.comment_time), now),
      approxTime: true,
      url: safeUrl(s(m.comment_url)) ?? (code ? `https://www.instagram.com/p/${code}/` : null),
      thumb: safeUrl(ctx?.image ?? '') ,
      kind: null,
      flags: { ownMedia: yes(m.is_self_media) },
    });
  }
  return out;
}

export function parseLikeRows(maps: Record<string, BloksValue>[]): Item[] {
  const out: Item[] = [];
  for (const m of maps) {
    const code = s(m.media_code);
    if (!/^[A-Za-z0-9_-]{5,}$/.test(code)) continue;
    if (no(m.should_include_checkbox) || no(m.is_selectable)) continue;
    const rawId = s(m.media_id);
    const pk = rawId ? mediaPk(rawId) : shortcodeToPk(code);
    if (!pk) continue;
    // "Reel, 1 of 9, by @someone, shared November 12, 2026"
    const label = s(m.accessibility_label);
    const author = /@([A-Za-z0-9._]{1,30})/.exec(label)?.[1] ?? s(m.media_owner_username);
    const shared = /shared (.+)$/i.exec(label);
    const sharedAt = shared ? Date.parse(shared[1]) : NaN;
    const reel = s(m.media_product_type) === 'clips';
    out.push({
      key: rawId.includes('_') ? rawId : `${pk}_0`,
      category: 'likes',
      mediaId: pk,
      text: label,
      owner: author,
      // The post's date: Your activity filters by like date server side.
      timestamp: Number.isFinite(sharedAt) ? sharedAt : null,
      approxTime: true,
      url: `https://www.instagram.com/${reel ? 'reel' : 'p'}/${code}/`,
      thumb: safeUrl(s(m.media_image_url)),
      kind: reel ? 'reel' : mediaKindOf({ media_type: Number(m.media_type) }),
    });
  }
  return out;
}

// ---- client ------------------------------------------------------------------------------

export class InstagramApi {
  readonly stats = { requests: 0, rateLimits: 0, rateLimitedMs: 0, lastPing: 0, avgPing: 0 };
  private readonly fetchImpl: typeof fetch;
  private readonly sleep: Sleeper;
  private readonly now: () => number;
  private reqCounter = 0;

  constructor(private cfg: ApiConfig) {
    // Bind to window: calling a detached native fetch throws "Illegal invocation".
    this.fetchImpl = cfg.fetch ?? ((input, init) => window.fetch(input, init));
    this.sleep = cfg.sleep ?? defaultSleep;
    this.now = cfg.now ?? Date.now;
  }

  set hooks(h: ApiHooks | undefined) {
    this.cfg.hooks = h;
  }

  private url(path: string, query?: Query) {
    const params = new URLSearchParams();
    if (query) for (const [k, v] of Object.entries(query)) if (v !== undefined) params.append(k, String(v));
    const qs = params.toString();
    return `${this.cfg.baseUrl ?? ''}${path}${qs ? `${path.includes('?') ? '&' : '?'}${qs}` : ''}`;
  }

  private recordPing(ms: number) {
    this.stats.lastPing = ms;
    this.stats.avgPing = this.stats.avgPing ? Math.round(this.stats.avgPing * 0.85 + ms * 0.15) : ms;
  }

  /** fetch with retries on network errors, 5xx and 429. Returns the final response. */
  private async send(route: string, url: string, init: RequestInit, signal: AbortSignal | undefined, maxRetries: number, tolerate5xx = false, maxRateLimits = 6) {
    let failures = 0;
    let limits = 0;
    for (;;) {
      throwIfAborted(signal);
      const started = this.now();
      let resp: Response;
      try {
        resp = await this.fetchImpl(url, { ...init, credentials: 'include', signal });
      } catch (err) {
        if (isAbortError(err) || signal?.aborted) throw err;
        if (++failures > maxRetries) throw new IgApiError('network', 0, `Network error: ${(err as Error).message}`);
        const wait = backoff(failures);
        this.cfg.hooks?.onRetry?.('network', failures, wait);
        await this.sleep(wait, signal);
        continue;
      }
      this.stats.requests++;
      this.recordPing(this.now() - started);

      if (resp.status === 429) {
        if (++limits > maxRateLimits) throw new IgApiError('rate', 429, 'Rate limited too many times in a row');
        const retryAfter = Number(resp.headers.get('retry-after'));
        const waitMs = retryAfter > 0 ? retryAfter * 1000 + 500 : Math.min(15 * 60_000, 60_000 * 2 ** (limits - 1));
        this.stats.rateLimits++;
        this.stats.rateLimitedMs += waitMs;
        this.cfg.hooks?.onRateLimit?.({ waitMs, route });
        await this.sleep(waitMs, signal);
        continue;
      }
      if (resp.status >= 500 && !tolerate5xx) {
        if (++failures > maxRetries) throw new IgApiError('server', resp.status, `Server error ${resp.status}`);
        const wait = backoff(failures);
        this.cfg.hooks?.onRetry?.(`HTTP ${resp.status}`, failures, wait);
        await this.sleep(wait, signal);
        continue;
      }
      return resp;
    }
  }

  // ---- REST --------------------------------------------------------------------------

  async rest<T = any>(method: 'GET' | 'POST', path: string, opts: RestOptions = {}): Promise<T> {
    const csrf = this.cfg.getCsrf();
    const headers: Record<string, string> = {
      Accept: '*/*',
      'X-IG-App-ID': IG_APP_ID,
      'X-ASBD-ID': ASBD_ID,
      'X-Requested-With': 'XMLHttpRequest',
      'X-IG-WWW-Claim': this.cfg.getClaim?.() || '0',
    };
    if (csrf) headers['X-CSRFToken'] = csrf;
    let body: string | undefined;
    if (method === 'POST') {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
      body = new URLSearchParams(opts.form ?? {}).toString();
    }
    const route = `${method} ${path.replace(/\d{5,}/g, ':id')}`;
    const resp = await this.send(route, this.url(path, opts.query), { method, headers, body }, opts.signal, opts.maxRetries ?? 3, false, opts.maxRateLimits);
    if (/\/accounts\/login|\/challenge\//.test(resp.url)) {
      throw new IgApiError(/challenge/.test(resp.url) ? 'checkpoint' : 'login', resp.status, 'Redirected to login');
    }
    const text = await readText(resp);
    let json: any = null;
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      // An HTML page instead of JSON: logged out, or the route changed.
      const kind = /"viewerId":null|accounts\/login/.test(text) ? 'login' : resp.status === 404 ? 'notfound' : 'drift';
      throw new IgApiError(kind, resp.status, `Unexpected ${resp.headers.get('content-type') ?? 'answer'} (HTTP ${resp.status})`);
    }
    if (!resp.ok || json?.status === 'fail') {
      const kind = classifyFailure(resp.status, json);
      throw new IgApiError(kind, resp.status, String(json?.message || json?.feedback_message || `HTTP ${resp.status}`), json);
    }
    return json as T;
  }

  // ---- Bloks -----------------------------------------------------------------------------

  /** One call to /async/wbloks/fetch/. `uncertain` is true when the server answered 5xx (actions may still have run). */
  async bloks(appId: string, type: 'app' | 'action', params: unknown, signal?: AbortSignal, opts: { tolerate5xx?: boolean } = {}) {
    for (let attempt = 0; ; attempt++) {
      const tokens = await this.cfg.getBloksTokens(attempt > 0, signal);
      let j = 0;
      for (let i = 0; i < tokens.dtsg.length; i++) j += tokens.dtsg.charCodeAt(i);
      const form = new URLSearchParams({
        ...(tokens.extra ?? {}),
        __d: 'www',
        __user: '0',
        __a: '1',
        __req: (++this.reqCounter).toString(36),
        __comet_req: '7',
        __crn: 'comet.igweb.PolarisYourActivityInteractionsRoute',
        fb_dtsg: tokens.dtsg,
        jazoest: `2${j}`,
        lsd: tokens.lsd,
        params: JSON.stringify(params),
      });
      const url = this.url('/async/wbloks/fetch/', { appid: appId, type, __bkv: tokens.bkv });
      const resp = await this.send(`BLOKS ${appId}`, url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-FB-LSD': tokens.lsd, 'X-ASBD-ID': ASBD_ID },
        body: form.toString(),
      }, signal, 3, opts.tolerate5xx);
      if (/\/accounts\/login/.test(resp.url)) throw new IgApiError('login', resp.status, 'Redirected to login');
      if (resp.status >= 500) return { json: null, uncertain: true };
      const text = await readText(resp);
      const answer = readBloksAnswer(text);
      if (answer.error) {
        if (answer.error.login) throw new IgApiError('login', resp.status, answer.error.summary, answer.json);
        // Stale page tokens (e.g. 1357054): fetch fresh ones once.
        if (attempt === 0 && answer.error.code !== 'format') continue;
        const kind = answer.error.code === 'format' ? 'drift' : classifyFailure(resp.status, { message: answer.error.summary });
        throw new IgApiError(kind === 'fail' ? 'drift' : kind, resp.status, answer.error.summary, answer.json);
      }
      return { json: answer.json, uncertain: false };
    }
  }

  /** One page of Your activity (comments or likes). */
  async activityPage(kind: ActivityKind, next: Record<string, string> | null, query: ActivityQuery, ids: number[], signal?: AbortSignal): Promise<ActivityPage> {
    const app = APPS[kind];
    let res;
    if (next) res = await this.bloks(app.next, 'action', next, signal);
    else if (isDefaultQuery(query)) res = await this.bloks(app.screen, 'app', {}, signal);
    else {
      const [container, element] = ids.length >= 2 ? ids : app.defaults;
      res = await this.bloks(app.refresh, 'action', {
        content_container_id: container,
        content_element_id: element,
        content_spinner_id: element + 1,
        ...activityState(query),
      }, signal);
    }
    const json = res.json;
    const rowKey = kind === 'comments' ? 'comment_id' : 'media_code';
    const scan = scanBloks(json, [rowKey, app.next, 'post_id']);
    const items = kind === 'comments' ? parseCommentRows(scan.maps, this.now()) : parseLikeRows(scan.maps);
    const nextCall = scan.calls.find(c => c.appId === app.next);
    const foundIds = findIdsAfter(json, app.action);
    const fromNext = nextCall ? [Number(s(nextCall.params.container_id)), Number(s(nextCall.params.element_id))].filter(n => n > 0) : [];
    const rowsSeen = scan.maps.filter(m => m[rowKey] !== undefined).length;
    return {
      items,
      next: nextCall ? stringifyParams(nextCall.params) : null,
      ids: foundIds.length >= 2 ? foundIds.slice(0, 2) : fromNext.length === 2 ? fromNext : ids,
      unreadable: scan.unreadable + Math.max(0, rowsSeen - items.length - skippedRows(scan.maps, rowKey)),
    };
  }

  /** The Your activity bulk action: delete comments / unlike posts. */
  async activityAction(kind: ActivityKind, items: Item[], query: ActivityQuery, ids: number[], signal?: AbortSignal) {
    const app = APPS[kind];
    const [container, element] = ids.length >= 2 ? ids : app.defaults;
    const keys = items.map(it => (kind === 'comments' ? `${it.mediaId}:${it.key}` : it.key));
    return this.bloks(app.action, 'action', {
      content_container_id: container,
      content_element_id: element,
      content_spinner_id: element + 1,
      ...activityState(query),
      items_for_action: keys.join(','),
      number_of_items: keys.length,
    }, signal, { tolerate5xx: true });
  }

  // ---- account ---------------------------------------------------------------------------

  /**
   * Name of the logged-in account. One try per route and no waiting: the id in the cookies is
   * enough to work, and /users/{id}/info/ answers 429 for good to many accounts on the web.
   */
  async ownAccount(userId: string, signal?: AbortSignal): Promise<IgUser> {
    const once = { signal, maxRetries: 0, maxRateLimits: 0 };
    try {
      const res = await this.rest<any>('GET', '/api/v1/accounts/edit/web_form_data/', once);
      const form = res?.form_data;
      if (form?.username) return { pk: userId, username: form.username, full_name: form.first_name || undefined };
    } catch (err) {
      if (signal?.aborted || isFatal(err)) throw err;
    }
    const res = await this.rest<{ user?: IgUser }>('GET', `/api/v1/users/${userId}/info/`, once);
    if (!res.user?.username) throw new IgApiError('drift', 200, 'No account name in the answer');
    return { ...res.user, pk: userId };
  }

  async userByUsername(username: string, signal?: AbortSignal): Promise<IgUser & { follower_count?: number; following_count?: number }> {
    const res = await this.rest<any>('GET', '/api/v1/users/web_profile_info/', { query: { username }, signal, maxRetries: 1 });
    const u = res?.data?.user;
    if (!u?.id) throw new IgApiError('notfound', 404, `Unknown user ${username}`);
    return {
      pk: String(u.id),
      username: u.username,
      full_name: u.full_name,
      profile_pic_url: u.profile_pic_url,
      is_private: u.is_private,
      is_verified: u.is_verified,
      follower_count: u.edge_followed_by?.count,
      following_count: u.edge_follow?.count,
    };
  }

  // ---- lists -----------------------------------------------------------------------------

  following(userId: string, maxId?: string, signal?: AbortSignal) {
    return this.rest<{ users: IgUser[]; next_max_id?: string | number | null; big_list?: boolean }>(
      'GET', `/api/v1/friendships/${userId}/following/`, { query: { count: 50, max_id: maxId }, signal },
    );
  }

  followers(userId: string, maxId?: string, signal?: AbortSignal) {
    return this.rest<{ users: IgUser[]; next_max_id?: string | number | null; big_list?: boolean }>(
      'GET', `/api/v1/friendships/${userId}/followers/`, { query: { count: 50, max_id: maxId, search_surface: 'follow_list_page' }, signal },
    );
  }

  userFeed(userId: string, maxId?: string, signal?: AbortSignal) {
    return this.rest<{ items: IgMedia[]; next_max_id?: string | null; more_available?: boolean }>(
      'GET', `/api/v1/feed/user/${userId}/`, { query: { count: 12, max_id: maxId }, signal },
    );
  }

  async savedFeed(maxId?: string, signal?: AbortSignal) {
    const res = await this.rest<{ items: ({ media?: IgMedia } & IgMedia)[]; next_max_id?: string | null; more_available?: boolean }>(
      'GET', '/api/v1/feed/saved/posts/', { query: { max_id: maxId }, signal },
    );
    return { ...res, items: (res.items ?? []).map(it => it.media ?? it) };
  }

  // ---- actions -----------------------------------------------------------------------------

  /** Tries each route in turn while the previous one looks gone (404 / HTML instead of JSON). */
  private async firstWorking<T>(routes: (() => Promise<T>)[]): Promise<T> {
    let last: unknown;
    for (const route of routes) {
      try {
        return await route();
      } catch (err) {
        last = err;
        if (!(err instanceof IgApiError) || (err.kind !== 'drift' && !(err.kind === 'notfound' && err.status === 404 && err.body === undefined))) throw err;
      }
    }
    throw last;
  }

  deleteComment(mediaId: string, commentId: string, signal?: AbortSignal) {
    return this.rest('POST', `/api/v1/web/comments/${mediaId}/delete/${commentId}/`, { signal, maxRetries: 1 });
  }

  unlike(mediaId: string, signal?: AbortSignal) {
    return this.firstWorking([
      () => this.rest('POST', `/api/v1/web/likes/${mediaId}/unlike/`, { signal, maxRetries: 1 }),
      () => this.rest('POST', `/api/v1/media/${mediaId}/unlike/`, { signal, maxRetries: 1, form: { media_id: mediaId } }),
    ]);
  }

  unsave(mediaId: string, signal?: AbortSignal) {
    return this.firstWorking([
      () => this.rest('POST', `/api/v1/web/save/${mediaId}/unsave/`, { signal, maxRetries: 1 }),
      () => this.rest('POST', `/api/v1/media/${mediaId}/unsave/`, { signal, maxRetries: 1 }),
    ]);
  }

  unfollow(userId: string, signal?: AbortSignal) {
    // The /web/friendships/ route started answering an HTML shell in 2026: the private-API path works.
    return this.firstWorking([
      () => this.rest('POST', `/api/v1/friendships/destroy/${userId}/`, { signal, maxRetries: 1, form: { user_id: userId, container_module: 'profile' } }),
      () => this.rest('POST', `/api/v1/web/friendships/${userId}/unfollow/`, { signal, maxRetries: 1 }),
    ]);
  }

  removeFollower(userId: string, signal?: AbortSignal) {
    return this.firstWorking([
      () => this.rest('POST', `/api/v1/friendships/remove_follower/${userId}/`, { signal, maxRetries: 1, form: { user_id: userId } }),
      () => this.rest('POST', `/api/v1/web/friendships/${userId}/remove_follower/`, { signal, maxRetries: 1 }),
    ]);
  }

  async deletePost(mediaId: string, kind: Item['kind'], signal?: AbortSignal) {
    const type = kind === 'carousel' ? 'CAROUSEL' : kind === 'video' || kind === 'reel' ? 'VIDEO' : 'PHOTO';
    const res = await this.firstWorking([
      () => this.rest<any>('POST', `/api/v1/web/create/${mediaId}/delete/`, { signal, maxRetries: 1 }),
      () => this.rest<any>('POST', `/api/v1/media/${mediaId}/delete/`, { signal, maxRetries: 1, query: { media_type: type }, form: { media_id: mediaId } }),
    ]);
    if (res?.did_delete === false) throw new IgApiError('fail', 200, 'did_delete: false', res);
    return res;
  }

  archivePost(mediaId: string, signal?: AbortSignal) {
    return this.rest('POST', `/api/v1/media/${mediaId}/only_me/`, { signal, maxRetries: 1, form: { media_id: mediaId } });
  }
}

/** Rows deliberately left out (other people's comments, rows without a checkbox). */
function skippedRows(maps: Record<string, BloksValue>[], rowKey: string): number {
  return maps.filter(m => m[rowKey] !== undefined
    && (no(m.user_created_this_comment) || no(m.should_include_checkbox) || no(m.is_selectable))).length;
}

/** Normalises a REST user into an Item for the follow lists. */
export function userItem(u: IgUser, category: 'following' | 'followers', flags: Record<string, boolean> = {}): Item {
  return {
    key: String(u.pk),
    category,
    userId: String(u.pk),
    text: u.full_name ?? '',
    owner: u.username,
    timestamp: null,
    url: `https://www.instagram.com/${u.username}/`,
    thumb: u.profile_pic_url ?? null,
    kind: null,
    flags: { verified: !!u.is_verified, private: !!u.is_private, ...flags },
  };
}

/** Normalises a REST media into an Item (own posts, saved posts). */
export function mediaItem(m: IgMedia, category: 'posts' | 'saved'): Item {
  const pk = mediaPk(String(m.pk ?? m.id ?? ''));
  const kind = mediaKindOf(m);
  const first = m.image_versions2?.candidates ?? m.carousel_media?.[0]?.image_versions2?.candidates ?? [];
  const thumb = [...first].sort((a, b) => (a.width ?? 0) - (b.width ?? 0)).find(c => (c.width ?? 0) >= 150) ?? first[0];
  const owner = m.user ?? m.owner;
  return {
    key: pk,
    category,
    mediaId: pk,
    userId: owner?.pk ? String(owner.pk) : undefined,
    text: m.caption?.text ?? '',
    owner: owner?.username ?? '',
    timestamp: m.taken_at ? m.taken_at * 1000 : null,
    url: m.code ? `https://www.instagram.com/${kind === 'reel' ? 'reel' : 'p'}/${m.code}/` : null,
    thumb: thumb?.url ?? null,
    kind,
  };
}

export { asBloksMap };
