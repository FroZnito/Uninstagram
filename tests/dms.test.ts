import { describe, expect, it } from 'vitest';
import type { DirectOptions, FakeThread } from '../dev/fakeDirect';
import { createFakeInstagram } from '../dev/fakeInstagram';
import { graphFailure, InstagramApi, type ApiConfig } from '../src/core/api';
import { authorship, createDmDriver, DM_PACING, parseThread, readMessages, type DmListing, type DmThread } from '../src/core/dms';
import { createDrivers } from '../src/core/drivers';
import { CleanEngine, createJob, type Driver, type EngineOptions, type JobTarget } from '../src/core/engine';
import { defaultFilter, type ItemFilter } from '../src/core/filters';
import type { Item, ItemRecord } from '../src/core/types';
import { AbortedError } from '../src/core/util';

interface Setup {
  direct?: DirectOptions | 'down';
  filter?: Partial<ItemFilter>;
  api?: Partial<ApiConfig>;
  meId?: () => string;
  pageAccount?: () => string | null;
  gate?: () => Promise<void>;
  pageDriver?: Driver | null;
  /** Wraps the fake server. */
  intercept?: (url: string, init: RequestInit | undefined, next: () => Promise<Response>) => Promise<Response>;
}

function setup(o: Setup = {}) {
  const fake = createFakeInstagram({ latency: 0, rateLimitEvery: 0, flakyEvery: 0, direct: o.direct });
  const waits: number[] = [];
  const sleep = (ms: number, signal?: AbortSignal) => {
    waits.push(ms);
    return signal?.aborted ? Promise.reject(new AbortedError()) : Promise.resolve();
  };
  const bodies: URLSearchParams[] = [];
  const fetchImpl = (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).endsWith('/api/graphql')) bodies.push(new URLSearchParams(String(init?.body)));
    const next = () => fake.fetch(input, init);
    return o.intercept ? o.intercept(String(input), init, next) : next();
  };
  const api = new InstagramApi({
    getCsrf: () => 'csrf-test',
    getBloksTokens: async () => ({ dtsg: 'NAtest:1:1', lsd: 'lsdtest', bkv: 'ab'.repeat(32) }),
    getGraphTokens: async () => ({ dtsg: 'NAtest:1:1', lsd: 'lsdtest' }),
    fetch: fetchImpl as typeof fetch,
    sleep,
    ...o.api,
  });
  const filter: ItemFilter = { ...defaultFilter(), ...o.filter };
  const logs: string[] = [];
  const records: ItemRecord[] = [];
  const listings: DmListing[] = [];
  const threads: DmThread[] = [];
  const log = (level: string, key: string) => logs.push(`${level}:${key}`);
  const meId = o.meId ?? (() => fake.state.me.pk);
  const engine = new CleanEngine(
    createDrivers({
      api, meId, filter: () => filter, oldestFirst: () => false, log,
      dms: () => createDmDriver({
        api, meId, filter: () => filter, log, sleep,
        onListing: (_job, l) => listings.push(l),
        onThread: (_job, t) => threads.push(t),
        pageAccount: o.pageAccount,
        gate: o.gate,
        pageDriver: () => o.pageDriver ?? null,
      }),
    }),
    { onLog: log, onRecord: r => records.push(r) },
    { sleep, bindApiHooks: h => (api.hooks = h && { onRateLimit: i => h.onRateLimit(i.waitMs), onRetry: h.onRetry }) },
  );
  const options = (over: Partial<EngineOptions> = {}): EngineOptions => ({
    filter, dryRun: false, listDelay: 10, actionDelay: 3500, adaptive: true, maxAttempts: 3,
    cooldownEvery: 0, cooldownMs: 0, maxPasses: 3, ...over,
  });
  let n = 0;
  const run = async (over: Partial<EngineOptions> = {}, target: Partial<JobTarget> = {}) => {
    const job = createJob({ category: 'dms', label: 'dms', threadId: '1001', ...target }, `j${n++}`);
    await engine.run([job], options(over));
    return job;
  };
  const direct = fake.state.direct;
  const thread = (key = '1001') => direct.threads.find(t => t.key === key)!;
  return { fake, direct, thread, api, engine, run, options, logs, records, listings, threads, waits, bodies, log };
}

