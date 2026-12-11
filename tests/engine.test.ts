import { describe, expect, it } from 'vitest';
import { createFakeInstagram, type FakeOptions } from '../dev/fakeInstagram';
import { InstagramApi } from '../src/core/api';
import { createDrivers } from '../src/core/drivers';
import { CleanEngine, createJob, type EngineOptions, type JobTarget } from '../src/core/engine';
import { defaultFilter, type ItemFilter } from '../src/core/filters';
import type { Item, ItemRecord } from '../src/core/types';
import { AbortedError } from '../src/core/util';

/** Instant sleep that still honours abort signals, and remembers what was asked. */
function makeSleep() {
  const calls: number[] = [];
  const sleep = (ms: number, signal?: AbortSignal) => {
    calls.push(ms);
    return signal?.aborted ? Promise.reject(new AbortedError()) : Promise.resolve();
  };
  return { sleep, calls };
}

function setup(fakeOpts: Partial<FakeOptions> = {}, filterOver: Partial<ItemFilter> = {}) {
  const fake = createFakeInstagram({ latency: 0, rateLimitEvery: 0, flakyEvery: 0, ...fakeOpts });
  const { sleep, calls } = makeSleep();
  const api = new InstagramApi({
    getCsrf: () => 'csrf-test',
    getBloksTokens: async () => ({ dtsg: 'NAtest:1:1', lsd: 'lsdtest', bkv: 'ab'.repeat(32) }),
    fetch: fake.fetch as typeof fetch,
    sleep,
  });
  let filter: ItemFilter = { ...defaultFilter(), ...filterOver };
  let oldestFirst = false;
  const logs: string[] = [];
  const records: ItemRecord[] = [];
  const log = (level: string, key: string) => logs.push(`${level}:${key}`);
  const engine = new CleanEngine(
    createDrivers({ api, meId: () => fake.state.me.pk, filter: () => filter, oldestFirst: () => oldestFirst, log }),
    { onLog: log, onRecord: r => records.push(r) },
    {
      sleep,
      bindApiHooks: h => {
        api.hooks = h ? { onRateLimit: i => h.onRateLimit(i.waitMs), onRetry: h.onRetry } : undefined;
      },
    },
  );
  const options = (over: Partial<EngineOptions> = {}): EngineOptions => ({
    filter, dryRun: false, listDelay: 10, actionDelay: 10, adaptive: true, maxAttempts: 3,
    cooldownEvery: 0, cooldownMs: 0, maxPasses: 3, ...over,
  });
  let n = 0;
  const jobs = (...targets: JobTarget[]) => targets.map(t => createJob(t, `job-${n++}`));
  return {
    fake, api, engine, logs, records, options, jobs, sleepCalls: calls,
    setFilter: (f: Partial<ItemFilter>) => (filter = { ...defaultFilter(), ...f }),
    setOldestFirst: (v: boolean) => (oldestFirst = v),
  };
}

const target = (category: JobTarget['category'], extra: Partial<JobTarget> = {}): JobTarget => ({ category, label: category, ...extra });
const myComments = (fake: ReturnType<typeof createFakeInstagram>) =>
  fake.state.comments.filter(c => c.mine && !fake.state.deletedComments.has(c.id));

