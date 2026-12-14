/**
 * Direct messages through the operations the web messenger itself uses: open a
 * conversation, read older messages, unsend one. Unlike the screen, they give
 * the exact author, date and id of every message, and say whether an unsend
 * really happened.
 *
 * One rule above all: a message is only ever unsent when Instagram's answer
 * proved it is yours. In doubt, it is left alone.
 */

import { endsJob, IgApiError, isFatal, type GraphOperation, type InstagramApi } from './api';
import { startLimit, type Driver, type Job, type Outcome, type Pacing } from './engine';
import { computeRange, type ItemFilter } from './filters';
import type { IgUser, Item, MediaKind } from './types';
import { isAbortError, sleep as defaultSleep, throwIfAborted, type Sleeper } from './util';

// ---- operations ---------------------------------------------------------------------------

const flag = (name: string) => `__relay_internal__pv__${name}relayprovider`;
const PAGE_COUNT = { [flag('IGDInitialMessagePageCount')]: 20 };
const REPLY_GROUPING = { [flag('IGDStoryReplyGroupingEnabled')]: false };
const THEMES = { [flag('IGDEnableOffMsysChatThemesQE')]: false };
const DETAIL_FLAGS = {
  ...PAGE_COUNT, ...REPLY_GROUPING, ...THEMES,
  [flag('IGDHideSeenWhenReadReceiptsOffGK')]: false,
  [flag('IGDSafetyNoticesWebEnabled')]: false,
};

/** Ids known in December 2026, newest first. The page's own ids are used when it has them. */
export const DM_OPERATIONS = {
  detail: {
    name: 'IGDThreadDetailQuery',
    root: 'get_slide_thread_nullable',
    documents: [
      { docId: '29251507271144508', flags: DETAIL_FLAGS },
      { docId: '29293392310330710', flags: DETAIL_FLAGS },
      { docId: '37117700834487428', flags: { ...PAGE_COUNT, ...THEMES, [flag('PolarisAIGMAccountLabelEnabled')]: false } },
    ],
  },
  list: {
    name: 'IGDMessageListOffMsysQuery',
    root: 'fetch__SlideThread',
    documents: [
      { docId: '40498074069838002', flags: { ...PAGE_COUNT, ...REPLY_GROUPING } },
      { docId: '40483612347953686', flags: { ...PAGE_COUNT, ...REPLY_GROUPING } },
      { docId: '27502152406082940', flags: PAGE_COUNT },
    ],
  },
  unsend: {
    name: 'IGDMessageUnsendDialogOffMsysMutation',
    root: 'direct_unsend_message',
    mutation: true,
    documents: [{ docId: '26948700068153789', flags: {} }],
  },
} satisfies Record<string, GraphOperation>;

// ---- reading answers -----------------------------------------------------------------------

export interface DmThread {
  /** Number in the address: /direct/t/<key>/. */
  key: string;
  /** Short id, for reading. */
  fbid: string;
  /** Long id, for unsending. Null = unsending is impossible (never guessed). */
  longId: string | null;
  /** The logged-in account as this conversation knows it. */
  viewerId: string;
  viewerFbid: string | null;
  viewer: Partial<IgUser>;
  title: string;
  /** Username of the other person, '' in a group. */
  partner: string;
  isGroup: boolean;
  /** False when Instagram says this conversation has no "Unsend"; null = unknown. */
  canUnsend: boolean | null;
}

interface RawPage {
  nodes: any[];
  /** Cursor of the next (older) page, null at the end. */
  next: string | null;
  /** The answer announced more messages without saying how to get them. */
  broken: boolean;
  /** Messages announced but not given (a fault on Instagram's side for that one message). */
  lost: number;
}

/** Ids are compared as text: they are too long for a number. */
const id = (v: unknown): string | null => {
  const text = typeof v === 'string' ? v.trim() : typeof v === 'number' && Number.isSafeInteger(v) ? String(v) : '';
  return text && text !== '0' ? text : null;
};
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

