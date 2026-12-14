import { describe, expect, it } from 'vitest';
import { createFakeInstagram, type FakeOptions } from '../dev/fakeInstagram';
import { IgApiError, InstagramApi } from '../src/core/api';
import { createDrivers } from '../src/core/drivers';
import { CleanEngine, createJob, type Driver, type EngineOptions, type JobTarget } from '../src/core/engine';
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

/** Looks at a request on its way: answers in place of Instagram, or lets it through with `next`. */
type Intercept = (url: string, next: () => Promise<Response>) => Promise<Response>;

function setup(fakeOpts: Partial<FakeOptions> = {}, filterOver: Partial<ItemFilter> = {}, intercept?: Intercept) {
  const fake = createFakeInstagram({ latency: 0, rateLimitEvery: 0, flakyEvery: 0, ...fakeOpts });
  const { sleep, calls } = makeSleep();
  const api = new InstagramApi({
    getCsrf: () => 'csrf-test',
    getBloksTokens: async () => ({ dtsg: 'NAtest:1:1', lsd: 'lsdtest', bkv: 'ab'.repeat(32) }),
    fetch: ((input: RequestInfo | URL, init?: RequestInit) => {
      const next = () => fake.fetch(input, init);
      return intercept ? intercept(String(input), next) : next();
    }) as typeof fetch,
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

  it('leaves alone the posts you only co-sign, which Instagram would refuse', async () => {
    const { fake, engine, options, jobs, logs } = setup();
    const { own, users, deletedPosts } = fake.state;
    for (const p of own.slice(0, 6)) p.owner = users[0];
    await engine.run(jobs(target('posts', { postAction: 'delete' })), options());
    expect(engine.stats).toMatchObject({ done: own.length - 6, failed: 0 });
    expect(own.filter(p => !deletedPosts.has(p.pk))).toEqual(own.slice(0, 6));
    expect(logs).toContain('info:log.othersPosts');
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

describe('an engine with a driver of its own', () => {
  const item = (key: string, over: Partial<Item> = {}): Item => ({
    key, category: 'likes', text: key, owner: '', timestamp: Date.parse('2026-01-01'), url: null, thumb: null, kind: null, ...over,
  });
  const options = (over: Partial<EngineOptions> = {}): EngineOptions => ({
    filter: defaultFilter(), dryRun: false, listDelay: 1, actionDelay: 100, adaptive: false, maxAttempts: 2,
    cooldownEvery: 0, cooldownMs: 0, maxPasses: 3, ...over,
  });
  function start(driver: Driver, target: Partial<JobTarget> = {}) {
    const { sleep, calls } = makeSleep();
    const logs: string[] = [];
    const records = new Set<string>();
    const engine = new CleanEngine(() => driver, {
      onLog: (_, key) => logs.push(key),
      onRecord: r => records.add(r.key),
      onReturned: key => records.delete(key),
    }, { sleep });
    const job = createJob({ category: 'likes', label: 'likes', ...target }, 'job');
    return { engine, job, logs, records, calls };
  }
  const list = (there: Set<string>): Driver['list'] => async () => ({ items: [...there].map(k => item(k)), cursor: null });

  it('never counts as cleaned what is still there at the end', async () => {
    const there = new Set(['a', 'b', 'stuck']);
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, rescan: true, list: list(there),
      act: async (_j, items) => items.map(it => (it.key !== 'stuck' && there.delete(it.key), 'done' as const)),
    };
    const { engine, job, logs, records } = start(driver);
    await engine.run([job], options());
    expect(job).toMatchObject({ done: 2, failed: 1 });
    expect(engine.stats).toMatchObject({ done: 2, failed: 1 });
    expect([...records].sort()).toEqual(['a', 'b']);
    expect(logs).toContain('log.stillThere');
  });

  it('takes back what its driver sees come back later', async () => {
    let back: string[] = [];
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, list: list(new Set(['a', 'b', 'c'])),
      act: async (_j, [it]) => {
        if (it.key === 'c') back = ['a'];
        return ['done'];
      },
      returned: () => back.splice(0),
    };
    const { engine, job, records } = start(driver);
    await engine.run([job], options());
    expect(job).toMatchObject({ done: 2, failed: 1 });
    expect([...records].sort()).toEqual(['b', 'c']);
  });

  it('halts everything when the limits never end', async () => {
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, list: list(new Set(['a'])),
      act: async () => {
        throw new IgApiError('rate', 429, 'Too many requests');
      },
    };
    const { engine, job } = start(driver);
    const next = createJob({ category: 'comments', label: 'next' }, 'next');
    await engine.run([job, next], options());
    expect(engine.stats.haltReason).toBe('blocked');
    expect(next.status).not.toBe('done');
  });

  it('keeps its delay between items when a batch has to be split', async () => {
    const acted: number[] = [];
    const driver: Driver = {
      batchSize: 3, pace: 1, serverDates: true, list: list(new Set(['a', 'b', 'c'])),
      act: async (_j, items) => {
        if (items.length > 1) {
          driver.batchSize = 1;
          throw new IgApiError('fail', 400, 'No bulk action');
        }
        acted.push(calls.filter(ms => ms >= 100).length);
        return ['done'];
      },
    };
    const { engine, job, calls } = start(driver);
    await engine.run([job], options());
    expect(job).toMatchObject({ done: 3, failed: 0 });
    // One more full delay before each of them.
    expect(acted).toEqual([0, 1, 2]);
  });

  it('counts as failed all that came back, when the run ends on the first one tried again', async () => {
    const there = new Set(['a', 'b', 'c', 'd']);
    let acts = 0;
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, rescan: true, list: list(there),
      act: async () => {
        if (++acts > 4) throw new IgApiError('blocked', 400, 'feedback_required');
        return ['done'];
      },
    };
    const { engine, job, records } = start(driver);
    await engine.run([job], options());
    expect(engine.stats.haltReason).toBe('blocked');
    expect(job).toMatchObject({ done: 0, failed: 4 });
    expect(records.size).toBe(0);
  });

  it('checks what it did even with a single pass', async () => {
    const there = new Set(['a', 'stuck']);
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, rescan: true, list: list(there),
      act: async (_j, items) => items.map(it => (it.key !== 'stuck' && there.delete(it.key), 'done' as const)),
    };
    const { engine, job } = start(driver);
    await engine.run([job], options({ maxPasses: 1 }));
    expect(job).toMatchObject({ done: 1, failed: 1, reappeared: 0 });
  });

  it.each([
    ['blocked before the check', new IgApiError('blocked', 400, 'x'), 1],
    ['checked', null, 0],
  ])('an unclear answer counts as cleaned only once checked (%s)', async (_name, error, failed) => {
    const there = new Set(['a', 'b']);
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, rescan: true, list: list(there),
      act: async (_j, [it]) => {
        if (it.key === 'b' && error) throw error;
        there.delete(it.key);
        return [it.key === 'a' ? 'uncertain' : 'done'];
      },
    };
    const { engine, job, logs, records } = start(driver);
    await engine.run([job], options());
    expect(job).toMatchObject({ done: error ? 0 : 2, failed });
    // The archive keeps it either way: it may be the only copy left.
    expect(records.has('a')).toBe(true);
    expect(logs.includes('log.unconfirmed')).toBe(!!error);
  });

  it('gives up on a listing after five refusals in a row', async () => {
    const all = new Set(Array.from({ length: 30 }, (_, i) => `k${i}`));
    let acts = 0;
    const driver: Driver = { batchSize: 1, pace: 1, serverDates: true, list: list(all), act: async () => (acts++, ['forbidden']) };
    const { engine, job } = start(driver);
    await engine.run([job], options());
    expect(acts).toBe(5);
    expect(job).toMatchObject({ status: 'failed', done: 0, failed: 5 });
  });

  it('lets its driver settle the last answers, stopped or not', async () => {
    for (const stopping of [false, true]) {
      let aborted: boolean | null = null;
      let back: string[] = [];
      const driver: Driver = {
        batchSize: 1, pace: 1, serverDates: true, list: list(new Set(['a', 'b', 'c'])),
        act: async (_j, [it]) => {
          if (it.key === 'b' && stopping) engine.stop();
          return ['done'];
        },
        finish: async signal => {
          aborted = signal.aborted;
          back = ['a'];
        },
        returned: () => back.splice(0),
      };
      const { engine, job, records } = start(driver);
      await engine.run([job], options());
      expect(aborted).toBe(false);
      expect(job).toMatchObject({ status: stopping ? 'stopped' : 'done', done: stopping ? 1 : 2, failed: 1 });
      expect(records.has('a')).toBe(false);
    }
  });

  it('reads a list to its end, even after an empty page, but not for ever', async () => {
    const pages: Record<string, [string[], string | null]> = { '': [['a'], '1'], 1: [[], '2'], 2: [['b'], null] };
    const acted: string[] = [];
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, collectFirst: true,
      list: async (_j, cursor) => ({ items: pages[cursor][0].map(k => item(k)), cursor: pages[cursor][1] }),
      act: async (_j, [it]) => (acted.push(it.key), ['done']),
    };
    const { engine, job } = start(driver);
    await engine.run([job], options());
    expect(acted).toEqual(['a', 'b']);
    let asked = 0;
    const endless = start({ ...driver, list: async () => ({ items: [], cursor: String(++asked) }) });
    await endless.engine.run([endless.job], options());
    expect(endless.job).toMatchObject({ status: 'done', partial: true });
    expect(asked).toBeLessThan(30);
  });

  it('checks after an interruption what was cleaned before it, without mixing the figures', async () => {
    const there = new Set(['back', 'stuck', 'other']);
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: true, rescan: true, list: list(there),
      act: async (_j, items) => items.map(it => (it.key !== 'stuck' && there.delete(it.key), 'done' as const)),
    };
    const { engine, job } = start(driver, { items: [], chosen: true, verify: true });
    job.resumed = true;
    job.toCheck = [['back', 'back'], ['stuck', 'stuck'], ['gone', 'gone']];
    await engine.run([job], options({ maxPasses: 2 }));
    expect([...there]).toEqual(['stuck', 'other']);
    expect(job).toMatchObject({ status: 'done', done: 1, failed: 1 });
  });

  it('does not apply the period again to a selection whose dates it does not know', async () => {
    const acted: string[] = [];
    const driver: Driver = {
      batchSize: 1, pace: 1, serverDates: false, list: list(new Set()),
      act: async (_j, items) => items.map(it => (acted.push(it.key), 'done' as const)),
    };
    const filter = { ...defaultFilter(), beforeDate: '2025-01-01T00:00' };
    const undated = ['a', 'b'].map(k => item(k, { timestamp: null }));
    const picked = start(driver, { items: undated, chosen: true });
    await picked.engine.run([picked.job], options({ filter }));
    expect(acted).toEqual(['a', 'b']);
    // A list nobody looked at is still checked.
    const raw = start(driver, { items: undated });
    await raw.engine.run([raw.job], options({ filter }));
    expect(raw.job).toMatchObject({ done: 0, skipped: 2 });
  });

  it('starts again from the batch that was cut short', async () => {
    const driver: Driver = {
      batchSize: 5, pace: 1, serverDates: true, list: list(new Set()),
      act: async () => {
        throw new IgApiError('blocked', 400, 'feedback_required');
      },
    };
    const { engine, job } = start(driver, { items: Array.from({ length: 12 }, (_, i) => item(String(i))), chosen: true });
    await engine.run([job], options());
    expect(engine.stats.haltReason).toBe('blocked');
    expect(job.cursor ?? 'i:0').toBe('i:0');
  });
});

