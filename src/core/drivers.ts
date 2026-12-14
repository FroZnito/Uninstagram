/**
 * One driver per category: how to list it and how to clean it.
 * Direct messages have their own file (core/dms).
 */

import {
  endsJob, IgApiError, InstagramApi, mediaItem, userItem, type ActivityKind, type ActivityQuery,
} from './api';
import { startLimit, type Driver, type DriverProvider, type Job, type Outcome } from './engine';
import { activityWindow, type ItemFilter } from './filters';
import type { Item } from './types';
import { isAbortError } from './util';

export interface DriverContext {
  api: InstagramApi;
  /** Logged-in account id. */
  meId: () => string | null;
  filter: () => ItemFilter;
  /** Your activity: start with the oldest items. */
  oldestFirst: () => boolean;
  log: (level: 'debug' | 'info' | 'warn' | 'error', key: string, params?: Record<string, string | number>) => void;
  /** Driver for direct messages. */
  dms?: () => Driver;
}

/** Runs one REST action and maps its failure to an outcome; fatal errors bubble up. */
async function single(run: () => Promise<unknown>): Promise<Outcome> {
  try {
    await run();
    return 'done';
  } catch (err) {
    if (isAbortError(err)) throw err;
    if (err instanceof IgApiError) {
      if (endsJob(err)) throw err;
      if (err.kind === 'notfound') return 'gone';
      if (err.kind === 'forbidden') return 'forbidden';
    }
    return 'failed';
  }
}

async function each(items: Item[], fn: (it: Item) => Promise<Outcome>): Promise<Outcome[]> {
  const out: Outcome[] = [];
  for (const it of items) out.push(await fn(it));
  return out;
}

function needMe(ctx: DriverContext): string {
  const me = ctx.meId();
  if (!me) throw new IgApiError('login', 401, 'No logged-in account');
  return me;
}

const nextCursor = (more: boolean | undefined, next: unknown) =>
  (more !== false && next !== null && next !== undefined && next !== '' ? String(next) : null);

/** An answer without its list is not an empty list: "nothing left" would be a lie. */
function listed<T>(list: T[] | undefined): T[] {
  if (!Array.isArray(list)) throw new IgApiError('drift', 200, 'The answer has no list');
  return list;
}

// ---- Your activity: comments & likes -------------------------------------------------------

function activityDriver(ctx: DriverContext, kind: ActivityKind): Driver {
  const BATCH = kind === 'comments' ? 10 : 25;
  /** Set once the bulk action stopped working: switch to one REST call per item. */
  let bulkBroken = false;
  /** Items to send one by one before going back to batches. */
  let alone = 0;
  const query = (job: Job): ActivityQuery => {
    const oldestFirst = ctx.oldestFirst();
    const { start, end } = activityWindow(ctx.filter());
    const limit = startLimit(job, ctx.api.clockGap, oldestFirst);
    const seconds = limit === null ? -1 : Math.floor(limit / 1000);
    return { oldestFirst, start, end: seconds < 0 ? end : end < 0 ? seconds : Math.min(end, seconds) };
  };
  /** Will a later pass see whether these items are really gone? Likes of a data export may not be in the list at all. */
  const checkedLater = (job: Job, items: Item[]) => !job.target.items || (!!job.target.verify && !items.some(it => it.key.endsWith('_0')));

  const singleAction = (it: Item, signal: AbortSignal) =>
    single(() => (kind === 'comments' ? ctx.api.deleteComment(it.mediaId!, it.key, signal) : ctx.api.unlike(it.mediaId!, signal)));

  const driver: Driver = {
    batchSize: BATCH,
    pace: 1.5,
    serverDates: true,
    rescan: true,
    async list(job, cursor, signal) {
      const next = cursor ? (JSON.parse(cursor) as Record<string, string>) : null;
      const asked = query(job);
      let page = await ctx.api.activityPage(kind, next, asked, job.ids ?? [], signal);
      // This may be the first answer ever, the one that tells Instagram's time: ask again if that moves the limit.
      if (!next && Math.abs(query(job).end - asked.end) > 5) page = await ctx.api.activityPage(kind, null, query(job), page.ids, signal);
      job.ids = page.ids;
      if (page.unreadable && !page.items.length) {
        throw new IgApiError('drift', 200, 'Your activity answered in a format Uninstagram cannot read');
      }
      return { items: page.items, cursor: page.next ? JSON.stringify(page.next) : null };
    },
    async act(job, items, signal) {
      if (!bulkBroken && !alone) {
        try {
          if (!job.ids?.length) job.ids = (await ctx.api.activityPage(kind, null, query(job), [], signal)).ids;
          const res = await ctx.api.activityAction(kind, items, query(job), job.ids, signal);
          if (res.uncertain && kind === 'likes' && !checkedLater(job, items)) {
            // Unliking twice is harmless: again one by one, to be sure.
            alone = items.length;
            driver.batchSize = 1;
            if (items.length > 1) throw new IgApiError('fail', 500, 'No clear answer');
          } else return items.map(() => (res.uncertain ? 'uncertain' : 'done'));
        } catch (err) {
          if (!(err instanceof IgApiError) || err.kind !== 'drift') throw err;
          bulkBroken = true;
          driver.batchSize = 1;
          ctx.log('warn', 'log.bulkFallback', { error: err.message });
          // Hand the batch back: the engine sends its items one at a time, at the usual pace.
          if (items.length > 1) throw new IgApiError('fail', err.status, 'Bulk action not available');
        }
      }
      const outcomes = await each(items, it => singleAction(it, signal));
      if (alone && (alone = Math.max(0, alone - items.length)) === 0 && !bulkBroken) driver.batchSize = BATCH;
      return outcomes;
    },
  };
  return driver;
}

