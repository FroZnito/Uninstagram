/**
 * A tiny in-memory Instagram for the playground: answers the REST routes and the
 * "Your activity" Bloks screens Uninstagram uses, with the compact Bloks
 * aliases Instagram ships since late 2026. Never talks to the network.
 */

import { createFakeDirect, seedThreads, type DirectOptions } from './fakeDirect';

export interface FakeOptions {
  latency: number;
  /** Answer 429 every N state-changing requests (0 = never). */
  rateLimitEvery: number;
  /** Bloks bulk actions: forget one item every N batches (it "comes back"). */
  flakyEvery: number;
  /** Answer "Action blocked" (feedback_required) from the Nth state-changing request on. */
  blockAfter?: number;
  /** Unlikes answer HTTP 500 every N batches even though they went through (0 = never). */
  uncertainEvery?: number;
  /** /users/{id}/info/ and web_profile_info: 429 for good (what many real accounts get on the web), or never answers. */
  profileRoutes?: 'ok' | 'throttled' | 'silent';
  /** /accounts/edit/web_form_data/: 429 for good, never answers, or "log in again". */
  accountForm?: 'ok' | 'throttled' | 'silent' | 'loggedOut';
  /** The home page never answers. */
  homePage?: 'ok' | 'silent';
  /** HTML pages carry the signed-in account (PolarisViewer), like the real site. */
  pageViewer?: boolean;
  /** Direct messages over GraphQL; 'down' = the operations are refused (page fallback). */
  direct?: DirectOptions | 'down';
}

const ORIGIN = typeof location !== 'undefined' ? location.origin : 'https://www.instagram.com';

interface Comment { id: string; postId: string; postCode: string; owner: string; text: string; time: number; mine: boolean }
interface Like { pk: string; ownerPk: string; owner: string; code: string; type: number; product: string; likedAt: number; postedAt: number }
interface User { pk: string; username: string; full_name: string; is_verified: boolean; is_private: boolean }
interface Media { pk: string; code: string; taken_at: number; media_type: number; product_type: string; caption: string; owner: User }

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const codeOf = (pk: string) => {
  let n = BigInt(pk);
  let out = '';
  while (n > 0n) {
    out = ALPHABET[Number(n % 64n)] + out;
    n /= 64n;
  }
  return out;
};

const PROFILE_ROUTES = /^\/api\/v1\/users\/(\d+\/info|web_profile_info)\/$/;
const ACCOUNT_FORM = '/api/v1/accounts/edit/web_form_data/';
const DAY = 86_400_000;
const WORDS = ['trop beau', 'incroyable 😍', 'mdr', 'grave', 'joli cliché', 'on y retourne quand ?', 'la vibe 🔥', 'ok', 'bravo !', 'félicitations 🎉', 'jpp 😂', 'magnifique'];
const NAMES = ['lea.photo', 'tom_travel', 'cuisine.maison', 'nasa', 'chat.mignon', 'ju.lie', 'max_sport', 'paris.vibes', 'design.daily', 'music.zone', 'sam.ski', 'ines_art'];