describe('requests sent again after a wait', () => {
  it('check first that the run may go on', async () => {
    let calls = 0;
    const api = new InstagramApi({
      getCsrf: () => 'x',
      getBloksTokens: async () => ({ dtsg: 'a', lsd: 'b', bkv: 'c' }),
      fetch: (async () => (calls++, new Response('', { status: 429 }))) as unknown as typeof fetch,
      sleep: async () => {},
      gate: async () => {
        throw new AbortedError();
      },
    });
    await expect(api.rest('GET', '/api/v1/users/1/info/')).rejects.toBeInstanceOf(AbortedError);
    expect(calls).toBe(1);
  });
});

const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });
const DAYS = 86_400_000;

describe('refusals of the bulk actions', () => {
  it.each([
    ['a block', 400, { message: 'feedback_required', spam: true, status: 'fail' }, 'blocked'],
    ['a check', 400, { message: 'checkpoint_required', checkpoint_url: 'x', status: 'fail' }, 'checkpoint'],
    ['a lost session', 401, { message: 'login_required', status: 'fail' }, 'login'],
    ['"please wait"', 401, { message: 'Please wait a few minutes before you try again.', require_login: true, status: 'fail' }, 'blocked'],
  ] as const)('%s is never counted as cleaned', async (_name, status, body, halt) => {
    let actions = 0;
    const { fake, engine, options, jobs, records } = setup({}, {}, async (url, next) => {
      if (/comments_delete/.test(url)) actions++;
      return actions > 2 && /wbloks/.test(url) ? json(body, status) : next();
    });
    await engine.run(jobs(target('comments'), target('saved')), options());
    expect(fake.state.deletedComments.size).toBeGreaterThan(0);
    expect(engine.stats.done).toBe(fake.state.deletedComments.size);
    expect(records).toHaveLength(fake.state.deletedComments.size);
    expect(engine.stats.haltReason).toBe(halt);
    expect(engine.jobs.map(j => j.status)).toEqual(['stopped', 'pending']);
  });

  it.each(['Action blocked: please wait a few minutes', 'Action bloquée', 'Vous êtes temporairement bloqué(e)'])('stops everything on "%s"', async errorSummary => {
    let bulk = 0;
    let single = 0;
    const { engine, options, jobs } = setup({}, {}, async (url, next) => {
      if (/\/web\/comments\//.test(url)) single++;
      if (!/comments_delete/.test(url)) return next();
      bulk++;
      return new Response(`for (;;);${JSON.stringify({ error: 1390008, errorSummary })}`);
    });
    await engine.run(jobs(target('comments'), target('saved')), options());
    expect(engine.stats).toMatchObject({ done: 0, haltReason: 'blocked' });
    // Insisting makes a block last longer: not one more request, not even another way round.
    expect([bulk, single]).toEqual([1, 0]);
  });

  it.each([200, 403, 404])('goes one by one when the bulk action is gone (HTTP %i)', async status => {
    const { fake, engine, options, jobs } = setup({}, {}, async (url, next) =>
      (/comments_delete|liked_unlike/.test(url) ? new Response('Not here', { status }) : next()));
    const mine = myComments(fake).length;
    const likes = fake.state.likes.length;
    await engine.run(jobs(target('comments'), target('likes')), options());
    expect(engine.stats).toMatchObject({ done: mine + likes, failed: 0, haltReason: null });
    expect(myComments(fake)).toEqual([]);
    expect(fake.state.likes).toEqual([]);
  });

  it('never says "nothing found" when the list was refused', async () => {
    const { engine, options, jobs } = setup({}, {}, async (url, next) =>
      (/wbloks/.test(url) ? json({ message: 'feedback_required', status: 'fail' }, 400) : next()));
    await engine.run(jobs(target('comments')), options({ dryRun: true }));
    expect(engine.jobs[0].status).not.toBe('done');
    expect(engine.stats.haltReason).toBe('blocked');
  });

  it.each([['saved', /feed\/saved/], ['posts', /feed\/user/], ['following', /\/following\//], ['followers', /\/followers\//]] as const)(
    'never says "nothing found" when the answer has no list (%s)', async (category, route) => {
      const { engine, options, jobs } = setup({}, {}, async (url, next) => (route.test(url) ? json({ status: 'ok' }) : next()));
      await engine.run(jobs(target(category)), options({ dryRun: true }));
      expect(engine.jobs[0]).toMatchObject({ status: 'failed', matched: 0 });
      expect(engine.jobs[0].error).toContain('drift');
    });

  it('checks the likes of an export one by one when the bulk answer proves nothing', async () => {
    const { fake, engine, options, jobs, records } = setup({}, {}, async (url, next) =>
      (/liked_unlike/.test(url) ? new Response('Service Unavailable', { status: 503 }) : next()));
    const before = fake.state.likes.length;
    const items: Item[] = fake.state.likes.slice(0, 30).map(l => ({
      key: `${l.pk}_0`, category: 'likes', mediaId: l.pk, text: '', owner: l.owner, timestamp: l.likedAt, url: null, thumb: null, kind: null,
    }));
    await engine.run(jobs(target('likes', { items, chosen: true })), options());
    const removed = before - fake.state.likes.length;
    expect(engine.stats.done).toBe(removed);
    expect(records).toHaveLength(removed);
    expect(engine.stats.done + engine.stats.failed).toBe(30);
  });

  it('counts what was on its way when you stop', async () => {
    const s = setup({}, {}, async (url, next) => {
      const resp = await next();
      if (/comments_delete/.test(url)) s.engine.stop();
      return resp;
    });
    await s.engine.run(s.jobs(target('comments')), s.options());
    expect(s.fake.state.deletedComments.size).toBeGreaterThan(0);
    expect(s.engine.stats.done).toBe(s.fake.state.deletedComments.size);
    expect(s.records).toHaveLength(s.fake.state.deletedComments.size);
  });
});

describe('who follows you back', () => {
  it.each([
    ['an empty answer', () => new Response('')],
    ['an answer without the list', () => json({ status: 'ok' })],
    ['an empty list', () => json({ users: [], status: 'ok' })],
    ['a list that never ends', () => json({ users: [{ pk: '1', username: 'a' }], next_max_id: 'x', status: 'ok' })],
  ])('is never guessed from %s', async (_name, answer) => {
    const { fake, engine, options, jobs } = setup({}, { notFollowingBack: true }, async (url, next) => (/\/followers\//.test(url) ? answer() : next()));
    const before = fake.state.following.size;
    await engine.run(jobs(target('following')), options());
    expect(fake.state.following.size).toBe(before);
    expect(engine.jobs[0].status).toBe('failed');
  });

  it('is loaded at the pace of the rest, and waits during a pause', async () => {
    let pages = 0;
    const s = setup({}, { notFollowingBack: true }, async (url, next) => {
      if (!/\/followers\//.test(url)) return next();
      if (++pages === 2) s.engine.pause();
      return json({ users: [{ pk: String(pages), username: `u${pages}` }], next_max_id: pages < 40 ? String(pages) : undefined, status: 'ok' });
    });
    const run = s.engine.run(s.jobs(target('following')), s.options());
    await waitFor(() => s.engine.status === 'paused');
    await new Promise(r => setTimeout(r, 20));
    expect(pages).toBe(2);
    s.engine.stop();
    await run;
  });

  const followers = (pages: number[] = []) => setup({}, { notFollowingBack: true }, async (url, next) => {
    if (/\/followers\//.test(url)) pages.push(1);
    return next();
  });
  /** Accounts followed, as an old export or a preview gives them: nobody followed back then. */
  const followed = (fake: ReturnType<typeof createFakeInstagram>, withId: boolean): Item[] => fake.state.users
    .filter(u => fake.state.following.has(u.pk))
    .map(u => ({
      key: withId ? u.pk : u.username, userId: withId ? u.pk : undefined, category: 'following', text: '', owner: u.username,
      timestamp: null, url: null, thumb: null, kind: null, flags: { followsYou: false },
    }));
  const stillFollowed = (fake: ReturnType<typeof createFakeInstagram>) => [...fake.state.following].sort();
  const mutual = (fake: ReturnType<typeof createFakeInstagram>) => stillFollowed(fake).filter(pk => fake.state.followers.has(pk));

  it('is asked again for an export, which may be old', async () => {
    const { fake, engine, options, jobs } = followers();
    const expected = mutual(fake);
    expect(expected.length).toBeGreaterThan(0);
    expect(expected.length).toBeLessThan(fake.state.following.size);
    await engine.run(jobs(target('following', { items: followed(fake, false), chosen: true })), options());
    expect(stillFollowed(fake)).toEqual(expected);
  });

  it('is asked again when a cleanup is resumed, not for a selection just made', async () => {
    const pages: number[] = [];
    const fresh = followers(pages);
    await fresh.engine.run(fresh.jobs(target('following', { items: followed(fresh.fake, true), chosen: true })), fresh.options());
    expect(pages).toHaveLength(0);
    expect(fresh.fake.state.following.size).toBe(0);

    const { fake, engine, options, jobs } = followers(pages);
    const expected = mutual(fake);
    const [job] = jobs(target('following', { items: followed(fake, true), chosen: true }));
    await engine.run([{ ...job, resumed: true, startedAt: Date.now() - DAYS }], options());
    expect(pages.length).toBeGreaterThan(0);
    expect(stillFollowed(fake)).toEqual(expected);
  });

  it('is asked once when several lists are read at the start', async () => {
    const alone: number[] = [];
    const one = followers(alone);
    await one.engine.run(one.jobs(target('following')), one.options());
    const pages: number[] = [];
    const { fake, engine, options, jobs } = followers(pages);
    const expected = mutual(fake);
    const list = jobs(target('saved'), target('following')).map(j => ({ ...j, resumed: true, startedAt: Date.now() }));
    await engine.run(list, options());
    expect(stillFollowed(fake)).toEqual(expected);
    expect(pages.length).toBeGreaterThan(0);
    expect(pages).toEqual(alone);
  });

  it('keeps your followers when the follows could not be cleaned: they tell who follows back', async () => {
    for (const unreadable of [/\/following\//, /\/followers\//]) {
      let odd = 0;
      const s = setup({}, { notFollowingBack: true }, async (url, next) => (unreadable.test(url) && ++odd === 1 ? json({ status: 'ok' }) : next()));
      const expected = mutual(s.fake);
      const before = s.fake.state.followers.size;
      const list = s.jobs(target('following'), target('followers'));
      await s.engine.run(list, s.options());
      expect(list.map(j => j.status)).toEqual(['failed', 'failed']);
      expect(s.fake.state.followers.size).toBe(before);
      // Taken up again, both are cleaned, and in the right order.
      const again = s.jobs(target('following'), target('followers')).map(j => ({ ...j, resumed: true, startedAt: Date.now() }));
      await s.engine.run(again, s.options());
      expect(again.map(j => j.status)).toEqual(['done', 'done']);
      expect(stillFollowed(s.fake)).toEqual(expected);
      expect(s.fake.state.followers.size).toBe(0);
    }
    // Only a part of the follows was given: same thing.
    const part = setup({}, { notFollowingBack: true }, async (url, next) => (/\/following\/.*max_id/.test(url)
      ? json({ users: [], next_max_id: `e${Math.random()}`, has_more: true, status: 'ok' }) : next()));
    const two = part.jobs(target('following'), target('followers'));
    const all = part.fake.state.followers.size;
    await part.engine.run(two, part.options());
    expect(two.map(j => [j.status, !!j.partial])).toEqual([['done', true], ['failed', false]]);
    expect(part.fake.state.followers.size).toBe(all);
    // Nothing to protect when everyone was to be unfollowed.
    let odd = 0;
    const s = setup({}, {}, async (url, next) => (/\/following\//.test(url) && ++odd === 1 ? json({ status: 'ok' }) : next()));
    const list = s.jobs(target('following'), target('followers'));
    await s.engine.run(list, s.options());
    expect(list.map(j => j.status)).toEqual(['failed', 'done']);
  });

  it('spares verified accounts of an export, which does not say who is', async () => {
    const { fake, engine, options, jobs } = setup({}, { skipVerified: true });
    const items: Item[] = fake.state.users.map(u => ({ key: u.username, category: 'following', text: '', owner: u.username, timestamp: null, url: null, thumb: null, kind: null }));
    await engine.run(jobs(target('following', { items, chosen: true })), options());
    const left = fake.state.users.filter(u => fake.state.following.has(u.pk));
    expect(left.map(u => u.username)).toEqual(['nasa']);
    expect(engine.stats).toMatchObject({ done: items.length - 1, skipped: 1 });
  });
});

describe('what is added while it runs', () => {
  const added = { id: '17999999999999999', owner: 'lea.photo', text: 'written while it runs', mine: true };

  it('is left alone by the verification passes', async () => {
    let deletes = 0;
    const s = setup({}, {}, async (url, next) => {
      const resp = await next();
      const [post] = s.fake.state.posts;
      if (/comments_delete/.test(url) && ++deletes === 2) s.fake.state.comments.push({ ...added, postId: post.pk, postCode: post.code, time: Date.now() + 60_000 });
      return resp;
    });
    await s.engine.run(s.jobs(target('comments')), s.options());
    expect(myComments(s.fake).map(c => c.id)).toEqual([added.id]);
  });

  it('is left alone in the categories that wait for their turn', async () => {
    let deletes = 0;
    const s = setup({}, {}, async (url, next) => {
      const resp = await next();
      if (/comments_delete/.test(url) && ++deletes === 2) {
        s.fake.state.likes.unshift({ ...s.fake.state.likes[0], pk: '999', likedAt: Date.now() + 60_000 });
        s.fake.state.saved.add(s.fake.state.own[0].pk);
        s.fake.state.followers.add('5555');
        s.fake.state.users.push({ ...s.fake.state.users[0], pk: '5555', username: 'nouveau' });
        s.fake.state.following.add('5555');
      }
      return resp;
    });
    const kept = s.fake.state.own[0].pk;
    s.fake.state.saved.delete(kept);
    const list = s.jobs(target('comments'), target('likes'), target('saved'), target('following'), target('followers'));
    await s.engine.run(list, s.options());
    expect(list.map(j => j.status)).toEqual(Array(5).fill('done'));
    expect(s.fake.state.likes.map(l => l.pk)).toEqual(['999']);
    expect([...s.fake.state.saved]).toEqual([kept]);
    expect([...s.fake.state.following]).toEqual(['5555']);
    expect([...s.fake.state.followers]).toEqual(['5555']);
  });

  it.each(['posts', 'likes', 'comments', 'saved'] as const)('is left alone while the lists are read at the start (%s first)', async first => {
    let pages = 0;
    const s = setup({}, { notFollowingBack: true }, async (url, next) => {
      const resp = await next();
      if (/\/followers\//.test(url) && ++pages === 1) {
        const at = Date.now() + 60_000;
        const [post] = s.fake.state.posts;
        s.fake.state.own.unshift({ ...s.fake.state.own[0], pk: '3999', taken_at: Math.ceil(at / 1000) });
        s.fake.state.likes.unshift({ ...s.fake.state.likes[0], pk: '999', likedAt: at });
        s.fake.state.comments.push({ ...added, postId: post.pk, postCode: post.code, time: at });
        s.fake.state.saved.add(post.pk);
      }
      return resp;
    });
    const { state } = s.fake;
    state.saved.delete(state.posts[0].pk);
    const list = s.jobs(target(first, { postAction: 'delete' }), target('following'));
    await s.engine.run(list, s.options());
    expect(list.map(j => j.status)).toEqual(['done', 'done']);
    expect(list[0].done).toBeGreaterThan(5);
    const left = {
      posts: () => state.own.filter(p => !state.deletedPosts.has(p.pk)).map(p => p.pk),
      likes: () => state.likes.map(l => l.pk),
      comments: () => myComments(s.fake).map(c => c.id),
      saved: () => [...state.saved],
    };
    expect(left[first]()).toEqual([{ posts: '3999', likes: '999', comments: added.id, saved: state.posts[0].pk }[first]]);
  });

  it.each([
    ['an answer without the list', () => json({ status: 'ok' })],
    ['a web page', () => new Response('<!DOCTYPE html><html></html>')],
  ])('is left alone when a list could not be read at the start (%s)', async (_name, answer) => {
    let reads = 0;
    let deletes = 0;
    const s = setup({}, {}, async (url, next) => {
      if (/feed\/saved/.test(url) && ++reads === 1) return answer();
      const resp = await next();
      if (/comments_delete/.test(url) && ++deletes === 1) {
        // Known at once, not hours later.
        expect(list[1]).toMatchObject({ status: 'failed', error: expect.any(String) });
        s.fake.state.saved.add('12345');
      }
      return resp;
    });
    const saved = s.fake.state.saved.size;
    const list = s.jobs(target('comments'), target('saved'), target('followers'));
    await s.engine.run(list, s.options());
    expect(list.map(j => j.status)).toEqual(['done', 'failed', 'done']);
    expect(s.fake.state.saved.size).toBe(saved + 1);
    expect(s.logs.filter(l => /log.job(Drift|Failed)/.test(l))).toHaveLength(1);
    expect(reads).toBe(1);
  });

  it('is told apart with Instagram’s clock, not with the one of a computer that is late', async () => {
    for (const ahead of [0, 180_000]) {
      const s = setup({}, {}, async (_url, next) => {
        const resp = await next();
        return new Response(await resp.text(), { status: resp.status, headers: { date: new Date(Date.now() + ahead).toUTCString() } });
      });
      const { own, deletedPosts } = s.fake.state;
      // Published a minute before the click, if this computer is three minutes late.
      own.unshift({ ...own[0], pk: '3999', taken_at: Math.floor((Date.now() + 120_000) / 1000) });
      const list = s.jobs(target('comments'), target('posts', { postAction: 'delete' }));
      await s.engine.run(list, s.options());
      expect(deletedPosts.has('3999')).toBe(ahead > 0);
      expect(deletedPosts.size).toBe(own.length - (ahead ? 0 : 1));
    }
  });

  it('is left alone when the first list of all could not be read', async () => {
    let reads = 0;
    const s = setup({}, {}, async (url, next) => (/feed\/saved/.test(url) && ++reads === 1 ? json({ status: 'ok' }) : next()));
    const list = s.jobs(target('saved'), target('followers'));
    await s.engine.run(list, s.options());
    expect(list.map(j => j.status)).toEqual(['failed', 'done']);
    expect(s.logs.filter(l => /log.job(Drift|Failed)/.test(l))).toHaveLength(1);
    expect(reads).toBe(1);
  });

  it('is left alone when a cleanup is resumed days later', async () => {
    const { fake, engine, options, jobs } = setup();
    const startedAt = Date.now() - 3 * DAYS;
    const recent = (x: { time: number }) => x.time > startedAt;
    const comments = myComments(fake).filter(recent).length;
    const likes = fake.state.likes.filter(l => l.likedAt > startedAt).length;
    fake.state.own[0].taken_at = Math.floor(Date.now() / 1000) - 3600;
    const posts = fake.state.own.filter(p => p.taken_at * 1000 > startedAt).map(p => p.pk);
    expect([comments, likes].every(n => n > 0)).toBe(true);
    const resumed = jobs(target('comments'), target('likes'), target('posts', { postAction: 'delete' }), target('saved')).map(j => ({ ...j, startedAt, resumed: true }));
    await engine.run(resumed, options());
    expect(resumed.map(j => j.status)).toEqual(['done', 'done', 'done', 'done']);
    expect(myComments(fake).every(recent)).toBe(true);
    expect(myComments(fake)).toHaveLength(comments);
    expect(fake.state.likes).toHaveLength(likes);
    expect(fake.state.own.map(p => p.pk).filter(pk => !fake.state.deletedPosts.has(pk))).toEqual(posts);
    // Nothing says when a post was saved: the whole list goes.
    expect(fake.state.saved.size).toBe(0);
  });
});

describe('pauses, speed and progress', () => {
  const item = (key: string): Item => ({ key, category: 'likes', text: key, owner: '', timestamp: 1, url: null, thumb: null, kind: null });
  const options: EngineOptions = {
    filter: defaultFilter(), dryRun: false, listDelay: 1, actionDelay: 1, adaptive: true, maxAttempts: 1, cooldownEvery: 0, cooldownMs: 0, maxPasses: 1,
  };

  it('a pause during the very last wait does not freeze the next run', async () => {
    let armed = true;
    const driver: Driver = { batchSize: 1, pace: 1, serverDates: true, list: async () => ({ items: [item('a')], cursor: null }), act: async () => ['done'] };
    const engine: CleanEngine = new CleanEngine(() => driver, {}, { sleep: async () => {
      if (armed) engine.pause();
      armed = false;
    } });
    const ended = (run: Promise<void>) => Promise.race([run.then(() => true), new Promise(r => setTimeout(() => r(false), 200))]);
    const first = engine.run([createJob({ category: 'likes', label: 'x' }, '1')], options);
    if (!(await ended(first))) {
      engine.resume();
      expect(await ended(first)).toBe(true);
    }
    const second = createJob({ category: 'likes', label: 'x' }, '2');
    expect(await ended(engine.run([second], options))).toBe(true);
    expect(second).toMatchObject({ status: 'done', done: 1 });
  });

  it('changing the speed keeps the slow-down Instagram asked for', async () => {
    const { engine, options: fast, jobs, records, api } = setup({ rateLimitEvery: 2 });
    const delays: number[] = [];
    const run = engine.run(jobs(target('saved')), fast({ actionDelay: 1000 }));
    await waitFor(() => engine.stats.rateLimits >= 3 || records.length > 10);
    const slowed = engine.stats.delay;
    engine.updateSpeed(10, 1000, true);
    delays.push(slowed, engine.stats.delay);
    engine.updateSpeed(10, 1000, false);
    delays.push(engine.stats.delay);
    engine.stop();
    await run;
    expect(api.hooks).toBeUndefined();
    expect(delays[0]).toBeGreaterThan(2000);
    expect(delays[1]).toBe(delays[0]);
    expect(delays[2]).toBeLessThan(delays[0]);
  });

  it('a cleanup stopped between two batches goes on from the next one', async () => {
    const acted: string[] = [];
    const driver: Driver = {
      batchSize: 5, pace: 1, serverDates: true, list: async () => ({ items: [], cursor: null }),
      act: async (_j, items) => items.map(it => (acted.push(it.key), 'done' as const)),
    };
    const engine: CleanEngine = new CleanEngine(() => driver, {}, { sleep: async (_ms, signal) => {
      if (acted.length === 10) engine.stop();
      if (signal?.aborted) throw new AbortedError();
    } });
    const items = Array.from({ length: 20 }, (_, i) => item(String(i)));
    const job = createJob({ category: 'likes', label: 'x', items, chosen: true }, '1');
    await engine.run([job], options);
    expect(job).toMatchObject({ status: 'stopped', done: 10, cursor: 'i:10' });
  });
});