// ---- REST lists ---------------------------------------------------------------------------

function postsDriver(ctx: DriverContext): Driver {
  return {
    batchSize: 1,
    pace: 2,
    serverDates: false,
    async list(job, cursor, signal) {
      const res = await ctx.api.userFeed(needMe(ctx), cursor || undefined, signal);
      const limit = startLimit(job, ctx.api.clockGap);
      const all = listed(res.items);
      // Those you only co-sign are on your profile too, but only their author can remove them.
      const own = all.filter(m => !m.user?.pk || String(m.user.pk) === ctx.meId());
      if (own.length < all.length) ctx.log('info', 'log.othersPosts', { n: all.length - own.length });
      const items = own.map(m => mediaItem(m, 'posts')).filter(it => limit === null || it.timestamp === null || it.timestamp <= limit);
      return { items, cursor: nextCursor(res.more_available, res.next_max_id) };
    },
    act: (job, items, signal) => each(items, it => single(() =>
      job.target.postAction === 'archive' ? ctx.api.archivePost(it.mediaId!, signal) : ctx.api.deletePost(it.mediaId!, it.kind, signal))),
  };
}

function savedDriver(ctx: DriverContext): Driver {
  return {
    batchSize: 1,
    pace: 1,
    serverDates: false,
    collectFirst: true,
    async list(_job, cursor, signal) {
      const res = await ctx.api.savedFeed(cursor || undefined, signal);
      return { items: listed(res.items).map(m => mediaItem(m, 'saved')), cursor: nextCursor(res.more_available, res.next_max_id) };
    },
    act: (_job, items, signal) => each(items, it => single(() => ctx.api.unsave(it.mediaId!, signal))),
  };
}

/** Resolves a username (data package entries only carry names) to an id. Null = nothing to do. */
async function withUserId(ctx: DriverContext, it: Item, signal: AbortSignal): Promise<string | null> {
  if (it.userId) return it.userId;
  try {
    const u = await ctx.api.userByUsername(it.owner, signal);
    // The export doesn't say who is verified: this is the first time it is known.
    if (u.is_verified && ctx.filter().skipVerified) {
      ctx.log('info', 'log.verifiedKept', { what: it.owner });
      return null;
    }
    it.userId = u.pk;
    return u.pk;
  } catch (err) {
    if (err instanceof IgApiError && err.kind === 'notfound') return null;
    throw err;
  }
}