describe('comments (Your activity)', () => {
  it('deletes every comment of yours and leaves the others alone', async () => {
    const { fake, engine, options, jobs } = setup();
    const mine = myComments(fake).length;
    const others = fake.state.comments.length - mine;
    await engine.run(jobs(target('comments')), options());
    expect(myComments(fake)).toHaveLength(0);
    expect(engine.stats.done).toBe(mine);
    expect(fake.state.comments.length - fake.state.deletedComments.size).toBe(others);
    expect(engine.jobs[0].status).toBe('done');
  });

  it('retries the comments Instagram "forgot" on a verification pass', async () => {
    const { fake, engine, options, jobs, logs } = setup({ flakyEvery: 3 });
    const mine = myComments(fake).length;
    await engine.run(jobs(target('comments')), options());
    expect(myComments(fake)).toHaveLength(0);
    expect(engine.stats.reappeared).toBeGreaterThan(0);
    expect(engine.stats.done).toBe(mine);
    expect(logs).toContain('info:log.rescan');
  });

  it('lets Instagram apply the period, newest or oldest first', async () => {
    const { fake, engine, options, jobs, setOldestFirst } = setup({}, { afterDate: localInput(Date.now() - 30 * 86_400_000) });
    setOldestFirst(true);
    const expected = myComments(fake).filter(c => c.time > Date.now() - 30 * 86_400_000).length;
    await engine.run(jobs(target('comments')), options());
    expect(engine.stats.done).toBe(expected);
    expect(myComments(fake).every(c => c.time < Date.now() - 29 * 86_400_000)).toBe(true);
  });

  it('previews without changing anything', async () => {
    const { fake, engine, options, jobs, records } = setup();
    const mine = myComments(fake).length;
    await engine.run(jobs(target('comments')), options({ dryRun: true }));
    expect(myComments(fake)).toHaveLength(mine);
    expect(engine.stats.matched).toBe(mine);
    expect(records.every(r => r.status === 'matched')).toBe(true);
  });

  it('cleans a preview selection, retries what came back and never touches the rest', async () => {
    const { fake, engine, options, jobs, records } = setup({ flakyEvery: 3 });
    await engine.run(jobs(target('comments')), options({ dryRun: true }));
    const found = records.splice(0);
    const keep = new Set(found.filter((_, i) => i % 4 === 0).map(r => r.key));
    const items: Item[] = found.filter(r => !keep.has(r.key)).map(r => ({
      key: r.key, category: 'comments', mediaId: r.mediaId, text: r.text, owner: r.owner, timestamp: null, url: r.url, thumb: null, kind: null,
    }));
    await engine.run(jobs(target('comments', { items, verify: true })), options());
    expect(engine.stats.reappeared).toBeGreaterThan(0);
    expect(myComments(fake).map(c => c.id).sort()).toEqual([...keep].sort());
    expect(engine.stats.done).toBe(items.length);
  });

  it('filters on the text locally', async () => {
    const { fake, engine, options, jobs } = setup({}, { content: 'mdr' });
    const expected = myComments(fake).filter(c => c.text === 'mdr').length;
    await engine.run(jobs(target('comments')), options());
    expect(engine.stats.done).toBe(expected);
    expect(myComments(fake).some(c => c.text === 'mdr')).toBe(false);
    expect(engine.stats.skipped).toBeGreaterThan(0);
  });
});

describe('likes (Your activity)', () => {
  it('unlikes everything, even when Instagram answers 500 after doing it', async () => {
    const { fake, engine, options, jobs } = setup({ uncertainEvery: 1 });
    const total = fake.state.likes.length;
    await engine.run(jobs(target('likes')), options());
    expect(fake.state.likes).toHaveLength(0);
    expect(engine.stats.done).toBe(total);
    expect(engine.stats.failed).toBe(0);
  });

  it('cleans an explicit list (data export) with the bulk action', async () => {
    const { fake, engine, options, jobs } = setup();
    const items: Item[] = fake.state.likes.slice(0, 7).map(l => ({
      key: `${l.pk}_0`, category: 'likes', mediaId: l.pk, text: '', owner: l.owner, timestamp: l.likedAt, url: null, thumb: null, kind: null,
    }));
    const before = fake.state.likes.length;
    await engine.run(jobs(target('likes', { items })), options());
    expect(fake.state.likes).toHaveLength(before - 7);
    expect(engine.stats.done).toBe(7);
  });
});