const UNSEND_CAPABILITY = 16n;

function unsendAllowed(raw: any): boolean | null {
  if (/TEEN_INTERACTION/.test(String(raw?.reachability_status ?? ''))) return false;
  const bits = raw?.ig_thread_capabilities?.capabilities_0;
  if (bits === undefined || bits === null || bits === '') return null;
  try {
    return (BigInt(bits) & UNSEND_CAPABILITY) !== 0n;
  } catch {
    return null;
  }
}

/** Checks that the answer is the conversation asked for, seen by the expected account. */
export function parseThread(raw: any, key: string, meId: string): DmThread {
  const drift = (why: string) => new IgApiError('drift', 200, `Conversation: ${why}`);
  if (!raw || typeof raw !== 'object') throw drift('empty answer');
  const viewerId = id(raw.viewer?.id) ?? id(raw.viewer_id);
  if (viewerId !== meId) throw drift('seen by another account');
  const fbid = id(raw.thread_fbid);
  if (!fbid || !/^\d+$/.test(fbid)) throw drift('no id');
  if (id(raw.thread_key) !== key && fbid !== key) throw drift('not the one asked for');
  const viewerFbid = id(raw.viewer?.interop_messaging_user_fbid);
  const users: any[] = Array.isArray(raw.users) ? raw.users.filter(Boolean) : [];
  const others = users.filter(u => id(u.id) !== meId);
  if (viewerFbid && others.some(u => id(u.interop_messaging_user_fbid) === viewerFbid)) throw drift('ambiguous members');
  const longId = id(raw.thread_id);
  const names = others.map(u => text(u.username) || text(u.full_name)).filter(Boolean);
  const isGroup = raw.is_group === true || others.length > 1;
  return {
    key,
    fbid,
    longId: longId && /^\d{30,}$/.test(longId) && longId !== key && longId !== fbid ? longId : null,
    viewerId: meId,
    viewerFbid,
    viewer: {
      username: text(raw.viewer?.username) || undefined,
      full_name: text(raw.viewer?.full_name) || undefined,
      profile_pic_url: text(raw.viewer?.profile_pic_url) || undefined,
    },
    title: (isGroup && text(raw.thread_title)) || names.slice(0, 4).join(', ') || text(raw.thread_title),
    partner: isGroup ? '' : text(others[0]?.username),
    isGroup,
    canUnsend: unsendAllowed(raw),
  };
}

function parseConnection(raw: any): RawPage {
  if (!raw || !Array.isArray(raw.edges)) throw new IgApiError('fail', 200, 'Messages missing from the answer');
  const info = raw.page_info ?? {};
  const more = info.has_next_page !== false;
  const next = more ? text(info.end_cursor) || null : null;
  const nodes = raw.edges.map((e: any) => e?.node).filter(Boolean);
  return { nodes, next, broken: more && !next, lost: raw.edges.length - nodes.length };
}

export type Authorship = 'mine' | 'other' | 'unclear';

/**
 * Who wrote a message. Two independent ids are available, the messaging id and the account
 * id: one is enough, but they must never disagree.
 */
export function authorship(node: any, thread: DmThread): Authorship {
  const fbid = id(node?.sender_fbid);
  const igid = id(node?.sender?.igid);
  const byFbid = fbid && thread.viewerFbid ? fbid === thread.viewerFbid : null;
  const byIgid = igid ? igid === thread.viewerId : null;
  if (byFbid === null && byIgid === null) return 'unclear';
  if (byFbid !== null && byIgid !== null && byFbid !== byIgid) return 'unclear';
  return (byFbid ?? byIgid) ? 'mine' : 'other';
}

/** "Alex named the group", call logs, reactions… they carry a sender but are not messages. */
export const isNotice = (node: any) =>
  node?.content?.__typename === 'SlideMessageAdminText' || /_XMAT$/.test(String(node?.content_type ?? ''));

