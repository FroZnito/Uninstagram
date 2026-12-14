import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDirect, type FakeMessage, type FakeThread } from '../dev/fakeDirect';
import { createFakeInstagram } from '../dev/fakeInstagram';
import { mountMessenger, type MessengerOptions } from '../dev/fakeMessenger';
import { InstagramApi } from '../src/core/api';
import { createDmDriver, type DmListing, type PageHooks } from '../src/core/dms';
import { CleanEngine, createJob, type EngineOptions, type Job } from '../src/core/engine';
import { defaultFilter } from '../src/core/filters';
import type { Item, ItemRecord } from '../src/core/types';
import { createPageDmDriver } from '../src/platform/dmPage';
import { openDom } from './dom';

let dom: ReturnType<typeof openDom> | null = null;
beforeEach(() => void vi.useFakeTimers({ now: new Date('2026-12-14T10:00:00Z') }));
afterEach(() => {
  dom?.close();
  dom = null;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const ME = { pk: '7000000001', username: 'moi.demo', full_name: 'Moi' };
const HOUR = 3_600_000;

type Direct = ReturnType<typeof createFakeDirect>;
interface Setup extends Partial<MessengerOptions> {
  frame?: number;
  messages?: (d: Direct, t: FakeThread) => FakeMessage[];
  people?: string[];
  hooks?: Partial<PageHooks>;
}

const chat = (n: number, text = (i: number) => `message ${i}`) => (d: Direct, t: FakeThread) =>
  Array.from({ length: n }, (_, i) => d.message({ mine: i % 3 !== 0, from: t.users[i % t.users.length], text: text(i), time: Date.now() - (n - i) * HOUR }));

function setup({ frame, messages = chat(30), people = ['tom_travel'], hooks, ...page }: Setup = {}) {
  dom = openDom({ frame, path: '/direct/t/1001/' });
  const direct = createFakeDirect(ME);
  const thread = direct.addThread('1001', people, t => messages(direct, t));
  const messenger = mountMessenger(dom.main, thread, { me: ME, unsend: () => true, ...page });
  const logs: string[] = [];
  const records: ItemRecord[] = [];
  const returned: string[] = [];
  const listings: DmListing[] = [];
  // As in the real window: Instagram refuses its operations, and the open page takes over.
  const refusing = createFakeInstagram({ latency: 0, rateLimitEvery: 0, flakyEvery: 0, direct: 'down' });
  const api = new InstagramApi({
    getCsrf: () => 'x', getBloksTokens: async () => ({ dtsg: 'a', lsd: 'b', bkv: 'c' }), fetch: refusing.fetch as typeof fetch,
  });
  const engine: CleanEngine = new CleanEngine(() => createDmDriver({
    api, gate: () => engine.checkpoint(), meId: () => ME.pk, filter: defaultFilter, log: (_, key) => void logs.push(key), onListing: (_job, l) => void listings.push(l),
    pageDriver: (_job, given) => createPageDmDriver({ ...given, ...hooks }),
  }), {
    onLog: (_, key) => logs.push(key), onRecord: r => records.push(r), onReturned: key => returned.push(key),
  });
  const run = async (over: Partial<EngineOptions> = {}, items?: Item[], during?: (job: Job) => void, jobOver: Partial<Job> = {}) => {
    const job = { ...createJob({ category: 'dms', label: 'dms', threadId: '1001', ...(items && { items, chosen: true, verify: true }) }, `j${Math.random()}`), ...jobOver };
    let over_ = false;
    void engine.run([job], {
      filter: defaultFilter(), dryRun: false, listDelay: 2500, actionDelay: 3500, adaptive: true, maxAttempts: 3, cooldownEvery: 0, cooldownMs: 0, maxPasses: 3, ...over,
    }).finally(() => (over_ = true));
    const limit = Date.now() + 4 * HOUR;
    while (!over_) {
      if (Date.now() > limit) throw new Error('Never ends');
      await vi.advanceTimersByTimeAsync(50);
      during?.(job);
    }
    return job;
  };
  const items = () => records.filter(r => r.status === 'matched').map((r): Item => ({ ...r, timestamp: r.timestamp ? Date.parse(r.timestamp) : null }));
  const preview = async () => {
    records.length = 0;
    const job = await run({ dryRun: true });
    return { job, items: items() };
  };
  const mine = () => thread.messages.filter(m => m.senderId === ME.pk);
  const others = () => thread.messages.filter(m => m.senderId !== ME.pk).length;
  return { dom, direct, thread, messenger, engine, run, preview, logs, records, returned, listings, mine, others };
}

const key = (m: FakeMessage) => `dm-${m.id}`;

describe('reading the open conversation', () => {
  it('finds each of your messages, with its date and its whole text', async () => {
    const s = setup({
      messages: (d, t) => [
        ...chat(50, i => ['ok', 'mdr', '@tom regarde ça'][i % 3])(d, t),
        d.message({ typename: 'SlideMessageAdminText', text: 'You named the group', time: Date.now() - 5 * HOUR - 1 }),
        d.message({ typename: 'SlideMessageRavenImageContent', contentType: 'RAVEN_IMAGE', text: null, time: Date.now() - 6 * HOUR - 1 }),
        d.message({ typename: 'SlideMessageImageContent', contentType: 'IMAGES', text: null, time: Date.now() - 7 * HOUR - 1 }),
      ],
    });
    const { items } = await s.preview();
    const expected = s.mine().filter(m => !/Admin|Raven/.test(m.typename));
    expect(items.map(i => i.key).sort()).toEqual(expected.map(key).sort());
    for (const it of items) {
      const m = expected.find(x => key(x) === it.key)!;
      expect(it.timestamp).toBe(m.time);
      if (m.text) expect(it.text).toBe(m.text);
      else expect(it.kind).toBe('photo');
    }
    expect(s.listings.at(-1)).toMatchObject({ complete: true, source: 'page', mine: expected.length, hidden: 1, unclear: 0, read: 52 });
    expect(s.messenger.confirmed).toEqual([]);
  });

  it('reads everything when the conversation is open on an old message', async () => {
    const s = setup({ messages: chat(90), openAt: 30 });
    expect((await s.preview()).items).toHaveLength(s.mine().length);
  });

  it('copes with a window drawn once a second', async () => {
    const s = setup({ messages: chat(50), frame: 900 });
    expect((await s.preview()).items).toHaveLength(s.mine().length);
    expect(s.listings.at(-1)!.complete).toBe(true);
  });

  it('waits in a hidden tab instead of reading a frozen page', async () => {
    const s = setup({ messages: chat(50) });
    s.dom.doc.hidden = true;
    setTimeout(() => (s.dom.doc.hidden = false), 60_000);
    expect((await s.preview()).items).toHaveLength(s.mine().length);
    expect(s.logs.filter(l => l === 'log.dmHidden')).toHaveLength(1);
  });

  it.each([
    // It may happen while a message is looked at, between two of them, or while older ones load.
    ['the list jumps to an old message', 50, [300, 1300, 1900, 2600]],
    ['the list jumps to an old message', 900, [700, 1000, 1300, 1600, 1900, 2200, 2500, 2800, 4000, 7300]],
    ['some messages are removed', 50, [1300, 1900, 2600]],
    ['some messages are removed', 900, [2800, 4000, 7300]],
    ['all those on screen are removed', 50, [840, 1230]],
    ['a new message comes in', 50, [300, 1300, 2600]],
  ])('misses nothing when %s while it reads (a frame every %i ms)', async (what, frame, moments) => {
    for (const at of moments) {
      const s = setup({ messages: chat(90), frame });
      setTimeout(() => {
        const list = [...s.thread.messages].sort((a, z) => a.time - z.time);
        if (what.startsWith('the list')) return s.messenger.jumpTo(15);
        if (what.startsWith('some')) s.thread.messages = list.filter((_, i) => i % 5 !== 2);
        else if (what.startsWith('all')) s.thread.messages = list.slice(0, -25);
        else s.thread.messages.push(s.direct.message({ mine: false, from: s.thread.users[0], text: 'coucou', time: Date.now() }));
        s.messenger.refresh();
      }, at);
      const { items } = await s.preview();
      const found = new Set(items.map(i => i.key));
      expect(items).toHaveLength(found.size);
      expect(s.mine().filter(m => !found.has(key(m)))).toEqual([]);
      expect(s.listings.at(-1)).toMatchObject({ complete: true, unclear: 0 });
      s.dom.close();
    }
  }, 20_000);

  it('says so when older messages never load', async () => {
    const s = setup({ messages: chat(60), stuckAfter: 2 });
    const { items } = await s.preview();
    expect(items.length).toBeLessThan(s.mine().length);
    expect(items.length).toBeGreaterThan(0);
    expect(s.listings.at(-1)!.complete).toBe(false);
    expect(s.logs).toContain('log.dmIncomplete');
  });

  it('stops at the start of the period', async () => {
    const s = setup({ messages: chat(90), hooks: { since: () => Date.now() - 10 * HOUR } });
    await s.preview();
    expect(s.listings.at(-1)).toMatchObject({ complete: true });
    expect(s.listings.at(-1)!.read).toBeLessThan(45);
  });

  it('stops there too when the list jumped far back, without reading all that is in between', async () => {
    const start = Date.now() - 40 * HOUR;
    const s = setup({ messages: chat(300), hooks: { since: () => start } });
    setTimeout(() => s.messenger.jumpTo(15), 900);
    const from = Date.now();
    const { items } = await s.preview();
    const found = new Set(items.map(i => i.key));
    expect(s.mine().filter(m => m.time > start && !found.has(key(m)))).toEqual([]);
    expect(s.listings.at(-1)).toMatchObject({ complete: true });
    expect(s.listings.at(-1)!.read).toBeLessThan(80);
    expect(Date.now() - from).toBeLessThan(25_000);
  });

  it('refuses a page whose messages can’t be identified', async () => {
    const s = setup({ react: 'none' });
    const job = await s.run();
    expect(job.status).toBe('failed');
    expect(job.error).toContain('drift');
    expect(s.messenger.confirmed).toEqual([]);
  });
});

describe('unsending from the open conversation', () => {
  it('removes all your messages and nothing else', async () => {
    const s = setup({ messages: chat(50, () => 'ok') });
    const [mine, others] = [s.mine().map(m => m.id), s.others()];
    const job = await s.run();
    expect(job).toMatchObject({ status: 'done', done: mine.length, failed: 0 });
    expect(s.mine()).toEqual([]);
    expect(s.others()).toBe(others);
    expect([...s.messenger.confirmed].sort()).toEqual([...mine].sort());
  });

  it('works in a group, and in a language it does not know', async () => {
    const s = setup({
      people: ['a.lice', 'bob', 'carl'], messages: chat(24),
      words: { options: 'Katso lisää vaihtoehtoja', forward: 'Välitä', copy: 'Kopioi', report: 'Ilmoita', unsend: 'Peruuta lähetys', cancel: 'Takaisin' },
    });
    const others = s.others();
    expect(await s.run()).toMatchObject({ status: 'done', failed: 0 });
    expect(s.mine()).toEqual([]);
    expect(s.others()).toBe(others);
  });

  it('does not take a menu of two entries for a confirmation', async () => {
    const s = setup({ messages: chat(9), shortMenu: true, dialogMs: 600, words: { unsend: 'Peruuta lähetys', cancel: 'Takaisin' } });
    const total = s.mine().length;
    expect(await s.run()).toMatchObject({ status: 'done', done: total, failed: 0 });
    expect(s.messenger.confirmed).toHaveLength(total);
  });

  it('leaves alone the other windows of the page', async () => {
    const s = setup({ messages: chat(9) });
    const window = document.createElement('div');
    window.setAttribute('role', 'dialog');
    window.textContent = 'Notifications';
    document.body.append(window);
    let escapes = 0;
    document.addEventListener('keydown', () => void escapes++);
    const asked: HTMLElement[] = [];
    for (const el of s.dom.main.querySelectorAll<HTMLElement>('.dm-more')) el.addEventListener('click', () => asked.push(el));
    expect(await s.run()).toMatchObject({ status: 'done', failed: 0 });
    expect(asked.length).toBeGreaterThan(0);
    expect(escapes).toBe(0);
  });

  it('only removes the chosen ones among identical messages', async () => {
    const s = setup({ messages: chat(40, () => 'ok') });
    const { items } = await s.preview();
    const chosen = items.filter((_, i) => i % 4 === 1);
    const kept = s.mine().filter(m => !chosen.some(c => c.key === key(m))).map(m => m.id);
    expect(await s.run({}, chosen)).toMatchObject({ status: 'done', done: chosen.length, failed: 0 });
    expect(s.mine().map(m => m.id)).toEqual(kept);
  });

  it('leaves alone what you send meanwhile', async () => {
    const s = setup({ messages: chat(12, () => 'ok') });
    let sent: FakeMessage | null = null;
    await s.run({}, undefined, job => {
      if (sent || job.done < 3) return;
      sent = s.direct.message({ text: 'ok', time: Date.now() });
      s.thread.messages.unshift(sent);
      s.messenger.refresh();
    });
    expect(s.mine().map(m => m.id)).toEqual([sent!.id]);
  });

  it('counts a message that comes back as failed, even seconds later', async () => {
    let kept = '';
    const s = setup({ messages: chat(18), unsendMs: 5000, unsend: id => id !== kept });
    kept = s.mine()[3].id;
    const total = s.mine().length;
    const job = await s.run();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(s.mine().map(m => m.id)).toEqual([kept]);
    expect(job).toMatchObject({ done: total - 1, failed: 1 });
    expect(s.returned).toContain(`dm-${kept}`);
  });

  it('does not miss a refusal of the very last message', async () => {
    let last = '';
    const s = setup({ messages: chat(9), unsendMs: 4000, unsend: id => id !== last });
    last = s.mine().at(-1)!.id;
    const total = s.mine().length;
    expect(await s.run()).toMatchObject({ done: total - 1, failed: 1 });
    expect(s.messenger.confirmed.at(-1)).toBe(last);
  });

  it('stops after a few refusals', async () => {
    const s = setup({ messages: chat(60), unsend: () => false });
    const total = s.mine().length;
    const job = await s.run();
    expect(job).toMatchObject({ status: 'failed', done: 0 });
    expect(s.messenger.confirmed.length).toBeLessThanOrEqual(4);
    expect(s.mine()).toHaveLength(total);
    expect(s.logs).toContain('log.dmStopped');
  });

  it('never confirms a removal that does not say which message it is about', async () => {
    const s = setup({ react: 'vague' });
    const job = await s.run();
    expect(job.status).toBe('failed');
    expect(s.messenger.confirmed).toEqual([]);
  });

  it('never confirms the removal of another message than the one it asked for', async () => {
    const s = setup({ messages: chat(12, () => 'ok'), swap: m => s.mine().find(x => x.id !== m.id)! });
    const job = await s.run();
    expect(job).toMatchObject({ status: 'failed', done: 0 });
    expect(s.messenger.confirmed).toEqual([]);
  });

  it('stops as soon as you open another conversation', async () => {
    const s = setup({ messages: chat(30) });
    const job = await s.run({}, undefined, j => {
      if (j.done === 3) s.dom.location.pathname = '/direct/t/1002/';
    });
    expect(job.status).toBe('failed');
    expect(job.error).toContain('no longer open');
    expect(s.messenger.confirmed.length).toBeLessThanOrEqual(4);
  });

  it('skips what was removed elsewhere meanwhile', async () => {
    const s = setup({ messages: chat(30) });
    const { items } = await s.preview();
    s.thread.messages = s.thread.messages.filter(m => key(m) !== items[2].key);
    s.messenger.refresh();
    expect(await s.run({}, items)).toMatchObject({ status: 'done', done: items.length - 1, skipped: 1, failed: 0 });
  });

  it('never touches someone else’s message, even if asked to', async () => {
    const s = setup({ messages: chat(12) });
    const { items } = await s.preview();
    const theirs = s.thread.messages.find(m => m.senderId !== ME.pk)!;
    await s.run({}, [{ ...items[0], key: key(theirs) }]);
    expect(s.messenger.confirmed).toEqual([]);
  });

  it('still works with the menus of older versions, and with slow ones', async () => {
    for (const opts of [{ oldMenu: true }, { menuMs: 3000, dialogMs: 2500 }]) {
      const s = setup({ messages: chat(12), ...opts });
      expect(await s.run()).toMatchObject({ status: 'done', failed: 0 });
      expect(s.mine()).toEqual([]);
      s.dom.close();
    }
  });

  it.each([[400, 1000], [900, 500], [1100, 300], [1500, 300], [1500, 800], [400, 3000], [1500, 3000], [4000, 3000]])(
    'is not fooled by a removed message seen again for a moment (answer %i ms, update %i ms later)', async (unsendMs, deltaMs) => {
      const s = setup({ messages: chat(24), unsendMs, deltaMs });
      const total = s.mine().length;
      expect(await s.run()).toMatchObject({ status: 'done', done: total, failed: 0 });
      expect(s.mine()).toEqual([]);
      expect(s.messenger.confirmed).toHaveLength(total);
      s.dom.close();
    });

  it('counts late refusals even without any verification pass', async () => {
    const refused = new Set<string>();
    const s = setup({ messages: chat(18), unsendMs: 1500, unsend: id => !refused.has(id) });
    for (const m of s.mine().slice(0, 2)) refused.add(m.id);
    const total = s.mine().length;
    expect(await s.run({ maxPasses: 1 })).toMatchObject({ done: total - 2, failed: 2 });
  });

  it('counts right when it stops because everything is refused, seconds later', async () => {
    const s = setup({ messages: chat(60), unsendMs: 1500, unsend: () => false });
    const job = await s.run();
    expect(job).toMatchObject({ status: 'failed', done: 0, failed: s.messenger.confirmed.length });
    expect(s.messenger.confirmed.length).toBeLessThanOrEqual(8);
  });

  it.each([0, 60, 150, 260, 400, 700, 1100])('never confirms something else that opens meanwhile (%i ms after the menu is asked for)', async after => {
    for (const stubborn of [false, true]) {
      const s = setup({ messages: chat(9), dialogMs: 600 });
      const button = s.dom.main.querySelector<HTMLElement>('.dm-more')!;
      let asked = false;
      (button.closest('.dm-row') as HTMLElement).addEventListener('click', () => {
        if (!asked) setTimeout(() => s.messenger.openDeleteChat(stubborn), after);
        asked = true;
      });
      for (const el of s.dom.main.querySelectorAll<HTMLElement>('.dm-row')) {
        el.addEventListener('click', () => {
          if (!asked) setTimeout(() => s.messenger.openDeleteChat(stubborn), after);
          asked = true;
        });
      }
      await s.run();
      expect(asked).toBe(true);
      expect(s.messenger.chatDeleted).toBe(false);
      s.dom.close();
    }
  });

  it('stops at once when the page gives nothing older any more', async () => {
    const s = setup({ messages: chat(90) });
    const { items } = await s.preview();
    s.dom.close();
    const t = setup({ messages: chat(90), stuckAfter: 2 });
    const started = Date.now();
    const newestFirst = t.mine().sort((a, z) => z.time - a.time);
    const job = await t.run({}, newestFirst.map((m, i) => ({ ...items[i], key: key(m) })));
    expect(job.status).toBe('failed');
    expect(job.error).toContain('no longer loads');
    expect(job.failed).toBe(0);
    expect(job.done).toBeGreaterThan(10);
    expect(Date.now() - started).toBeLessThan(10 * 60_000);
  });

  it('finds the messages left after the list jumped to an old one', async () => {
    const s = setup({ messages: chat(75) });
    const { items } = await s.preview();
    let jumped = false;
    const job = await s.run({}, items, j => {
      if (jumped || j.done < 5) return;
      jumped = true;
      s.messenger.jumpTo(20);
    });
    expect(job).toMatchObject({ status: 'done', done: items.length, skipped: 0, failed: 0 });
    expect(s.mine()).toEqual([]);
  }, 20_000);

  it.each([0, 1000])('counts the message being removed when you stop (redrawn after %i ms)', async leaveMs => {
    const s = setup({ messages: chat(30), leaveMs });
    const before = s.messenger.confirmed;
    await s.run({}, undefined, () => {
      if (before.length === 4) s.engine.stop();
    });
    expect(before).toHaveLength(4);
    expect(s.engine.stats.done).toBe(4);
    expect(s.records.map(r => r.key).sort()).toEqual(before.map(id => `dm-${id}`).sort());
  });

  it('counts as failed what is refused after you stop', async () => {
    const refused = new Set<string>();
    const s = setup({ messages: chat(30), unsendMs: 1500, unsend: id => !refused.has(id) });
    const newestFirst = s.mine().sort((a, z) => z.time - a.time);
    refused.add(newestFirst[3].id);
    const job = await s.run({}, undefined, () => {
      if (s.messenger.confirmed.length === 4) s.engine.stop();
    });
    expect(s.messenger.confirmed).toHaveLength(4);
    expect(job).toMatchObject({ status: 'stopped', done: 3, failed: 1 });
    expect(s.returned).toEqual([key(newestFirst[3])]);
  });

  it('leaves alone what you sent since the cleanup began', async () => {
    const s = setup({ messages: chat(30) });
    // Other categories took five hours, at a message an hour.
    const startedAt = Date.now() - 5.5 * HOUR;
    const since = s.mine().filter(m => m.time > startedAt);
    const before = s.mine().length;
    expect(since.length).toBeGreaterThan(1);
    const job = await s.run({}, undefined, undefined, { startedAt, resumed: true });
    expect(job).toMatchObject({ status: 'done', done: before - since.length, failed: 0 });
    expect(s.mine()).toEqual(since);
  });

  it.each([0, 1000, 2500])('counts right when you stop %i ms after it stopped by itself', async after => {
    const s = setup({ messages: chat(60), unsendMs: 2500, unsend: () => false });
    let at = 0;
    const job = await s.run({}, undefined, () => {
      if (!at && s.logs.includes('log.dmStopped')) at = Date.now();
      if (at && Date.now() >= at + after) s.engine.stop();
    });
    expect(job.done).toBe(0);
    expect(job.failed).toBe(s.messenger.confirmed.length);
    // "Stop" never takes long.
    expect(Date.now() - at).toBeLessThan(15_000);
  });

  it.each([200, 900, 2000])('counts right when you stop %i ms after the list jumped', async after => {
    const s = setup({ messages: chat(90), unsendMs: 2500, unsend: () => false });
    let at = 0;
    const job = await s.run({}, undefined, () => {
      if (!at && s.messenger.confirmed.length === 2) {
        at = Date.now();
        s.messenger.jumpTo(10);
      }
      if (at && Date.now() >= at + after) s.engine.stop();
    });
    expect(job).toMatchObject({ status: 'stopped', done: 0, failed: s.messenger.confirmed.length });
    expect(Date.now() - at).toBeLessThan(22_000);
  });

  it.each([0, 1500, 4000, 6000])('sees a late refusal even when the list jumps to a recent message at the end (%i ms later)', async after => {
    const refused = new Set<string>();
    const s = setup({ messages: chat(90), unsendMs: 3000, unsend: id => !refused.has(id) });
    const chosen = (await s.preview()).items.slice(20, 24);
    refused.add(chosen[3].key.slice(3));
    let at = 0;
    const job = await s.run({}, chosen, () => {
      if (!at && s.messenger.confirmed.length === 4) at = Date.now();
      // What is around the last messages: those just removed are above, and no longer loaded.
      if (at > 0 && Date.now() >= at + after) {
        at = -1;
        s.messenger.jumpTo(s.thread.messages.length - 2);
      }
    });
    expect(at).toBe(-1);
    expect(job).toMatchObject({ done: 3, failed: 1 });
  });

  it('says so when there was no time left to check the last messages', async () => {
    const refused = new Set<string>();
    const s = setup({ messages: chat(200), loadMs: 3000, unsendMs: 2500, unsend: id => !refused.has(id) });
    const chosen = (await s.preview()).items.slice(0, 20);
    refused.add(chosen[3].key.slice(3));
    let stopped = 0;
    await s.run({}, chosen, job => {
      if (stopped || job.done !== 4) return;
      stopped = Date.now();
      s.messenger.jumpTo(10);
      s.engine.stop();
    });
    expect(Date.now() - stopped).toBeLessThan(22_000);
    expect(s.logs).toContain('log.dmUnchecked');
  });

  it('does not lose a minute per message once the page no longer gives its newer messages', async () => {
    const s = setup({ messages: chat(60), stuckAfter: 3 });
    const start = Date.now();
    let jumped = false;
    const job = await s.run({}, undefined, () => {
      if (!jumped && s.messenger.confirmed.length === 5) {
        jumped = true;
        s.messenger.jumpTo(10);
      }
    });
    expect(job.done).toBeGreaterThan(20);
    expect(job.failed).toBe(s.mine().length);
    expect(Date.now() - start).toBeLessThan(240_000);
  });

  it('reads the others when the newest message is removed just before it is read', async () => {
    const s = setup({ messages: chat(15) });
    const { thread, messenger } = s;
    setTimeout(() => ((document as { hidden: boolean }).hidden = true), 0);
    setTimeout(() => {
      thread.messages = [...thread.messages].sort((a, z) => a.time - z.time).slice(0, -1);
      messenger.refresh();
    }, 10_000);
    setTimeout(() => ((document as { hidden: boolean }).hidden = false), 20_000);
    const job = await s.run();
    expect(job.status).toBe('done');
    expect(s.mine()).toEqual([]);
    expect(s.listings.at(-1)).toMatchObject({ read: 14, complete: true });
  });

  it('sees a late refusal even after the list jumped to an old message', async () => {
    for (const unsendMs of [3000, 4500]) for (let at = 11_000; at <= 21_000; at += 1000) {
      const refused = new Set<string>();
      const s = setup({ messages: chat(70), unsendMs, unsend: id => !refused.has(id) });
      const chosen = (await s.preview()).items.slice(0, 8);
      refused.add(chosen[3].key.slice(3));
      setTimeout(() => s.messenger.jumpTo(20), at);
      const job = await s.run({}, chosen);
      expect([unsendMs, at, job.done, job.failed]).toEqual([unsendMs, at, 7, 1]);
      s.dom.close();
    }
  }, 60_000);

  it('stays quick: about 20 a minute, menu and checks included', async () => {
    const s = setup({ messages: chat(60) });
    const { items } = await s.preview();
    const started = Date.now();
    const job = await s.run({}, items);
    const perMinute = job.done / ((Date.now() - started) / 60_000);
    expect(perMinute).toBeGreaterThan(15);
    expect(perMinute).toBeLessThan(30);
  });
});