describe('REST categories', () => {
  it('empties saved posts and survives rate limits', async () => {
    const { fake, engine, options, jobs } = setup({ rateLimitEvery: 5 });
    const total = fake.state.saved.size;
    await engine.run(jobs(target('saved')), options());
    expect(fake.state.saved.size).toBe(0);
    expect(engine.stats.done).toBe(total);
    expect(engine.stats.rateLimits).toBeGreaterThan(0);
  });

  it('archives own posts by default and deletes only the chosen kinds', async () => {
    const a = setup();
    await a.engine.run(a.jobs(target('posts', { postAction: 'archive' })), a.options());
    expect(a.fake.state.archived.size).toBe(a.fake.state.own.length);
    expect(a.fake.state.deletedPosts.size).toBe(0);

    const b = setup({}, { kinds: ['reel'] });
    const reels = b.fake.state.own.filter(p => p.product_type === 'clips').length;
    await b.engine.run(b.jobs(target('posts', { postAction: 'delete' })), b.options());
    expect(b.fake.state.deletedPosts.size).toBe(reels);
    expect(b.fake.state.archived.size).toBe(0);
  });

  it('only unfollows the accounts that do not follow back, and spares verified ones', async () => {
    const { fake, engine, options, jobs, logs } = setup({}, { notFollowingBack: true, skipVerified: true });
    const st = fake.state;
    const expected = st.users.filter(u => !st.followers.has(u.pk) && !u.is_verified).map(u => u.pk);
    await engine.run(jobs(target('following')), options());
    expect(expected.length).toBeGreaterThan(0);
    expect(expected.every(pk => !st.following.has(pk))).toBe(true);
    expect([...st.following].every(pk => st.followers.has(pk) || st.users.find(u => u.pk === pk)!.is_verified)).toBe(true);
    expect(logs).toContain('info:log.followersLoaded');
  });

  it('removes followers except the kept accounts', async () => {
    const { fake, engine, options, jobs } = setup({}, { keepAccounts: ['lea.photo'] });
    const lea = fake.state.users.find(u => u.username === 'lea.photo')!;
    const hadLea = fake.state.followers.has(lea.pk);
    await engine.run(jobs(target('followers')), options());
    expect(fake.state.followers.size).toBe(hadLea ? 1 : 0);
  });

  it('takes a safety break every N actions', async () => {
    const { engine, options, jobs, logs, sleepCalls } = setup();
    await engine.run(jobs(target('saved')), options({ cooldownEvery: 10, cooldownMs: 600_000 }));
    expect(logs.filter(l => l === 'info:log.cooldown')).toHaveLength(2);
    expect(sleepCalls.filter(ms => ms === 600_000)).toHaveLength(2);
  });
});

describe('safety stops', () => {
  it('halts everything when Instagram blocks actions', async () => {
    const { fake, engine, options, jobs, logs } = setup({ blockAfter: 3 });
    const before = fake.state.following.size;
    await engine.run(jobs(target('following'), target('saved')), options());
    expect(engine.stats.haltReason).toBe('blocked');
    expect(fake.state.following.size).toBe(before - 2);
    expect(engine.jobs.map(j => j.status)).toEqual(['stopped', 'pending']);
    expect(logs).toContain('error:log.halt.blocked');
  });

  it('stops cleanly on request', async () => {
    const { fake, engine, options, jobs, records, logs } = setup();
    const total = fake.state.saved.size;
    const run = engine.run(jobs(target('saved')), options());
    await waitFor(() => records.length >= 3);
    engine.stop();
    await run;
    expect(engine.status).toBe('finished');
    expect(engine.jobs[0].status).toBe('stopped');
    expect(fake.state.saved.size).toBeGreaterThan(0);
    expect(fake.state.saved.size).toBeLessThan(total);
    expect(logs).toContain('warn:log.stopped');
  });

  it('can be paused and resumed', async () => {
    const { fake, engine, options, jobs, records } = setup();
    const run = engine.run(jobs(target('saved')), options());
    await waitFor(() => records.length >= 2);
    engine.pause();
    const frozen = fake.state.saved.size;
    await new Promise(r => setTimeout(r, 30));
    expect(fake.state.saved.size).toBeGreaterThanOrEqual(frozen - 1);
    engine.resume();
    await run;
    expect(fake.state.saved.size).toBe(0);
  });
});

async function waitFor(cond: () => boolean, ms = 5000) {
  const start = Date.now();
  while (!cond()) {
    if (Date.now() - start > ms) throw new Error('timeout');
    await new Promise(r => setTimeout(r, 1));
  }
}

/** A `datetime-local` value for a timestamp. */
function localInput(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
