/**
 * One driver per category: how to list it and how to clean it.
 * Direct messages are driven through the page itself (see platform/dmDriver).
 */

import {
  IgApiError, InstagramApi, mediaItem, userItem, type ActivityKind, type ActivityQuery,
} from './api';
import type { Driver, DriverProvider, Job, Outcome } from './engine';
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
  /** Driver for direct messages (needs the page's DOM). */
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
      if (err.kind === 'login' || err.kind === 'checkpoint' || err.kind === 'blocked' || err.kind === 'drift' || err.kind === 'rate') throw err;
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

// ---- Your activity: comments & likes -------------------------------------------------------

function activityDriver(ctx: DriverContext, kind: ActivityKind): Driver {
  /** Set once the bulk action stopped working: switch to one REST call per item. */
  let bulkBroken = false;
  const query = (): ActivityQuery => ({ oldestFirst: ctx.oldestFirst(), ...activityWindow(ctx.filter()) });

  const singleAction = (it: Item) =>
    single(() => (kind === 'comments' ? ctx.api.deleteComment(it.mediaId!, it.key) : ctx.api.unlike(it.mediaId!)));

  return {
    batchSize: kind === 'comments' ? 10 : 25,
    pace: 1.5,
    serverDates: true,
    rescan: true,
    async list(job, cursor, signal) {
      const next = cursor ? (JSON.parse(cursor) as Record<string, string>) : null;
      const page = await ctx.api.activityPage(kind, next, query(), job.ids ?? [], signal);
      job.ids = page.ids;
      if (page.unreadable && !page.items.length) {
        throw new IgApiError('drift', 200, 'Your activity answered in a format Uninstagram cannot read');
      }
      return { items: page.items, cursor: page.next ? JSON.stringify(page.next) : null };
    },
    async act(job, items, signal) {
      if (!bulkBroken) {
        try {
          if (!job.ids?.length) job.ids = (await ctx.api.activityPage(kind, null, query(), [], signal)).ids;
          const res = await ctx.api.activityAction(kind, items, query(), job.ids, signal);
          return items.map(() => (res.uncertain ? 'uncertain' : 'done'));
        } catch (err) {
          if (!(err instanceof IgApiError) || err.kind !== 'drift') throw err;
          bulkBroken = true;
          ctx.log('warn', 'log.bulkFallback', { error: err.message });
        }
      }
      return each(items, singleAction);
    },
  };
}

// ---- REST lists ---------------------------------------------------------------------------

function postsDriver(ctx: DriverContext): Driver {
  return {
    batchSize: 1,
    pace: 2,
    serverDates: false,
    async list(_job, cursor, signal) {
      const res = await ctx.api.userFeed(needMe(ctx), cursor || undefined, signal);
      return { items: (res.items ?? []).map(m => mediaItem(m, 'posts')), cursor: nextCursor(res.more_available, res.next_max_id) };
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
      return { items: res.items.map(m => mediaItem(m, 'saved')), cursor: nextCursor(res.more_available, res.next_max_id) };
    },
    act: (_job, items, signal) => each(items, it => single(() => ctx.api.unsave(it.mediaId!, signal))),
  };
}

/** Resolves a username (data package entries only carry names) to an id. */
async function withUserId(ctx: DriverContext, it: Item, signal: AbortSignal): Promise<string | null> {
  if (it.userId) return it.userId;
  try {
    const u = await ctx.api.userByUsername(it.owner, signal);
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
    async prepare(_job, signal) {
      followers = null;
      if (!ctx.filter().notFollowingBack) return;
      // To know who follows you back, read your followers first.
      const me = needMe(ctx);
      const set = new Set<string>();
      let cursor: string | null = '';
      while (cursor !== null) {
        const res = await ctx.api.followers(me, cursor || undefined, signal);
        for (const u of res.users ?? []) set.add(String(u.pk));
        ctx.log('debug', 'log.loadingFollowers', { n: set.size });
        const next = nextCursor(undefined, res.next_max_id);
        cursor = next && next !== cursor && res.users?.length ? next : null;
      }
      followers = set;
      ctx.log('info', 'log.followersLoaded', { n: set.size });
    },
    async list(_job, cursor, signal) {
      const res = await ctx.api.following(needMe(ctx), cursor || undefined, signal);
      const items = (res.users ?? []).map(u => userItem(u, 'following', followers ? { followsYou: followers.has(String(u.pk)) } : {}));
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
      return { items: (res.users ?? []).map(u => userItem(u, 'followers', { followsYou: true })), cursor: nextCursor(undefined, res.next_max_id) };
    },
    act: (_job, items, signal) => each(items, async it => {
      const id = await withUserId(ctx, it, signal);
      return id ? single(() => ctx.api.removeFollower(id, signal)) : 'gone';
    }),
  };
}

export function createDrivers(ctx: DriverContext): DriverProvider {
  const cache = new Map<string, Driver>();
  return (job: Job) => {
    const category = job.target.category;
    let d = cache.get(job.id);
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
    cache.set(job.id, d);
    return d;
  };
}