/** View-once and disappearing messages: the web page hides them, and unsending them is untested. */
const isFleeting = (node: any) =>
  !!(id(node.expiration_timestamp_ms) || id(node.view_expiration_timestamp_ms)) || /Raven/.test(String(node.content?.__typename ?? ''));

export function kindOf(node: any): MediaKind {
  const type = `${node.content?.__typename ?? ''} ${node.content_type ?? ''}`;
  const target = text(node.content?.xma?.target_url);
  if (/SlideMessageText\b/.test(type)) return /^https?:\/\/\S+$/.test(text(node.text_body)) ? 'link' : 'text';
  if (/Audio/i.test(type)) return 'voice';
  if (/Video(s)?Content|\bVIDEOS?\b/.test(type)) return 'video';
  if (/ImageContent|\bIMAGES?\b/.test(type)) return 'photo';
  if (/MultiMedia/i.test(type)) return 'carousel';
  if (/\/reel\//.test(target)) return 'reel';
  if (/Sticker|AnimatedMedia/i.test(type)) return 'media';
  return target ? 'link' : 'other';
}

/** What the preview shows: the message itself, or a short description of what was shared. */
function bodyOf(node: any): string {
  const own = text(node.text_body) || text(node.content?.text_body) || text(node.content?.xma_text_body);
  const xma = node.content?.xma;
  if (!xma) return own.slice(0, 1000);
  const from = text(xma.header_title_text);
  const shared = [from, text(xma.title_text), text(xma.caption_body_text)].filter((x, i, all) => x && all.indexOf(x) === i).join(' — ');
  return [own, shared || text(xma.target_url)].filter(Boolean).join('\n').slice(0, 1000);
}

function thumbOf(node: any): string | null {
  const c = node.content ?? {};
  const url = text(c.xma?.preview_image?.url) || text(c.xma?.xmaPreviewImage?.url) || text(c.attachments?.[0]?.preview_cdn_url) || text(c.videos?.[0]?.preview_cdn_url);
  return /^https:\/\//.test(url) ? url : null;
}

export interface DmCounts {
  /** Messages read, everyone's included. */
  read: number;
  /** Yours, that can be unsent. */
  mine: number;
  /** Yours, but view-once, disappearing or empty: left alone. */
  hidden: number;
  /** Could not be attributed with certainty: left alone. */
  unclear: number;
}

/** Turns a page of messages into the items you can unsend. */
export function readMessages(nodes: any[], thread: DmThread): { items: Item[]; counts: DmCounts; oldest: number | null } {
  const counts: DmCounts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
  const items: Item[] = [];
  let oldest: number | null = null;
  for (const node of nodes) {
    const time = Number(node.timestamp_ms);
    const dated = Number.isFinite(time) && time > 0;
    if (dated) oldest = oldest === null ? time : Math.min(oldest, time);
    const home = id(node.thread_fbid);
    if (home && home !== thread.fbid) continue;
    if (isNotice(node) || node.tombstone_reason) continue;
    counts.read++;
    const who = authorship(node, thread);
    if (who === 'other') continue;
    const key = id(node.message_id) ?? (text(node.id).startsWith('mid.') ? text(node.id) : null);
    if (who === 'unclear' || !key || !node.content) {
      counts.unclear++;
      continue;
    }
    const kind = kindOf(node);
    const body = bodyOf(node);
    if (isFleeting(node) || (kind === 'text' && !body)) {
      counts.hidden++;
      continue;
    }
    counts.mine++;
    items.push({
      key,
      category: 'dms',
      threadId: thread.key,
      text: body,
      owner: thread.partner,
      timestamp: dated ? time : null,
      url: `https://www.instagram.com/direct/t/${thread.key}/`,
      thumb: thumbOf(node),
      kind,
    });
  }
  return { items, counts, oldest };
}

// ---- driver -----------------------------------------------------------------------------------

export interface DmListing extends DmCounts {
  /** Instagram's answers gave the whole conversation (or the whole period asked for). */
  complete: boolean;
  /** 'page' = read in the open page, which takes longer. */
  source: 'api' | 'page';
}

/** What you send once the cleanup has begun is not part of it. */
export const sentBefore = (items: Item[], limit: number | null) =>
  items.filter(it => limit === null || it.timestamp === null || it.timestamp <= limit);

/** What the page driver (platform/dmPage.ts) needs from here. */
export interface PageHooks {
  log: DmContext['log'];
  gate?: () => Promise<void>;
  onListing?: (listing: DmListing) => void;
  /** Start of the period: older messages are of no interest. */
  since?: () => number | null;
  /** How far ahead of this computer Instagram's clock is. */
  clockGap?: () => number;
}

/** Items read in the open page (fallback) start with this, and can only be unsent there. */
export const PAGE_KEY = 'dm-';

export interface DmContext {
  api: InstagramApi;
  meId: () => string | null;
  filter: () => ItemFilter;
  log: (level: 'debug' | 'info' | 'warn' | 'error', key: string, params?: Record<string, string | number>) => void;
  /** Conversation opened: its name, and the account as Instagram describes it. */
  onThread?: (job: Job, thread: DmThread) => void;
  onListing?: (job: Job, listing: DmListing) => void;
  /** Reading and clicking the open page, when the operations don't answer. Null = the conversation is not on screen. */
  pageDriver?: (job: Job, hooks: PageHooks) => Driver | null;
  /** The run now goes through the open page. */
  onScreen?: (job: Job) => void;
  /** Account the open page was loaded for; null = unknown. */
  pageAccount?: () => string | null;
  /** Waits while the run is paused, throws when it must not go on. */
  gate?: () => Promise<void>;
  sleep?: Sleeper;
  now?: () => number;
}

/**
 * Time between two unsends, from the general "action delay" setting:
 * careful 4 s, balanced 1.5 s, fast 1 s. Never under 0.8 s: a steady 0.5 s is
 * known to get unsending blocked for 12 to 24 hours.
 */
export const DM_PACING: Pacing = {
  interval: delay => Math.max(800, delay <= 3500 ? delay / 3 + 333 : delay - 2000),
  jitter: 0.25,
  floor: 800,
  breaks: [{ every: 250, ms: 180_000 }, { every: 50, ms: 30_000 }],
};

/** After a "rate limit" on an unsend: one long wait, then one try. */
const LIMIT_PAUSE = 15 * 60_000;
/** A second limit within this many unsends means Instagram is serious: stop. */
const LIMIT_WINDOW = 50;
const MANY = 600;
/** Looking for one message: pause between two pages, and how far to go. */
const SEARCH_PAUSE = 600;
const SEARCH_PAGES = 25;
/** Content unavailable / account notice. */
const CODE_UNAVAILABLE = 1357031;

/** Messages proven to be yours in this tab: id → where to find them again. Nothing else can be unsent. */
interface Proof {
  after: string;
  time: number | null;
}
const proofs = new Map<string, Map<string, Proof>>();

export function createDmDriver(ctx: DmContext): Driver {
  const sleep = ctx.sleep ?? defaultSleep;
  const now = ctx.now ?? Date.now;
  let thread: DmThread | null = null;
  /** First page, delivered with the conversation itself. */
  let head: RawPage | null = null;
  let page: Driver | null = null;
  let counts: DmCounts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
  let cursors = new Set<string>();
  /** Some messages of the current listing were announced but not given. */
  let incomplete = false;
  let oldestDone: number | null = null;
  /** Newest message unsent, and the page it was on. */
  let newestDone: Proof | null = null;
  let openFailures = 0;
  let unsent = 0;
  let refusals = 0;
  let lastCode: number | undefined;
  let limits = 0;
  let sinceLimit = 0;

  const proven = (t: DmThread) => {
    const space = `${t.viewerId}:${t.key}`;
    let map = proofs.get(space);
    if (!map) proofs.set(space, (map = new Map()));
    return map;
  };

  const keyOf = (job: Job) => {
    if (!job.target.threadId) throw new IgApiError('refused', 0, 'No conversation selected');
    return job.target.threadId;
  };

  /**
   * The account everything is about, checked before each request. In a one-to-one chat the
   * address is valid for any account that knows the other person: if you switched account in
   * another tab, the same address opens a conversation you are not looking at.
   */
  function account(): string {
    const me = ctx.meId();
    if (!me) throw new IgApiError('login', 401, 'No logged-in account');
    const expected = [ctx.pageAccount?.(), thread?.viewerId];
    if (expected.some(x => x && x !== me)) throw new IgApiError('account', 401, 'Another account is logged in: reload the page');
    return me;
  }

  async function open(job: Job, signal: AbortSignal, waits = signal): Promise<DmThread> {
    const me = account();
    const key = keyOf(job);
    const answer = await ctx.api.graphql<any>(DM_OPERATIONS.detail, { min_uq_seq_id: null, thread_fbid: key }, signal, waits);
    const raw = answer?.as_ig_direct_thread ?? null;
    const opened = parseThread(raw, key, me);
    const firstTime = !thread;
    thread = opened;
    head = parseConnection(raw.slide_messages);
    if (firstTime) {
      ctx.onThread?.(job, opened);
      if (opened.canUnsend === false) ctx.log('warn', 'log.dmNoUnsend');
    }
    return opened;
  }

  /** Opens the conversation once; an outage must not be replayed for every message of a selection. */
  async function ensureOpen(job: Job, signal: AbortSignal): Promise<DmThread> {
    if (thread) return thread;
    try {
      const opened = await open(job, signal);
      openFailures = 0;
      return opened;
    } catch (err) {
      if (err instanceof IgApiError && !endsJob(err) && ++openFailures >= 3) {
        throw new IgApiError('refused', err.status, `The conversation can't be opened: ${err.message}`, undefined, err.code);
      }
      throw err;
    }
  }

  async function readPage(t: DmThread, after: string, signal: AbortSignal, waits = signal): Promise<RawPage> {
    const answer = await ctx.api.graphql<any>(DM_OPERATIONS.list, {
      after, before: null, first: 20, last: null, newer_than_message_id: null, older_than_message_id: null, id: t.fbid,
    }, signal, waits);
    return parseConnection(answer?.as_ig_direct_thread?.slide_messages);
  }

  /** Final check of a few old messages: start where the newest of them was, not at the top of a long conversation. */
  async function nearNewestDone(t: DmThread, after: string, signal: AbortSignal): Promise<RawPage | null> {
    try {
      const found = await readPage(t, after, signal);
      // Empty: the bookmark died with the messages around it.
      return found.nodes.length ? found : null;
    } catch (err) {
      if (isAbortError(err) || isFatal(err)) throw err;
      return null;
    }
  }

  /** Is this message still in the conversation? Null = could not find out. */
  async function stillThere(job: Job, key: string, signal: AbortSignal): Promise<boolean | null> {
    const t = thread!;
    const proof = proven(t).get(key)!;
    let after = proof.after;
    let restarted = !after;
    let lost = false;
    const seen = new Set<string>();
    try {
      for (let pages = 0; pages < SEARCH_PAGES; pages++) {
        if (pages) await sleep(SEARCH_PAUSE, signal);
        // "Stop" doesn't cut the first look: what was just removed would be missing from the count.
        // It does cut the long pauses that Instagram may ask for before answering.
        const look = pages ? signal : new AbortController().signal;
        await ctx.gate?.().catch(err => {
          if (pages || !isAbortError(err)) throw err;
        });
        account();
        let current: RawPage;
        if (after) current = await readPage(t, after, look, signal);
        else {
          await open(job, look, signal);
          current = head!;
        }
        if (current.nodes.some(n => (id(n.message_id) ?? text(n.id)) === key && !n.tombstone_reason)) return true;
        if (current.lost) lost = true; // it may be the one that was not given
        if (!current.nodes.length && !restarted) {
          // An empty page may only mean that the bookmark died with the messages around it: start from the top.
          restarted = true;
          after = '';
          continue;
        }
        restarted = true;
        const { oldest } = readMessages(current.nodes, t);
        if (proof.time !== null && oldest !== null && oldest < proof.time) return lost ? null : false;
        if (!current.next) return current.broken || lost ? null : false;
        if (seen.has(current.next)) return null;
        seen.add(current.next);
        after = current.next;
      }
      return null;
    } catch (err) {
      if (isAbortError(err) || isFatal(err)) throw err;
      return null;
    }
  }

  async function unsendOne(job: Job, it: Item, signal: AbortSignal): Promise<Outcome> {
    const t = thread!;
    let code: number | undefined;
    let reason = '';
    for (let attempt = 1; attempt <= 2; attempt++) {
      throwIfAborted(signal);
      // A lot may have happened during a long wait: the user paused, or switched account.
      await ctx.gate?.();
      // Never two in a row, even after a wait that made this one late.
      const early = DM_PACING.floor - (now() - (driver.actedAt ?? -Infinity));
      if (early > 0) await sleep(early, signal);
      account();
      driver.actedAt = now();
      reason = 'no confirmation';
      code = undefined;
      try {
        // No abort signal: once sent, wait for the answer, or a stopped run would lose count of it.
        const ok = await ctx.api.graphql<boolean>(DM_OPERATIONS.unsend, { message_id: it.key, send_data: { thread_id: t.longId } });
        if (ok === true) return 'done';
      } catch (err) {
        if (!(err instanceof IgApiError)) throw err;
        if (err.kind === 'rate') {
          if (limits > 0 && sinceLimit < LIMIT_WINDOW) {
            throw new IgApiError('blocked', err.status, `${err.message}, again after a pause`, undefined, err.code);
          }
          limits++;
          sinceLimit = 0;
          await ctx.api.limitPause(err.retryAfterMs ?? LIMIT_PAUSE, 'unsend', signal);
          attempt = 0; // the limit says nothing about this message: one fresh start
          continue;
        }
        if (isFatal(err) || err.kind === 'drift') throw err;
        code = err.code;
        reason = err.message;
      }
      // The answer proves nothing: look at the conversation itself before trying again.
      const there = await stillThere(job, it.key, signal);
      if (there === false) return 'done';
      if (there === null) break;
      if (attempt === 1) await sleep(2000, signal);
    }
    lastCode = code;
    ctx.log('warn', 'log.dmRefused', { reason: code ? `${reason} (${code})` : reason });
    return 'failed';
  }

  function track(outcome: Outcome, it: Item) {
    if (outcome !== 'done') {
      refusals++;
      return;
    }
    unsent++;
    sinceLimit++;
    refusals = 0;
    if (it.timestamp !== null) {
      oldestDone = oldestDone === null ? it.timestamp : Math.min(oldestDone, it.timestamp);
      if (!newestDone || it.timestamp > newestDone.time!) newestDone = proven(thread!).get(it.key) ?? null;
    }
    if (unsent === MANY) ctx.log('warn', 'log.dmMany', { n: MANY });
  }

  /** Messages refused one after the other: say so and stop, rather than knocking a thousand times. */
  function checkRefusals() {
    const limit = unsent === 0 || lastCode === CODE_UNAVAILABLE ? 3 : 5;
    if (refusals < limit) return;
    ctx.log('error', 'log.dmStopped', { n: refusals });
    throw new IgApiError('refused', 0, `${refusals} refusals in a row`);
  }

  const driver: Driver = {
    batchSize: 1,
    pace: 1,
    serverDates: false,
    pacing: DM_PACING,
    listPace: 0.3,
    collectFirst: 'clean',
    rescan: true,

    async prepare(job, signal) {
      if (page) return;
      try {
        await open(job, signal);
      } catch (err) {
        if (!(err instanceof IgApiError) || (err.kind !== 'drift' && err.kind !== 'fail')) throw err;
        page = openPage(job);
        if (!page) throw err;
        ctx.log('warn', 'log.dmPageMode', { reason: err.message });
        usePage(job, page);
      }
    },

    async list(job, cursor, signal) {
      account();
      if (page) return page.list(job, cursor, signal);
      const verifying = (job.pass ?? 1) > 1;
      let from = cursor;
      let raw: RawPage;
      if (cursor === '') {
        counts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
        cursors = new Set();
        incomplete = false;
        // The first pass reuses the page that came with the conversation.
        if (!head || !thread || verifying) await open(job, signal);
        raw = head!;
        head = null;
        const shortcut = verifying && newestDone?.after ? await nearNewestDone(thread!, newestDone.after, signal) : null;
        if (shortcut) {
          raw = shortcut;
          from = newestDone!.after;
        }
      } else raw = await readPage(await ensureOpen(job, signal), cursor, signal);
      const t = thread!;
      const { items, counts: found, oldest } = readMessages(raw.nodes, t);
      const known = proven(t);
      for (const it of items) known.set(it.key, { after: from, time: it.timestamp });
      for (const k of ['read', 'mine', 'hidden', 'unclear'] as const) counts[k] += found[k];
      counts.read += raw.lost;
      counts.unclear += raw.lost;
      if (raw.lost) incomplete = true;

      const looped = raw.next !== null && cursors.has(raw.next);
      if (raw.next) cursors.add(raw.next);
      const broken = raw.broken || looped;
      let next = looped ? null : raw.next;
      // Newest first: past the start of the period, or past the last message cleaned, there is nothing left to see.
      const { after } = computeRange(ctx.filter());
      if (next && oldest !== null && after !== null && oldest <= after) next = null;
      if (next && oldest !== null && verifying && oldestDone !== null && oldest < oldestDone) next = null;
      if (!verifying) {
        ctx.onListing?.(job, { ...counts, complete: !next && !broken && !incomplete, source: 'api' });
        if (!next && (broken || incomplete)) ctx.log('warn', 'log.dmIncomplete', { n: counts.read });
        if (!next) ctx.log('info', 'log.dmRead', { read: counts.read, mine: counts.mine, hidden: counts.hidden, unclear: counts.unclear });
      }
      return { items: verifying ? items : sentBefore(items, startLimit(job, ctx.api.clockGap)), cursor: next };
    },

    async act(job, items, signal) {
      account();
      if (!page && items.some(it => it.key.startsWith(PAGE_KEY))) {
        page = openPage(job);
        if (!page) throw new IgApiError('refused', 0, 'The conversation is no longer open');
        usePage(job, page);
      }
      if (page) return page.act(job, items, signal);
      const t = await ensureOpen(job, signal);
      if (!t.longId) throw new IgApiError('drift', 200, 'Conversation: no long id, unsending is impossible');
      const out: Outcome[] = [];
      for (const it of items) {
        const mine = it.threadId === t.key && proven(t).has(it.key);
        if (!mine) {
          ctx.log('warn', 'log.dmNotProven');
          out.push('failed');
          continue;
        }
        checkRefusals();
        const outcome = await unsendOne(job, it, signal);
        track(outcome, it);
        out.push(outcome);
      }
      return out;
    },

    returned: () => page?.returned?.() ?? [],
    finish: async signal => void (await page?.finish?.(signal)),
  };

  const openPage = (job: Job) => ctx.pageDriver?.(job, {
    log: ctx.log,
    gate: ctx.gate,
    onListing: listing => ctx.onListing?.(job, listing),
    since: () => computeRange(ctx.filter()).after,
    clockGap: () => ctx.api.clockGap,
  }) ?? null;

  /** From here on, everything goes through the open page, at its own pace. */
  function usePage(job: Job, p: Driver) {
    ctx.onScreen?.(job);
    driver.listPace = p.listPace;
    driver.pacing = p.pacing;
    driver.pace = p.pace;
    driver.collectFirst = p.collectFirst;
    driver.rescan = p.rescan;
  }

  return driver;
}