export function createFakeInstagram(opts: FakeOptions) {
  let seq = 3_600_000_000_000_000_000n;
  const nextPk = () => (seq += 7_919_237n).toString();
  const now = Date.now();
  const rnd = (n: number) => Math.floor(Math.random() * n);

  const me: User = { pk: '7000000001', username: 'moi.demo', full_name: 'Moi (démo)', is_verified: false, is_private: false };
  const users: User[] = NAMES.map((n, i) => ({ pk: String(8000000000 + i), username: n, full_name: n.replace(/[._]/g, ' '), is_verified: n === 'nasa', is_private: i % 4 === 0 }));

  const posts: Media[] = Array.from({ length: 60 }, (_, i) => {
    const owner = users[i % users.length];
    const pk = nextPk();
    return { pk, code: codeOf(pk), taken_at: Math.floor((now - (i * 9 + 2) * DAY) / 1000), media_type: [1, 2, 8][i % 3], product_type: i % 5 === 0 ? 'clips' : 'feed', caption: `Post ${i} de @${owner.username}`, owner };
  });

  const comments: Comment[] = [];
  for (let i = 0; i < 140; i++) {
    const post = posts[i % posts.length];
    const mine = i % 6 !== 5;
    comments.push({ id: (17_900_000_000_000_000n + BigInt(i * 1013)).toString(), postId: post.pk, postCode: post.code, owner: post.owner.username, text: WORDS[i % WORDS.length], time: now - (i * 3 + 1) * DAY, mine });
  }

  const likes: Like[] = posts.slice(0, 50).map((p, i) => ({
    pk: p.pk, ownerPk: p.owner.pk, owner: p.owner.username, code: p.code, type: p.media_type, product: p.product_type, likedAt: now - (i * 5 + 1) * DAY, postedAt: p.taken_at * 1000,
  }));

  const following = new Set(users.map(u => u.pk));
  const followers = new Set(users.filter((_, i) => i % 3 !== 0).map(u => u.pk));
  const saved = new Set(posts.slice(10, 34).map(p => p.pk));
  const own: Media[] = Array.from({ length: 18 }, (_, i) => {
    const pk = nextPk();
    return { pk, code: codeOf(pk), taken_at: Math.floor((now - (i * 40 + 5) * DAY) / 1000), media_type: [1, 8, 2][i % 3], product_type: i % 4 === 0 ? 'clips' : 'feed', caption: `Mon post n°${i + 1}`, owner: me };
  });
  const archived = new Set<string>();
  const deletedPosts = new Set<string>();

  const direct = createFakeDirect(me, opts.direct === 'down' ? { docs: { detail: [], list: [], unsend: [] } } : opts.direct);
  seedThreads(direct);

  const state = { direct, me, users, posts, comments, likes, following, followers, saved, own, archived, deletedPosts, deletedComments: new Set<string>(), log: [] as string[] };

  let writes = 0;
  let batches = 0;

  // ---- helpers -------------------------------------------------------------------------

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  const bloks = (body: unknown, status = 200) =>
    new Response(`for (;;);${JSON.stringify(body)}`, { status, headers: { 'content-type': 'application/x-javascript' } });

  const s = (v: string) => JSON.stringify(v);
  const b = (v: boolean) => `(dqp, ${v})`;
  const n = (v: number) => `(ety, ${v})`;
  /** A Bloks map with the late-2026 compact aliases. */
  const map = (entries: [string, string][]) =>
    `(f4i, (dkc, ${entries.map(([k]) => s(k)).join(', ')}), (dkc, ${entries.map(([, v]) => v).join(', ')}))`;

  const age = (ts: number) => {
    const d = Math.max(1, Math.round((now - ts) / DAY));
    return d >= 7 ? `${Math.floor(d / 7)}w` : `${d}d`;
  };

  const userJson = (u: User) => ({ pk: u.pk, pk_id: u.pk, username: u.username, full_name: u.full_name, is_private: u.is_private, is_verified: u.is_verified, profile_pic_url: '' });

  const mediaJson = (m: Media) => ({
    pk: m.pk, id: `${m.pk}_${m.owner.pk}`, code: m.code, taken_at: m.taken_at, media_type: m.media_type, product_type: m.product_type,
    caption: { text: m.caption }, user: userJson(m.owner), image_versions2: { candidates: [] },
  });

  /** Cursor = position (in the stable `all` array) of the last item returned, like an id-based max_id. */
  function page<T>(all: T[], keep: (t: T) => boolean, maxId: string | null, size: number) {
    const from = maxId ? Number(maxId) + 1 : 0;
    const items: T[] = [];
    let last = -1;
    let more = false;
    for (let i = from; i < all.length; i++) {
      if (!keep(all[i])) continue;
      if (items.length === size) {
        more = true;
        break;
      }
      items.push(all[i]);
      last = i;
    }
    return { items, next: more ? String(last) : null };
  }

  // ---- Your activity -------------------------------------------------------------------

  type Q = { oldest: boolean; start: number; end: number };
  const readQ = (p: any): Q => ({
    oldest: p.main_order_state_value === false || p.main_attribute_order_state_value === 'oldest_to_newest',
    start: Number(p.main_date_start_state_value ?? -1),
    end: Number(p.main_date_end_state_value ?? -1),
  });
  const inQ = (ts: number, q: Q) => (q.start < 0 || ts >= q.start * 1000) && (q.end < 0 || ts <= q.end * 1000);

  /** Like the real cursors, a page starts after the last row of the previous one (rows can disappear meanwhile). */
  const after = (ts: number, cursor: string, q: Q) => !cursor || (q.oldest ? ts > Number(cursor) : ts < Number(cursor));

  function commentsPage(q: Q, cursor: string) {
    const list = comments.filter(c => !state.deletedComments.has(c.id) && inQ(c.time, q) && after(c.time, cursor, q))
      .sort((a, z) => (q.oldest ? a.time - z.time : z.time - a.time));
    const rows = list.slice(0, 20);
    const rowMaps = rows.map(c => map([
      ['comment_id', s(c.id)], ['comment_text', s(c.text)], ['comment_time', s(age(c.time))],
      ['comment_author_username', s(c.mine ? me.username : 'quelquun')], ['post_author_username', s(c.owner)], ['post_media_code', s(c.postCode)],
      ['post_id', s(c.postId)], ['user_created_this_comment', b(c.mine)], ['should_include_checkbox', b(c.mine)], ['is_selectable', b(c.mine)],
      ['is_self_media', b(false)], ['comment_url', s(`https://www.instagram.com/p/${c.postCode}/c/${c.id}/`)],
    ]));
    const more = list.length > 20;
    const nextCall = more ? `(hgx, "com.instagram.privacy.activity_center.comments_next", ${map([
      ['page_size', n(20)], ['cursor', s(String(rows[rows.length - 1].time))], ['container_id', n(1038143070)], ['element_id', n(1038143071)],
      ['activity_center_params', s(JSON.stringify({ oldest: q.oldest, start: q.start, end: q.end }))],
    ])})` : '';
    const action = `(qbz, "com.instagram.privacy.activity_center.comments_delete", ${n(1038143070)}, ${n(1038143071)}, ${n(1038143072)})`;
    return bloks({ layout: { bloks_payload: { tree: `(zrk, ${[...rowMaps, nextCall, action].filter(Boolean).join(', ')})` } } });
  }

  function likesPage(q: Q, cursor: string) {
    const list = likes.filter(l => inQ(l.likedAt, q) && after(l.likedAt, cursor, q)).sort((a, z) => (q.oldest ? a.likedAt - z.likedAt : z.likedAt - a.likedAt));
    const rows = list.slice(0, 24);
    const rowMaps = rows.map(l => map([
      ['media_id', s(`${l.pk}_${l.ownerPk}`)], ['media_code', s(l.code)], ['media_type', n(l.type)], ['media_product_type', s(l.product)],
      ['media_image_url', s('')], ['should_include_checkbox', b(true)], ['is_selectable', b(true)],
      ['accessibility_label', s(`${l.product === 'clips' ? 'Reel' : 'Photo'}, by @${l.owner}, shared ${new Date(l.postedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`)],
    ]));
    const more = list.length > 24;
    const nextCall = more ? `(hgx, "com.instagram.privacy.activity_center.liked_next", ${map([
      ['page_size', n(24)], ['cursor', s(String(rows[rows.length - 1].likedAt))], ['container_id', n(338448940)], ['element_id', n(338448941)],
      ['activity_center_params', s(JSON.stringify({ oldest: q.oldest, start: q.start, end: q.end }))],
    ])})` : '';
    const action = `(qbz, "com.instagram.privacy.activity_center.liked_unlike", ${n(338448940)}, ${n(338448941)}, ${n(338448942)})`;
    return bloks({ layout: { bloks_payload: { tree: `(zrk, ${[...rowMaps, nextCall, action].filter(Boolean).join(', ')})` } } });
  }

  function bulk(kind: 'comments' | 'likes', keys: string[]) {
    batches++;
    writes++;
    if (opts.blockAfter && writes >= opts.blockAfter) return bloks({ error: 1390008, errorSummary: 'Action blocked: please wait a few minutes' });
    // Instagram sometimes "forgets" an item of a batch: it shows up again on the next listing.
    const forget = opts.flakyEvery > 0 && batches % opts.flakyEvery === 0 ? keys[keys.length - 1] : null;
    for (const key of keys) {
      if (key === forget) continue;
      if (kind === 'comments') state.deletedComments.add(key.split(':')[1]);
      else {
        const i = likes.findIndex(l => l.pk === key.split('_')[0]);
        if (i >= 0) likes.splice(i, 1);
      }
    }
    state.log.push(`${kind} bulk: ${keys.length}${forget ? ' (1 oublié)' : ''}`);
    const text = kind === 'comments' ? `Deleted ${keys.length} comments` : `You unliked ${keys.length} posts`;
    // Unlikes regularly answer 500 even though they went through.
    if (kind === 'likes' && opts.uncertainEvery && batches % opts.uncertainEvery === 0) return new Response('Internal error', { status: 500 });
    return bloks({ layout: { bloks_payload: { tree: `(tst, ${s(text)})` } } });
  }

  function handleBloks(url: URL, body: URLSearchParams) {
    if (!body.get('fb_dtsg') || !body.get('lsd') || !url.searchParams.get('__bkv')) return bloks({ error: 1357054, errorSummary: 'Missing tokens' });
    const app = url.searchParams.get('appid') ?? '';
    const params = JSON.parse(body.get('params') || '{}');
    const short = app.replace('com.instagram.privacy.activity_center.', '');
    const q = readQ(params);
    const nextQ = (p: any): Q => {
      try {
        const x = JSON.parse(p.activity_center_params);
        return { oldest: !!x.oldest, start: Number(x.start), end: Number(x.end) };
      } catch {
        return { oldest: false, start: -1, end: -1 };
      }
    };
    switch (short) {
      case 'comments_screen': return commentsPage({ oldest: false, start: -1, end: -1 }, '');
      case 'comments_refresh': return commentsPage(q, '');
      case 'comments_next': return commentsPage(nextQ(params), String(params.cursor));
      case 'comments_delete': return bulk('comments', String(params.items_for_action).split(','));
      case 'liked_media_screen': return likesPage({ oldest: false, start: -1, end: -1 }, '');
      case 'liked_refresh': return likesPage(q, '');
      case 'liked_next': return likesPage(nextQ(params), String(params.cursor));
      case 'liked_unlike': return bulk('likes', String(params.items_for_action).split(','));
      default: return bloks({ error: 1675030, errorSummary: `Unknown app ${app}` });
    }
  }

  // ---- REST ------------------------------------------------------------------------------

  function handleRest(method: string, url: URL, headers: Headers): Response {
    const path = url.pathname;
    if (method === 'POST') {
      if (!headers.get('x-csrftoken')) return json({ message: 'CSRF token missing or incorrect', status: 'fail' }, 403);
      writes++;
      if (opts.blockAfter && writes >= opts.blockAfter) {
        return json({ message: 'feedback_required', spam: true, feedback_title: 'Action Blocked', status: 'fail' }, 400);
      }
      if (opts.rateLimitEvery > 0 && writes % opts.rateLimitEvery === 0) {
        return new Response(JSON.stringify({ message: 'Please wait a few minutes before you try again.', status: 'fail' }), {
          status: 429, headers: { 'content-type': 'application/json', 'retry-after': '2' },
        });
      }
    }
    let m: RegExpExecArray | null;
    const throttled = () => new Response('<!DOCTYPE html><title>Page not available</title>', { status: 429, headers: { 'content-type': 'text/html' } });
    if (opts.profileRoutes === 'throttled' && PROFILE_ROUTES.test(path)) return throttled();
    if (path === ACCOUNT_FORM) {
      if (opts.accountForm === 'throttled') return throttled();
      if (opts.accountForm === 'loggedOut') return json({ message: 'login_required', status: 'fail' }, 401);
    }
    if ((m = /^\/api\/v1\/users\/(\d+)\/info\/$/.exec(path))) {
      return m[1] === me.pk ? json({ user: { ...userJson(me), follower_count: followers.size, following_count: following.size }, status: 'ok' }) : json({ message: 'not found', status: 'fail' }, 404);
    }
    if (path === ACCOUNT_FORM) return json({ form_data: { username: me.username }, status: 'ok' });
    if (path === '/api/v1/users/web_profile_info/') {
      const name = url.searchParams.get('username');
      const u = name === me.username ? me : users.find(x => x.username === name);
      if (!u) return json({ data: { user: null }, status: 'ok' }, 404);
      return json({ data: { user: { id: u.pk, username: u.username, full_name: u.full_name, is_private: u.is_private, is_verified: u.is_verified, profile_pic_url: '', edge_followed_by: { count: 100 }, edge_follow: { count: 50 } } }, status: 'ok' });
    }
    if ((m = /^\/api\/v1\/friendships\/(\d+)\/(following|followers)\/$/.exec(path))) {
      const set = m[2] === 'following' ? following : followers;
      const p = page(users, u => set.has(u.pk), url.searchParams.get('max_id'), 5);
      return json({ users: p.items.map(userJson), next_max_id: p.next, big_list: !!p.next, status: 'ok' });
    }
    if ((m = /^\/api\/v1\/friendships\/destroy\/(\d+)\/$/.exec(path))) {
      following.delete(m[1]);
      state.log.push(`unfollow ${m[1]}`);
      return json({ friendship_status: { following: false }, status: 'ok' });
    }
    if ((m = /^\/api\/v1\/friendships\/remove_follower\/(\d+)\/$/.exec(path))) {
      followers.delete(m[1]);
      state.log.push(`remove follower ${m[1]}`);
      return json({ status: 'ok' });
    }
    if ((m = /^\/api\/v1\/feed\/user\/(\d+)\/$/.exec(path))) {
      const p = page(own, x => !archived.has(x.pk) && !deletedPosts.has(x.pk), url.searchParams.get('max_id'), 6);
      return json({ items: p.items.map(mediaJson), next_max_id: p.next, more_available: !!p.next, status: 'ok' });
    }
    if (path === '/api/v1/feed/saved/posts/') {
      const p = page(posts, x => saved.has(x.pk), url.searchParams.get('max_id'), 8);
      return json({ items: p.items.map(x => ({ media: mediaJson(x) })), next_max_id: p.next, more_available: !!p.next, status: 'ok' });
    }
    if ((m = /^\/api\/v1\/web\/save\/(\d+)\/unsave\/$/.exec(path))) {
      saved.delete(m[1]);
      return json({ status: 'ok' });
    }
    if ((m = /^\/api\/v1\/web\/likes\/(\d+)\/unlike\/$/.exec(path))) {
      const i = likes.findIndex(l => l.pk === m![1]);
      if (i >= 0) likes.splice(i, 1);
      return json({ status: 'ok' });
    }
    if ((m = /^\/api\/v1\/web\/comments\/(\d+)\/delete\/(\d+)\/$/.exec(path))) {
      state.deletedComments.add(m[2]);
      return json({ status: 'ok' });
    }
    if ((m = /^\/api\/v1\/media\/(\d+)\/only_me\/$/.exec(path))) {
      archived.add(m[1]);
      state.log.push(`archive ${m[1]}`);
      return json({ status: 'ok' });
    }
    if ((m = /^\/api\/v1\/web\/create\/(\d+)\/delete\/$/.exec(path))) {
      deletedPosts.add(m[1]);
      state.log.push(`delete post ${m[1]}`);
      return json({ did_delete: true, status: 'ok' });
    }
    // Unknown routes answer the HTML shell, like the real site.
    return new Response('<!DOCTYPE html><html><body>Instagram</body></html>', { status: 200, headers: { 'content-type': 'text/html' } });
  }

  const ACTIVITY_HTML = `<!DOCTYPE html><html><head><script>
    require("x", [["DTSGInitialData",[],{"token":"NAfake-dtsg-token:17:1765400000"}],["LSD",[],{"token":"fakeLsd123"}],
    ["WebBloksVersioningID",[],{"versioningID":"${'ab12'.repeat(16)}"}]]);</script></head><body></body></html>`;

  const homeHtml = () => `<!DOCTYPE html><html><head></head><body>${opts.pageViewer ? viewerScript(me) : ''}</body></html>`;

  async function fetchImpl(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, ORIGIN);
    const method = (init.method ?? 'GET').toUpperCase();
    const headers = new Headers(init.headers);
    await new Promise(r => setTimeout(r, opts.latency * (0.6 + Math.random() * 0.8)));
    if (init.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if ((opts.profileRoutes === 'silent' && PROFILE_ROUTES.test(url.pathname)) || (opts.accountForm === 'silent' && url.pathname === ACCOUNT_FORM)
      || (opts.homePage === 'silent' && url.pathname === '/')) {
      return new Promise((_, reject) => init.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))));
    }
    if (url.pathname.startsWith('/your_activity/')) return new Response(ACTIVITY_HTML, { headers: { 'content-type': 'text/html' } });
    if (url.pathname === '/') return new Response(homeHtml(), { headers: { 'content-type': 'text/html' } });
    if (url.pathname === '/api/graphql') return direct.handle(new URLSearchParams(String(init.body ?? '')));
    if (url.pathname === '/async/wbloks/fetch/') return handleBloks(url, new URLSearchParams(String(init.body ?? '')));
    return handleRest(method, url, headers);
  }

  return { state, fetch: fetchImpl, rnd };
}

/** The inline JSON block of every signed-in page that names the account (keys move around: never rely on their order). */
export function viewerScript(me: { pk: string; username: string; full_name: string }, picture = 'https://scontent-cdg4-1.cdninstagram.com/v/t51/me_hd.jpg?x=1') {
  const data = {
    biography: 'J’aime les {accolades} et les "guillemets"', id: me.pk, profile_pic_url: picture.replace('_hd', ''), profile_pic_url_hd: picture,
    username: me.username, full_name: me.full_name,
  };
  const block = { require: [['ScheduledServerJS', 'handle', null, [{ __bbox: { define: [
    ['SiteData', [], { hsi: '1' }, 317],
    ['PolarisViewer', [], { ca_ab1709_autoplay_rollout_enabled: false, data, id: me.pk }, 7365],
  ] } }]]] };
  return `<script type="application/json" data-content-len="1" data-sjs>${JSON.stringify(block).replace(/\//g, '\\/')}</script>`;
}

export type FakeInstagram = ReturnType<typeof createFakeInstagram>;