function followingDriver(ctx: DriverContext): Driver {
  let followers: Set<string> | null = null;
  return {
    batchSize: 1,
    pace: 4,
    serverDates: false,
    collectFirst: true,
    prepareItems: true,
    async prepare(job, signal, step) {
      followers = null;
      if (!ctx.filter().notFollowingBack) return;
      // Picked in a list read a moment ago: known already. A data export, or a cleanup resumed later, is out of date.
      const given = job.target.items;
      if (given && !job.resumed && given.every(it => it.userId)) return;
      // To know who follows you back, read your followers first. Everyone missing from this list
      // will be unfollowed: an answer that can't be read must stop here, not pass for "nobody".
      const me = needMe(ctx);
      const set = new Set<string>();
      const names = new Set<string>();
      const read = new Set<string>();
      let cursor: string | null = '';
      while (cursor !== null) {
        read.add(cursor);
        const res = await ctx.api.followers(me, cursor || undefined, signal);
        if (!Array.isArray(res.users)) throw new IgApiError('drift', 200, 'Your followers can’t be read');
        for (const u of res.users) {
          set.add(String(u.pk));
          if (u.username) names.add(u.username.toLowerCase());
        }
        ctx.log('debug', 'log.loadingFollowers', { n: set.size });
        cursor = nextCursor(undefined, res.next_max_id);
        if (cursor === null) break;
        // Going round in circles: the rest of the list will never come.
        if (read.has(cursor)) throw new IgApiError('drift', 200, 'Your followers can’t be read to the end');
        await step();
      }
      if (!set.size) throw new IgApiError('drift', 200, 'No follower found: impossible to know who follows you back');
      followers = set;
      for (const it of given ?? []) {
        it.flags = { ...it.flags, followsYou: (!!it.userId && set.has(it.userId)) || names.has(it.owner.toLowerCase()) };
      }
      ctx.log('info', 'log.followersLoaded', { n: set.size });
    },
    async list(_job, cursor, signal) {
      const res = await ctx.api.following(needMe(ctx), cursor || undefined, signal);
      const items = listed(res.users).map(u => userItem(u, 'following', followers ? { followsYou: followers.has(String(u.pk)) } : {}));
      return { items, cursor: nextCursor(undefined, res.next_max_id) };
    },
    act: (_job, items, signal) => each(items, async it => {
      const id = await withUserId(ctx, it, signal);
      return id ? single(() => ctx.api.unfollow(id, signal)) : 'gone';
    }),
  };
}

function followersDriver(ctx: DriverContext): Driver {
  return {
    batchSize: 1,
    pace: 4,
    serverDates: false,
    collectFirst: true,
    async list(_job, cursor, signal) {
      const res = await ctx.api.followers(needMe(ctx), cursor || undefined, signal);
      return { items: listed(res.users).map(u => userItem(u, 'followers', { followsYou: true })), cursor: nextCursor(undefined, res.next_max_id) };
    },
    act: (_job, items, signal) => each(items, async it => {
      const id = await withUserId(ctx, it, signal);
      return id ? single(() => ctx.api.removeFollower(id, signal)) : 'gone';
    }),
  };
}

export function createDrivers(ctx: DriverContext): DriverProvider {
  // By job, not by its id: ids start again at each page load, and a resumed job keeps the one it was saved with.
  const cache = new WeakMap<Job, Driver>();
  return (job: Job) => {
    const category = job.target.category;
    let d = cache.get(job);
    if (d) return d;
    switch (category) {
      case 'comments': d = activityDriver(ctx, 'comments'); break;
      case 'likes': d = activityDriver(ctx, 'likes'); break;
      case 'posts': d = postsDriver(ctx); break;
      case 'saved': d = savedDriver(ctx); break;
      case 'following': d = followingDriver(ctx); break;
      case 'followers': d = followersDriver(ctx); break;
      case 'dms': {
        if (!ctx.dms) throw new IgApiError('fail', 0, 'Direct messages are not available here');
        d = ctx.dms();
        break;
      }
    }
    cache.set(job, d);
    return d;
  };
}