const mine = (t: FakeThread) => t.messages.filter(m => m.senderFbid === '17840000000000001');
/** Yours, and really a message that can be taken back. */
const unsendable = (t: FakeThread) => mine(t).filter(m => m.typename !== 'SlideMessageAdminText' && !m.expires);
const ids = (list: { id: string }[]) => list.map(m => m.id).sort();
const toItem = (r: ItemRecord): Item => ({ ...r, timestamp: r.timestamp ? Date.parse(r.timestamp) : null });

describe('direct messages: preview', () => {
  it('lists exactly your messages, with their date, kind and text', async () => {
    const { run, records, thread, listings, direct } = setup();
    const expected = unsendable(thread());
    const job = await run({ dryRun: true });
    expect(job.status).toBe('done');
    expect(records.map(r => r.key).sort()).toEqual(ids(expected));
    for (const r of records) {
      const m = expected.find(x => x.id === r.key)!;
      expect(Date.parse(r.timestamp)).toBe(m.time);
      if (m.text) expect(r.text).toBe(m.text);
    }
    expect(records.find(r => r.kind === 'reel')?.text).toBe('nasa — Une galaxie');
    expect(records.find(r => r.kind === 'photo')?.thumb).toMatch(/^https:/);
    expect(listings.at(-1)).toMatchObject({ mine: expected.length, hidden: 1, unclear: 0, complete: true, source: 'api' });
    expect(direct.unsendCalls).toBe(0);
  });

  it('keeps going through pages that hold none of your messages', async () => {
    const { run, records, direct, thread } = setup();
    const t = direct.addThread('2001', ['bavard'], x => [
      // A group you have been quiet in: more than twenty pages of others.
      ...Array.from({ length: 460 }, (_, i) => direct.message({ mine: false, from: x.users[0], time: 9_000_000 - i * 1000 })),
      direct.message({ text: 'tout en bas', time: 1_000_000 }),
    ]);
    await run({ dryRun: true }, { threadId: '2001' });
    expect(records.map(r => r.text)).toEqual(['tout en bas']);
    const job = await run({}, { threadId: '2001' });
    expect(job).toMatchObject({ done: 1, status: 'done' });
    expect(job.partial).toBeFalsy();
    expect(mine(t)).toHaveLength(0);
    expect(thread().messages.length).toBeGreaterThan(40);
  });

  it('applies the period on exact dates and stops reading past it', async () => {
    const after = new Date(Date.now() - 4 * 86_400_000);
    const local = new Date(after.getTime() - after.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    const { run, records, thread, bodies } = setup({ filter: { afterDate: local } });
    const limit = Date.parse(local);
    await run({ dryRun: true });
    expect(records.map(r => r.key).sort()).toEqual(ids(unsendable(thread()).filter(m => m.time > limit)));
    expect(records.length).toBeGreaterThan(0);
    expect(bodies).toHaveLength(1);
  });

  it('says so when Instagram does not give the whole conversation', async () => {
    const { run, logs, listings, thread } = setup();
    thread().brokenPaging = true;
    const job = await run({ dryRun: true });
    expect(job.status).toBe('done');
    expect(logs).toContain('warn:log.dmIncomplete');
    expect(listings.at(-1)?.complete).toBe(false);
  });
});

describe('direct messages: cleaning', () => {
  it('unsends all your messages and nothing else', async () => {
    const { run, thread, direct, records, threads } = setup();
    const t = thread();
    const expected = ids(unsendable(t));
    const spared = t.messages.filter(m => !expected.includes(m.id));
    const job = await run();
    expect(job).toMatchObject({ status: 'done', done: expected.length, failed: 0, reappeared: 0 });
    expect(direct.unsent.map(u => u[0]).sort()).toEqual(expected);
    expect(new Set(direct.unsent.map(u => u[1]))).toEqual(new Set([t.longId]));
    expect(ids(t.messages)).toEqual(ids(spared));
    expect(records).toHaveLength(expected.length);
    expect(threads).toHaveLength(1);
    expect(threads[0]).toMatchObject({ title: 'tom_travel', partner: 'tom_travel', viewer: { username: 'moi.demo' } });
  });

  it('works in a group', async () => {
    const { run, direct } = setup();
    const t = direct.addThread('3001', ['a.a', 'b.b'], x => [
      direct.message({ text: 'moi' }), direct.message({ mine: false, from: x.users[0] }), direct.message({ mine: false, from: x.users[1] }),
    ]);
    const job = await run({}, { threadId: '3001' });
    expect(job.done).toBe(1);
    expect(t.messages).toHaveLength(2);
  });

  it('cleans a preview selection and only that', async () => {
    const { run, records, thread, direct } = setup();
    await run({ dryRun: true });
    const chosen = records.filter((_, i) => i % 2 === 0);
    const before = unsendable(thread()).length;
    const job = await run({}, { items: chosen.map(toItem), verify: true });
    expect(job).toMatchObject({ status: 'done', done: chosen.length, failed: 0 });
    expect(direct.unsent.map(u => u[0]).sort()).toEqual(chosen.map(r => r.key).sort());
    expect(unsendable(thread())).toHaveLength(before - chosen.length);
  });

  it('never sends a message that was not proven yours, even if asked to', async () => {
    const { run, thread, direct, logs } = setup();
    const other = thread().messages.find(m => m.senderFbid !== '17840000000000001')!;
    const foreign: Item = { key: other.id, category: 'dms', threadId: '1001', text: 'x', owner: '', timestamp: other.time, url: null, thumb: null, kind: 'text' };
    const job = await run({}, { items: [foreign], verify: true });
    expect(job).toMatchObject({ done: 0, failed: 1 });
    expect(direct.unsendCalls).toBe(0);
    expect(logs).toContain('warn:log.dmNotProven');
  });

  it('never uses a message of another conversation', async () => {
    const { run, records, direct } = setup();
    await run({ dryRun: true });
    const job = await run({}, { threadId: '1002', items: records.slice(0, 2).map(toItem), verify: true });
    expect(job.done).toBe(0);
    expect(direct.unsendCalls).toBe(0);
  });

  it('counts an unsend that worked although the answer was lost or unclear, and sends it once', async () => {
    for (const result of ['lost', 'unconfirmed'] as const) {
      const { run, thread, direct } = setup({ direct: { onUnsend: () => result } });
      const total = unsendable(thread('1002')).length;
      const job = await run({}, { threadId: '1002' });
      expect(job).toMatchObject({ status: 'done', done: total, failed: 0 });
      expect(direct.unsendCalls).toBe(total);
    }
  });

  it('reports a message Instagram keeps as a failure, not as cleaned', async () => {
    const kept = new Set<string>();
    const { run, thread, logs } = setup({ direct: { onUnsend: id => (kept.has(id) ? 'keep' : 'ok') } });
    const list = unsendable(thread());
    kept.add(list[3].id);
    const job = await run();
    expect(job).toMatchObject({ done: list.length - 1, failed: 1 });
    expect(logs).toContain('warn:log.dmRefused');
    expect(ids(unsendable(thread()))).toEqual([...kept]);
  });

  it('stops after a few refusals in a row instead of going through the whole conversation', async () => {
    const { run, direct, logs } = setup({ direct: { onUnsend: () => 'refuse' } });
    const job = await run();
    expect(job).toMatchObject({ status: 'failed', done: 0, failed: 3 });
    expect(direct.unsendCalls).toBe(6);
    expect(logs).toContain('error:log.dmStopped');
  });

  it('waits after a rate limit, then carries on without losing the message', async () => {
    for (const [limit, wait] of [['limit', 15 * 60_000], ['limit429', 30_500]] as const) {
      let n = 0;
      const { run, waits, thread } = setup({ direct: { onUnsend: () => (++n === 3 ? limit : 'ok') } });
      const total = unsendable(thread('1002')).length;
      const job = await run({}, { threadId: '1002' });
      expect(job).toMatchObject({ status: 'done', done: total, failed: 0 });
      expect(waits).toContain(wait);
    }
  });

  it('halts when the limit comes back right after the pause', async () => {
    const { run, engine, direct } = setup({ direct: { onUnsend: () => 'limit' } });
    const job = await run();
    expect(job).toMatchObject({ status: 'stopped', done: 0, failed: 0 });
    expect(engine.stats.haltReason).toBe('blocked');
    expect(direct.unsendCalls).toBe(2);
  });

  it('halts at once on "action blocked"', async () => {
    const { run, engine, direct } = setup({ direct: { onUnsend: () => 'blocked' } });
    await run();
    expect(engine.stats.haltReason).toBe('blocked');
    expect(direct.unsendCalls).toBe(1);
  });

  it('is not fooled by messages that talk about spam, challenges or rate limits', async () => {
    const { run, direct } = setup();
    direct.addThread('2002', ['ami'], () => ['spam', 'challenge_required', 'feedback_required', 'Rate limit exceeded', 'login_required'].map(text => direct.message({ text })));
    const job = await run({}, { threadId: '2002' });
    expect(job).toMatchObject({ status: 'done', done: 5, failed: 0 });
  });

  it('retries messages that come back', async () => {
    let opened = 0;
    let ghost: FakeThread['messages'][number];
    const { run, thread, direct } = setup({
      intercept: (_url, init, next) => {
        const t = thread('1002');
        if (String(init?.body).includes('IGDThreadDetailQuery')) {
          // Opened again for the final check: one message is back.
          if (++opened === 1) ghost = { ...unsendable(t)[0] };
          else if (opened === 2) t.messages.unshift(ghost);
        }
        return next();
      },
    });
    const total = unsendable(thread('1002')).length;
    const job = await run({}, { threadId: '1002' });
    expect(job).toMatchObject({ status: 'done', done: total, failed: 0, reappeared: 1 });
    expect(direct.unsendCalls).toBe(total + 1);
    expect(unsendable(thread('1002'))).toHaveLength(0);
  });

  it('counts the message whose answer is lost just as you stop', async () => {
    for (const result of ['lost', 'unconfirmed'] as const) {
      const s = setup({
        direct: { onUnsend: () => (s.direct.unsendCalls >= 3 ? result : 'ok') },
        // As in the real window.
        gate: () => s.engine.checkpoint(),
        intercept: async (_url, init, next) => {
          const last = String(init?.body).includes('IGDMessageUnsend') && s.direct.unsendCalls === 2;
          try {
            return await next();
          } finally {
            if (last) s.engine.stop();
          }
        },
      });
      const before = unsendable(s.thread()).length;
      const job = await s.run();
      expect(job.status).toBe('stopped');
      expect(before - unsendable(s.thread()).length).toBe(3);
      expect(job).toMatchObject({ done: 3, failed: 0 });
    }
  });

  it('stops at once, even when Instagram asks to wait before that last look', async () => {
    const s = setup({
      direct: { onUnsend: () => (s.direct.unsendCalls >= 3 ? 'lost' : 'ok') },
      gate: () => s.engine.checkpoint(),
      intercept: async (_url, init, next) => {
        if (s.direct.unsendCalls < 3 || String(init?.body).includes('IGDMessageUnsend')) return next();
        s.engine.stop();
        return new Response('', { status: 429, headers: { 'retry-after': '900' } });
      },
    });
    const job = await s.run();
    expect(job).toMatchObject({ status: 'stopped', done: 2 });
    // One look, refused, and nothing after the wait that "Stop" cut.
    const names = s.bodies.map(b => b.get('fb_api_req_friendly_name')!);
    expect(names.length - 1 - names.lastIndexOf('IGDMessageUnsendDialogOffMsysMutation')).toBe(1);
  });

  it('leaves alone what you send while another category is being cleaned', async () => {
    let batches = 0;
    const s = setup({
      intercept: async (url, _init, next) => {
        const resp = await next();
        if (/comments_delete/.test(url) && ++batches === 2) s.thread().messages.unshift(s.direct.message({ text: 'sent meanwhile', time: Date.now() + 60_000 }));
        return resp;
      },
    });
    const before = unsendable(s.thread()).length;
    const list = [createJob({ category: 'comments', label: 'c' }, 'c'), createJob({ category: 'dms', label: 'd', threadId: '1001' }, 'd')];
    await s.engine.run(list, s.options());
    expect(list[1]).toMatchObject({ status: 'done', done: before, failed: 0 });
    expect(unsendable(s.thread()).map(m => m.text)).toEqual(['sent meanwhile']);
  });

  it('stops on request, with an exact count', async () => {
    const { run, engine, thread, direct } = setup({ direct: { onUnsend: () => 'ok' } });
    const before = unsendable(thread()).length;
    const running = run();
    while (direct.unsendCalls < 4) await new Promise(r => setTimeout(r, 0));
    engine.stop();
    const job = await running;
    expect(job.status).toBe('stopped');
    expect(job.done).toBe(before - unsendable(thread()).length);
  });
});

describe('direct messages: when Instagram answers something else', () => {
  it('refuses to unsend without the long conversation id', async () => {
    for (const longId of [null, '900000000001001', '1001']) {
      const { run, direct } = setup({ direct: { patchThread: t => (t.thread_id = longId) } });
      const job = await run();
      expect(job.status).toBe('failed');
      expect(direct.unsendCalls).toBe(0);
    }
  });

  it('refuses a conversation seen by another account, or another conversation', async () => {
    for (const patch of [
      (t: any) => (t.viewer.id = '42'),
      (t: any) => Object.assign(t, { thread_key: '555', thread_fbid: '556' }),
      (t: any) => (t.users[0].interop_messaging_user_fbid = t.viewer.interop_messaging_user_fbid),
    ]) {
      const { run, direct } = setup({ direct: { patchThread: patch } });
      expect((await run()).status).toBe('failed');
      expect(direct.unsendCalls).toBe(0);
    }
  });

  it('refreshes refused page tokens once, then gives up', async () => {
    const asked: (string | null)[] = [];
    const getGraphTokens = async (refused: string | null) => {
      asked.push(refused);
      return { dtsg: refused ? 'fresh' : 'expired' };
    };
    const ok = setup({ api: { getGraphTokens } });
    expect((await ok.run({ dryRun: true })).status).toBe('done');
    expect(asked.slice(0, 2)).toEqual([null, 'expired']);

    const never = setup({ api: { getGraphTokens: async () => ({ dtsg: 'expired' }) } });
    const job = await never.run();
    expect(job.status).toBe('failed');
    expect(never.direct.unsendCalls).toBe(0);
  });

  it('tries the older and the page versions of an operation, and remembers the good one', async () => {
    const older = setup({ direct: { docs: { detail: ['37117700834487428'], list: ['27502152406082940'] } } });
    expect((await older.run({ dryRun: true })).status).toBe('done');
    const docs = older.bodies.map(b => b.get('doc_id'));
    expect(docs.filter(d => d === '40498074069838002')).toHaveLength(1);

    const pageDocument = (name: string) => (name === 'IGDThreadDetailQuery' ? { docId: '111', flags: { a: 1 } } : name === 'IGDMessageUnsendDialogOffMsysMutation' ? { docId: '333', flags: null } : null);
    const live = setup({ direct: { docs: { detail: ['111'], unsend: ['333'] } }, api: { pageDocument } });
    const job = await live.run();
    expect(job).toMatchObject({ status: 'done', failed: 0 });
    expect(JSON.parse(live.bodies[0].get('variables')!)).toMatchObject({ thread_fbid: '1001', a: 1 });
  });

  it('waits out limits while reading, and treats a timeout as a network fault', async () => {
    let n = 0;
    const { run, waits } = setup({
      intercept: async (_url, _init, next) => {
        n++;
        if (n === 1) return new Response(JSON.stringify({ errors: [{ code: 1675004, message: 'Rate limit exceeded' }] }));
        if (n === 2) throw new TypeError('Failed to fetch');
        return next();
      },
    });
    expect((await run({ dryRun: true })).status).toBe('done');
    expect(waits).toContain(60_000);
  });

  it('hands over to the open page when the operations are gone', async () => {
    const acted: string[] = [];
    const pageDriver: Driver = {
      batchSize: 1, pace: 0.6, serverDates: false,
      list: async () => ({ items: [{ key: 'dm-1', category: 'dms', threadId: '1001', text: 'a', owner: '', timestamp: null, url: null, thumb: null, kind: 'text' }], cursor: null }),
      act: async (_j, items) => items.map(it => (acted.push(it.key), 'done' as const)),
    };
    const { run, logs } = setup({ direct: 'down', pageDriver });
    const job = await run();
    expect(job).toMatchObject({ status: 'done', done: 1 });
    expect(acted).toEqual(['dm-1']);
    expect(logs).toContain('warn:log.dmPageMode');

    const alone = setup({ direct: 'down' });
    expect((await alone.run()).status).toBe('failed');
  });
});

describe('direct messages: who wrote what', () => {
  const thread = { key: '1', fbid: '2', viewerId: '70', viewerFbid: '178' } as DmThread;
  const node = (over: object) => ({ message_id: 'mid.$1', sender_fbid: '178', sender: { igid: '70' }, thread_fbid: '2', timestamp_ms: '1700000000000', content_type: 'TEXT', text_body: 'a', content: { __typename: 'SlideMessageText' }, ...over });

  it('needs proof, and never accepts a contradiction', () => {
    expect(authorship(node({}), thread)).toBe('mine');
    expect(authorship(node({ sender: null }), thread)).toBe('mine');
    expect(authorship(node({ sender_fbid: '179', sender: { igid: '71' } }), thread)).toBe('other');
    expect(authorship(node({ sender_fbid: '179' }), thread)).toBe('unclear');
    expect(authorship(node({ sender: { igid: '71' } }), thread)).toBe('unclear');
    expect(authorship(node({ sender_fbid: null, sender: null }), thread)).toBe('unclear');
    expect(authorship(node({ sender_fbid: '0', sender: { igid: '0' } }), thread)).toBe('unclear');
    // The messaging id is not the account id.
    expect(authorship(node({ sender_fbid: '70', sender: null }), thread)).toBe('other');
    expect(authorship(node({ sender: null }), { ...thread, viewerFbid: null })).toBe('unclear');
    expect(authorship(node({}), { ...thread, viewerFbid: null })).toBe('mine');
  });

  it('leaves out notices, fleeting and foreign messages, and counts what it skips', () => {
    const { items, counts } = readMessages([
      node({ message_id: 'mid.$ok' }),
      node({ message_id: 'mid.$notice', content: { __typename: 'SlideMessageAdminText' } }),
      node({ message_id: 'mid.$call', content_type: 'IG_VIDEO_CALL_XMAT' }),
      node({ message_id: 'mid.$once', view_expiration_timestamp_ms: '1700000000001' }),
      node({ message_id: 'mid.$empty', text_body: '' }),
      node({ message_id: 'mid.$gone', tombstone_reason: 'UNSENT' }),
      node({ message_id: 'mid.$elsewhere', thread_fbid: '3' }),
      node({ message_id: null, id: 'abc' }),
      node({ message_id: 'mid.$odd', content: null }),
    ], thread);
    expect(items.map(i => i.key)).toEqual(['mid.$ok']);
    expect(counts).toEqual({ read: 5, mine: 1, hidden: 2, unclear: 2 });
  });

  it('reads the conversation ids', () => {
    const raw = { id: '2', thread_key: '1', thread_fbid: '2', thread_id: '3'.repeat(39), viewer_id: '70', viewer: { id: '70', interop_messaging_user_fbid: '178' }, users: [{ id: '71', username: 'ami', interop_messaging_user_fbid: '1' }] };
    expect(parseThread(raw, '1', '70')).toMatchObject({ longId: '3'.repeat(39), viewerFbid: '178', title: 'ami', partner: 'ami', canUnsend: null });
    expect(parseThread({ ...raw, ig_thread_capabilities: { capabilities_0: '16' } }, '1', '70').canUnsend).toBe(true);
    expect(parseThread({ ...raw, ig_thread_capabilities: { capabilities_0: '8' } }, '1', '70').canUnsend).toBe(false);
  });

  it('reads Instagram errors from their own fields only', () => {
    expect(graphFailure({ data: { text: 'spam checkpoint_required' } })).toBeNull();
    expect(graphFailure({ errors: [{ code: 1675004, message: 'Rate limit exceeded' }] })?.kind).toBe('rate');
    expect(graphFailure({ error: 1357001, errorSummary: 'Not logged in' })?.kind).toBe('login');
    expect(graphFailure({ error: 1357004, errorSummary: 'Sorry, something went wrong' })?.kind).toBe('stale');
    expect(graphFailure({ message: 'feedback_required', status: 'fail' })?.kind).toBe('blocked');
    expect(graphFailure({ message: 'checkpoint_required', status: 'fail' })?.kind).toBe('checkpoint');
    expect(graphFailure({ errors: [{ code: 1675002 }] })?.kind).toBe('drift');
  });
});

describe('direct messages: pace', () => {
  it('is quick but never under 0.8 s, with short regular breaks', async () => {
    expect(DM_PACING.interval(2000)).toBeCloseTo(1000, -1);
    expect(DM_PACING.interval(3500)).toBeCloseTo(1500, -1);
    expect(DM_PACING.interval(6000)).toBe(4000);
    expect(DM_PACING.interval(0)).toBe(800);

    const { run, direct, waits } = setup();
    direct.addThread('4001', ['long'], () => Array.from({ length: 255 }, (_, i) => direct.message({ text: `m${i}`, time: 1_700_000_000_000 - i * 1000 })));
    const job = await run({ cooldownEvery: 150, cooldownMs: 600_000, actionDelay: 2000 }, { threadId: '4001' });
    expect(job).toMatchObject({ done: 255, failed: 0 });
    expect(waits.filter(w => w === 30_000)).toHaveLength(4);
    expect(waits.filter(w => w === 180_000)).toHaveLength(1);
    expect(waits).not.toContain(600_000);
    // Measured from start to start: only the few milliseconds of the request itself are taken off.
    // Half a second is the delay between two pages read, not between two unsends.
    expect(waits.filter(w => w > 10 && w < 600 && w !== 500)).toHaveLength(0);
  });
});

describe('direct messages: defects found in review', () => {
  it('refuses the conversation of another account than the one the page shows', async () => {
    const { run, direct, engine } = setup({ pageAccount: () => '42' });
    const job = await run();
    expect(job.status).toBe('stopped');
    expect(engine.stats.haltReason).toBe('account');
    expect(direct.unsendCalls).toBe(0);
    // A page opened before logging in names nobody: no objection.
    expect((await setup({ pageAccount: () => null }).run({ dryRun: true })).status).toBe('done');
  });

  it('halts when the account changes during a long wait, without counting the message', async () => {
    let me = '7000000001';
    let n = 0;
    const { run, direct, engine } = setup({
      meId: () => me,
      direct: {
        onUnsend: () => {
          if (++n !== 2) return 'ok';
          me = '42';
          return 'limit';
        },
      },
    });
    const job = await run();
    expect(engine.stats.haltReason).toBe('account');
    expect(job).toMatchObject({ status: 'stopped', done: 1, failed: 0 });
    expect(direct.unsendCalls).toBe(2);
  });

  it('does not act during a pause asked for while waiting', async () => {
    let release = () => {};
    let paused: Promise<void> | null = null;
    let n = 0;
    const { run, direct } = setup({
      gate: () => paused ?? Promise.resolve(),
      direct: {
        onUnsend: () => {
          if (++n !== 2) return 'ok';
          paused = new Promise(resolve => (release = resolve));
          return 'limit';
        },
      },
    });
    const running = run({}, { threadId: '1002' });
    while (direct.unsendCalls < 2) await new Promise(r => setTimeout(r, 0));
    await new Promise(r => setTimeout(r, 30));
    expect(direct.unsendCalls).toBe(2);
    paused = null;
    release();
    expect(await running).toMatchObject({ status: 'done', failed: 0 });
  });

  it('never calls a preview exact when Instagram left messages out of its answer', async () => {
    const { run, listings, logs } = setup({
      intercept: async (_url, init, next) => {
        const resp = await next();
        if (!String(init?.body).includes('IGDThreadDetailQuery')) return resp;
        const json = await resp.json();
        json.data.get_slide_thread_nullable.as_ig_direct_thread.slide_messages.edges[1].node = null;
        json.errors = [{ code: 1675030, message: 'field exception' }];
        return new Response(JSON.stringify(json));
      },
    });
    // Lost on the first page: the last one must remember it.
    await run({ dryRun: true });
    expect(listings.at(-1)).toMatchObject({ unclear: 1, complete: false });
    expect(logs).toContain('warn:log.dmIncomplete');
  });

  it('stops everything on "please wait a few minutes", however it is dressed', async () => {
    const body = { message: 'Please wait a few minutes before you try again.', status: 'fail' };
    for (const [status, extra] of [[400, {}], [401, { require_login: true }], [200, {}]] as const) {
      let sent = 0;
      const { run, engine } = setup({
        intercept: async (_url, init, next) => {
          if (!String(init?.body).includes('Unsend')) return next();
          return ++sent > 1 ? new Response(JSON.stringify({ ...body, ...extra }), { status }) : next();
        },
      });
      await run();
      expect(engine.stats.haltReason).toBe('blocked');
      expect(sent).toBe(2);
    }
    expect(graphFailure({ spam: true, message: 'x' })?.kind).toBe('blocked');
    // Too vague to stop a whole run.
    expect(graphFailure({ errors: [{ message: 'Try again later' }] })?.kind).toBe('fail');
  });

  it('gives up quickly when the conversation cannot be opened any more', async () => {
    let cut = false;
    const { run, records, direct, waits } = setup({
      intercept: (_url, _init, next) => (cut ? Promise.reject(new TypeError('Failed to fetch')) : next()),
    });
    await run({ dryRun: true });
    cut = true;
    waits.length = 0;
    const job = await run({}, { items: records.map(toItem), verify: true, chosen: true });
    expect(job.status).toBe('failed');
    expect(direct.unsendCalls).toBe(0);
    expect(waits.reduce((a, b) => a + b, 0)).toBeLessThan(5 * 60_000);
  });

  it('checks an old message where it was, not from the top of a long conversation', async () => {
    const { run, direct, records, bodies } = setup();
    direct.addThread('5001', ['vieux'], () => Array.from({ length: 1000 }, (_, i) => direct.message({ text: `m${i}`, time: 1_700_000_000_000 - i * 1000 })));
    await run({ dryRun: true }, { threadId: '5001' });
    expect(records).toHaveLength(1000);
    bodies.length = 0;
    const job = await run({}, { threadId: '5001', items: [toItem(records[990])], verify: true, chosen: true });
    expect(job).toMatchObject({ status: 'done', done: 1 });
    expect(bodies.length).toBeLessThan(8);
  });

  it('keeps the real total of a job cut short', async () => {
    const { run, thread } = setup({ direct: { onUnsend: () => 'refuse' } });
    const total = unsendable(thread()).length;
    const job = await run();
    expect(job).toMatchObject({ status: 'failed', failed: 3, total });
  });
});
