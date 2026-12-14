import { effect } from '@preact/signals';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EngineStats, Job } from '../src/core/engine';
import type { Item } from '../src/core/types';
import { browser, finish, type Tab } from './tabs';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const ME = '7000000001';
const likeItem = (key: string, over: Partial<Item> = {}): Item =>
  ({ key, category: 'likes', mediaId: key, text: '', owner: 'x', timestamp: 1, url: null, thumb: null, kind: 'photo', ...over });

/** Cleans a picked list, as the results page would. */
function clean({ controller }: Tab, items: Item[]) {
  const built = controller.buildFilter();
  if ('error' in built) throw new Error();
  return controller.runJobs({
    targets: [{ category: items[0].category, label: 'liste', items, chosen: true }], kind: 'delete',
    options: controller.engineOptions(built, false), oldestFirst: false, account: ME,
  });
}

/** A rule on likes, due right away. */
async function withRule(tab: Tab, name = 'ménage') {
  tab.S.target.categories.value = ['likes'];
  tab.auto.createRule(name, 24);
  await vi.advanceTimersByTimeAsync(0);
  return tab.S.rules.value.at(-1)!.id;
}

describe('two Instagram tabs', () => {
  it('never clean at the same time', async () => {
    const b = browser();
    const [one, two] = [await b.open(), await b.open()];
    const id = await withRule(two);
    one.S.target.categories.value = ['comments'];
    const run = one.controller.startClean('delete');
    await finish(run, () => b.fake.state.deletedComments.size > 0);

    // Its turn is not lost either.
    await two.auto.runRule(id);
    expect(two.S.rules.value[0]).toMatchObject({ lastRunAt: null, lastResult: null });
    expect(two.toasts()).not.toContain(two.t('toast.busyElsewhere'));
    two.S.target.categories.value = ['saved'];
    await two.controller.startClean('delete');
    await two.auto.runRule(id, true);
    expect(two.toasts().filter(x => x === two.t('toast.busyElsewhere'))).toHaveLength(2);
    expect(two.sent.filter(r => r.method === 'POST')).toEqual([]);

    expect(await finish(run)).toBe(true);
    expect(b.held.size).toBe(0);
    await finish(two.auto.runRule(id));
    expect(b.fake.state.likes).toEqual([]);
    expect(two.S.rules.value[0].lastResult).toMatchObject({ stopped: false, failed: 0 });
  });

  it('run a rule once, even when both find it due', async () => {
    const b = browser();
    const one = await b.open();
    const id = await withRule(one);
    const two = await b.open();
    const seen = two.S.rules.value;
    await finish(one.auto.runRule(id));
    expect(one.S.rules.value[0].lastRunAt).not.toBeNull();
    // What the second tab last read is a little old.
    two.S.rules.value = seen;
    b.data.set('uninstagram:rules', JSON.stringify(one.S.rules.value));
    const before = two.sent.length;
    await two.auto.runRule(id);
    expect(two.sent.length).toBe(before);
  });

  it('only offer to resume what is really interrupted', async () => {
    const b = browser();
    const [one, two] = [await b.open(), await b.open()];
    const run = clean(one, [...b.fake.state.saved].map(pk => likeItem(pk, { category: 'saved' })));
    await finish(run, () => two.S.savedSession.value !== null);
    await vi.advanceTimersByTimeAsync(0);
    expect(two.S.run.elsewhere.value).toBe(true);
    const snapshot = two.S.savedSession.value!;

    one.controller.stop();
    await finish(run);
    await vi.advanceTimersByTimeAsync(5000);
    expect(two.S.savedSession.value).not.toBeNull();
    expect(two.S.run.elsewhere.value).toBe(false);

    expect(b.fake.state.saved.size).toBeGreaterThan(0);
    await finish(one.controller.resumeSession());
    expect(b.fake.state.saved.size).toBe(0);
    await vi.advanceTimersByTimeAsync(10);
    expect(two.S.savedSession.value).toBeNull();

    // Even if the news did not reach the second tab.
    two.S.sessions.value = { [ME]: snapshot };
    const before = two.sent.length;
    await two.controller.resumeSession();
    expect(two.sent.length).toBe(before);
    expect(two.toasts()).toContain(two.t('session.gone'));
  });

  it('keep the presets of each other', async () => {
    const b = browser();
    const [one, two] = [await b.open(), await b.open()];
    const names = (tab: Tab) => tab.S.presets.value.map(p => p.name);
    one.controller.savePreset('un');
    await vi.advanceTimersByTimeAsync(1000);
    two.controller.savePreset('deux');
    await vi.advanceTimersByTimeAsync(0);
    expect([names(one), names(two)]).toEqual([['un', 'deux'], ['un', 'deux']]);
    one.controller.deletePreset(one.S.presets.value[0].id);
    two.controller.savePreset('trois');
    await vi.advanceTimersByTimeAsync(0);
    expect(names(one)).toEqual(['deux', 'trois']);
  });
});

describe('when Instagram pushes back', () => {
  it('no rule starts after a cleanup of yours was blocked', async () => {
    const b = browser({ blockAfter: 1 });
    const tab = await b.open();
    await withRule(tab);
    tab.S.target.categories.value = ['saved'];
    await finish(tab.controller.startClean('delete'));
    expect(tab.S.run.stats.value.haltReason).toBe('blocked');
    expect(tab.S.settings.value.auto).toBe(false);
    expect(tab.toasts()).toContain(tab.t('auto.switchedOff'));
    tab.auto.startScheduler();
    await vi.advanceTimersByTimeAsync(300_000);
    expect(tab.S.rules.value[0].lastRunAt).toBeNull();
    // Getting the default speed back is no reason to start them again.
    tab.S.resetSettings();
    expect(tab.S.settings.value).toEqual({ ...tab.S.defaultSettings, auto: false });
  });
});

describe('a cleanup that starts', () => {
  it('never shows the figures of the preview before it', async () => {
    const b = browser();
    const tab = await b.open();
    tab.S.target.categories.value = ['saved'];
    await finish(tab.controller.startClean('preview'));
    expect(tab.S.run.stats.value.matched).toBeGreaterThan(0);
    const seen: string[] = [];
    const stop = effect(() => {
      if (tab.S.ui.wipeView.value === 'run') seen.push(`${tab.S.run.status.value} ${tab.S.run.stats.value.matched} ${tab.S.run.jobs.value[0]?.status}`);
    });
    await finish(clean(tab, [...b.fake.state.saved].map(pk => likeItem(pk, { category: 'saved' }))));
    stop();
    expect(seen[0]).toBe('running 0 pending');
  });
});

describe('resuming', () => {
  /** Stops a cleanup of yours as soon as `until`, then says what is kept of it. */
  async function cut(tab: Tab, run: Promise<unknown>, until: () => boolean) {
    await finish(run, until);
    tab.controller.stop();
    await finish(run);
    return tab.S.savedSession.value!;
  }

  it('asks first when a list without dates has to be read again', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    S.target.categories.value = ['saved'];
    const snapshot = await cut(tab, controller.startClean('delete'), () => b.fake.state.saved.size <= 20);
    expect(controller.relisted(snapshot)).toEqual([]);
    // Stopped before the list was read to its end, or too long to be kept.
    const [job] = snapshot.jobs;
    S.saveSession(ME, { ...snapshot, jobs: [{ ...job, target: { ...job.target, items: undefined } }] });
    expect(controller.relisted(S.savedSession.value!)).toEqual([job.target.label]);
    const left = b.fake.state.saved.size;
    for (const ok of [false, true]) {
      const run = controller.resumeSession();
      await vi.advanceTimersByTimeAsync(10);
      expect(S.confirmDialog.value).toMatchObject({ categories: ['saved'], relists: [job.target.label], forgets: 0, count: null });
      expect(b.fake.state.saved.size).toBe(left);
      S.confirmDialog.value!.resolve(ok);
      expect(await finish(run)).toBe(true);
    }
    expect(b.fake.state.saved.size).toBe(0);
  });

  it('finds again the items whose text is filtered on its end', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    S.filter.value = { ...S.filter.value, content: 'fin' };
    const text = `${'x'.repeat(300)} fin`;
    // Not enough room for all: better fewer of them than items the filter would no longer recognise.
    b.shared.quota = 60_000;
    const items = Array.from({ length: 300 }, (_, i) => likeItem(String(9_000_000 + i), { text }));
    const snapshot = await cut(tab, clean(tab, items), () => S.run.stats.value.scanned > 50);
    const kept = snapshot.jobs[0].target.items!;
    expect(kept[0].text).toBe(text);
    expect(snapshot.dropped).toBeGreaterThan(0);
    await finish(controller.resumeSession());
    expect(S.run.stats.value).toMatchObject({ skipped: 0, processed: kept.length });
  });

  it.each([
    ['before the check', (pass: number, left: number) => pass < 2 && left === 45],
    ['during the check', (pass: number) => pass === 2],
  ])('checks again what was cleaned just before (stopped %s)', async (_name, until) => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    S.updateSettings({ maxPasses: 2 });
    const all = [...b.fake.state.likes];
    const others = Array.from({ length: 45 }, (_, i) => ({ ...all[0], pk: `5000${i}` }));
    b.fake.state.likes.push(...others);
    const items = all.map(l => likeItem(`${l.pk}_${l.ownerPk}`, { mediaId: l.pk }));
    const built = controller.buildFilter();
    if ('error' in built) throw new Error();
    const run = controller.runJobs({
      targets: [{ category: 'likes', label: 'liste', items, chosen: true, verify: true }], kind: 'delete',
      options: controller.engineOptions(built, false), oldestFirst: false, account: ME,
    });
    // Everything was done: only the check is left.
    const snapshot = await cut(tab, run, () => until(controller.engine.jobs[0]?.pass ?? 1, b.fake.state.likes.length));
    expect(snapshot.jobs[0].target.items).toEqual([]);
    expect(snapshot.jobs[0].toCheck).toHaveLength(all.length);
    b.fake.state.likes.push(all[3]);
    await finish(controller.resumeSession());
    expect(b.fake.state.likes.map(l => l.pk)).toEqual(others.map(l => l.pk));
    expect(S.run.stats.value).toMatchObject({ done: 1, failed: 0 });
    expect(S.savedSession.value).toBeNull();
  });

  it('keeps what is left to do rather than the names to check when the storage is nearly full', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    S.updateSettings({ maxPasses: 2, listDelay: 0, actionDelay: 10 });
    const { likes } = b.fake.state;
    const [model] = likes;
    likes.length = 0;
    for (let i = 0; i < 3000; i++) likes.push({ ...model, pk: String(6_000_000 + i), likedAt: Date.now() - (i + 1) * 60_000 });
    const items = likes.map(l => likeItem(`${l.pk}_${l.ownerPk}`, { mediaId: l.pk }));
    const built = controller.buildFilter();
    if ('error' in built) throw new Error();
    const run = controller.runJobs({
      targets: [{ category: 'likes', label: 'liste', items, chosen: true, verify: true }], kind: 'delete',
      options: controller.engineOptions(built, false), oldestFirst: false, account: ME,
    });
    // Room for the items that are left, and for some of the names only.
    const snapshot = await cut(tab, run, () => {
      if (S.run.stats.value.done >= 1500) b.shared.quota = 190_000;
      return S.run.stats.value.done >= 2000;
    });
    const left = items.length - S.run.stats.value.done;
    expect(snapshot.jobs[0].target.items).toHaveLength(left);
    expect(snapshot.dropped).toBe(0);
    expect(snapshot.unverified).toBeGreaterThan(0);
    expect(S.logs.items.map(e => e.key)).not.toContain('log.sessionTrimmed');
  }, 60_000);

  it('remembers that a list was not given in full, though it was finished before the interruption', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    const real = b.fake.fetch;
    let empty = 0;
    b.fake.fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
      (/feed\/saved/.test(String(input)) && /max_id/.test(String(input))
        ? new Response(JSON.stringify({ items: [], next_max_id: `e${++empty}`, more_available: true, status: 'ok' }))
        : real(input, init))) as typeof real;
    S.target.categories.value = ['saved', 'following'];
    const following = b.fake.state.following.size;
    await cut(tab, controller.startClean('delete'), () => b.fake.state.following.size <= following - 2);
    expect(S.logs.items.map(e => e.key)).toContain('log.listCut');
    await finish(controller.resumeSession());
    expect(b.fake.state.saved.size).toBeGreaterThan(0);
    expect(controller.runProblem()).toBe(tab.t('run.partial'));
  });

  it('remembers that a list was not given in full', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    const real = b.fake.fetch;
    let empty = 0;
    b.fake.fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
      // One page, then empty ones that always point to another.
      (/feed\/saved/.test(String(input)) && /max_id/.test(String(input))
        ? new Response(JSON.stringify({ items: [], next_max_id: `e${++empty}`, more_available: true, status: 'ok' }))
        : real(input, init))) as typeof real;
    S.target.categories.value = ['saved'];
    const before = b.fake.state.saved.size;
    const snapshot = await cut(tab, controller.startClean('delete'), () => b.fake.state.saved.size <= before - 3);
    expect(snapshot.jobs[0].target.items!.length).toBeGreaterThan(0);
    await finish(controller.resumeSession());
    expect(b.fake.state.saved.size).toBe(before - 8);
    expect(controller.runProblem()).toBe(tab.t('run.partial'));
  });

  it('checks again the first items of a very large selection too', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    S.updateSettings({ maxPasses: 2, listDelay: 0, actionDelay: 10 });
    const { likes } = b.fake.state;
    const [model] = likes;
    likes.length = 0;
    for (let i = 0; i < 5400; i++) likes.push({ ...model, pk: String(6_000_000 + i), likedAt: Date.now() - (i + 1) * 60_000 });
    const items = likes.map(l => likeItem(`${l.pk}_${l.ownerPk}`, { mediaId: l.pk }));
    const first = likes[3];
    const built = controller.buildFilter();
    if ('error' in built) throw new Error();
    const run = controller.runJobs({
      targets: [{ category: 'likes', label: 'liste', items, chosen: true, verify: true }], kind: 'delete',
      options: controller.engineOptions(built, false), oldestFirst: false, account: ME,
    });
    const snapshot = await cut(tab, run, () => S.run.stats.value.done >= 5200);
    expect(snapshot.jobs[0].toCheck!.length).toBeGreaterThanOrEqual(5200);
    expect(snapshot.unverified).toBe(0);
    likes.push(first);
    await finish(controller.resumeSession());
    expect(likes).toEqual([]);
  }, 60_000);

  it('leaves alone what you liked or wrote since, and starts its figures from zero', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    S.target.categories.value = ['likes', 'comments'];
    const run = controller.startClean('delete');
    await finish(run, () => b.fake.state.deletedComments.size >= 20);
    controller.stop();
    await finish(run);
    const before = b.fake.state.deletedComments.size;

    await vi.advanceTimersByTimeAsync(3 * 86_400_000);
    const [post] = b.fake.state.posts;
    b.fake.state.likes.unshift({ ...b.fake.state.likes[0], pk: '999', likedAt: Date.now() - 3600_000 });
    b.fake.state.comments.unshift({ id: '17999999999999999', postId: post.pk, postCode: post.code, owner: 'lea.photo', text: 'récent', time: Date.now() - 3600_000, mine: true });
    await finish(controller.resumeSession());
    expect(b.fake.state.likes.map(l => l.pk)).toEqual(['999']);
    expect(b.fake.state.deletedComments.has('17999999999999999')).toBe(false);
    expect(S.run.stats.value.done).toBe(50 + b.fake.state.deletedComments.size - before);
    const { percentDone, ending } = await import('../src/ui/pages/WipePage');
    expect(percentDone(S.run.stats.value, S.run.status.value, S.run.jobs.value)).toBe(100);
    expect(ending(S.run.stats.value, S.run.jobs.value)).toBe('finished');
    expect(S.savedSession.value).toBeNull();
  });

  it('does not count what was already over', async () => {
    const b = browser();
    const { S, controller } = await b.open();
    S.target.categories.value = ['likes', 'saved'];
    const saved = b.fake.state.saved.size;
    const run = controller.startClean('delete');
    await finish(run, () => b.fake.state.saved.size <= saved - 3);
    controller.stop();
    await finish(run);
    expect(b.fake.state.likes).toEqual([]);
    const left = b.fake.state.saved.size;
    await finish(controller.resumeSession());
    expect(S.run.stats.value).toMatchObject({ done: left, total: left });
  });

  it('shows the figures of what is left only', async () => {
    const b = browser();
    const { S, controller, ...tab } = await b.open();
    const items = [...b.fake.state.saved].map(pk => likeItem(pk, { category: 'saved' }));
    const run = clean({ S, controller, ...tab }, items);
    await finish(run, () => S.run.stats.value.done >= 10);
    controller.stop();
    await finish(run);
    const left = b.fake.state.saved.size;
    expect(left).toBeGreaterThan(0);
    const seen: string[] = [];
    const stop = S.run.stats.subscribe(s => void (s.total !== null && seen.push(`${s.processed <= s.total}`)));
    await finish(controller.resumeSession());
    stop();
    expect(new Set(seen)).toEqual(new Set(['true']));
    expect(S.run.stats.value).toMatchObject({ processed: left, total: left });
  });

  it('keeps what fits when the storage is nearly full, and says what does not', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller, storage } = tab;
    const items = Array.from({ length: 4000 }, (_, i) => likeItem(String(9_000_000 + i), { text: 'x'.repeat(600), thumb: `https://scontent.cdninstagram.com/${'y'.repeat(500)}` }));
    b.shared.quota = 400_000;
    const run = clean(tab, items);
    await finish(run, () => S.run.stats.value.scanned > 50);
    controller.stop();
    await finish(run);
    const stored = storage.load<Record<string, { dropped: number; jobs: { target: { items: Item[] } }[] }>>('sessions', {})[ME];
    const kept = stored.jobs[0].target.items;
    expect(kept.length).toBeGreaterThan(400);
    expect(kept.length + stored.dropped).toBe(4000 - S.run.jobs.value[0].done - S.run.jobs.value[0].failed);
    expect(kept[0].thumb).toBeNull();
    expect(S.logs.items.some(l => l.key === 'log.sessionTrimmed')).toBe(true);
  });

  it('forgets an older cleanup rather than offering it in place of the last one', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    const items = Array.from({ length: 300 }, (_, i) => likeItem(String(9_000_000 + i)));
    for (const quota of [Infinity, 0]) {
      const run = clean(tab, items);
      await finish(run, () => S.run.stats.value.scanned > 50);
      b.shared.quota = quota || [...b.data].reduce((n, [k, v]) => (k === 'uninstagram:sessions' ? n : n + k.length + v.length), 100);
      controller.stop();
      await finish(run);
      expect(S.savedSession.value !== null).toBe(quota > 0);
    }
    expect(tab.toasts()).toContain(tab.t('session.notSaved'));
  });

  it('warns before another cleanup takes its place', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    const run = clean(tab, b.fake.state.likes.map(l => likeItem(l.pk)));
    await finish(run, () => b.fake.state.likes.length <= 25);
    controller.stop();
    await finish(run);
    S.updateSettings({ confirm: true });
    S.target.categories.value = ['saved'];
    void controller.startClean('delete');
    await vi.advanceTimersByTimeAsync(0);
    expect(S.confirmDialog.value?.forgets).toBe(1);
    S.confirmDialog.value!.resolve(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(S.savedSession.value).not.toBeNull();
    // Messages are never saved: they take no one's place.
    tab.location.pathname = '/direct/t/1001/';
    S.target.categories.value = ['dms'];
    void controller.startClean('delete');
    await vi.advanceTimersByTimeAsync(0);
    expect(S.confirmDialog.value?.forgets).toBe(0);
    S.confirmDialog.value!.resolve(false);
    await vi.advanceTimersByTimeAsync(0);
    S.updateSettings({ confirm: false });
    S.target.categories.value = ['saved'];
    const other = controller.startClean('delete');
    await vi.advanceTimersByTimeAsync(0);
    expect(tab.toasts()).toContain(tab.t('session.forgotten'));
    expect(await finish(other)).toBe(true);
  });
});

describe('automatic rules', () => {
  it('stay off once switched off, even when the storage is full', async () => {
    const b = browser();
    const tab = await b.open();
    const id = await withRule(tab);
    b.shared.quota = 0;
    tab.auto.toggleRule(id);
    tab.auto.startScheduler();
    await vi.advanceTimersByTimeAsync(300_000);
    expect(tab.S.rules.value[0]).toMatchObject({ enabled: false, lastRunAt: null });
    expect(b.fake.state.likes).toHaveLength(50);
    // Room again: what was decided is kept for good.
    b.shared.quota = Infinity;
    tab.auto.toggleRule(id);
    await vi.advanceTimersByTimeAsync(0);
    expect(tab.S.storedRules()[0].enabled).toBe(true);
    tab.auto.toggleRule(id);
    await vi.advanceTimersByTimeAsync(0);
    expect(JSON.parse(b.data.get('uninstagram:rules')!)[0].enabled).toBe(false);
  });

  it('show as running in the other tabs, and as stopped when they are cut short', async () => {
    const b = browser();
    const [one, two] = [await b.open(), await b.open()];
    const id = await withRule(one);
    const run = one.auto.runRule(id);
    await vi.advanceTimersByTimeAsync(50);
    expect(two.auto.runsElsewhere(two.S.rules.value[0])).toBe(true);
    // The page is closed: nothing more is noted.
    const cutShort = structuredClone(two.S.rules.value[0]);
    // A hidden tab may only be woken up once a minute.
    expect(two.auto.runsElsewhere(cutShort, Date.now() + 65_000)).toBe(true);
    expect(two.auto.runsElsewhere(cutShort, Date.now() + 120_000)).toBe(false);
    expect(cutShort.lastResult).toMatchObject({ stopped: true });
    expect(await finish(run)).toBe(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(two.auto.runsElsewhere(two.S.rules.value[0])).toBe(false);
  });

  it('say what they did even when the page is closed on the way', async () => {
    const b = browser();
    const tab = await b.open();
    const id = await withRule(tab);
    tab.S.updateSettings({ actionDelay: 4000 });
    const run = tab.auto.runRule(id);
    await finish(run, () => b.fake.state.likes.length < 50);
    const stored = () => tab.storage.load<{ lastResult: object }[]>('rules', [])[0].lastResult;
    expect(stored()).toMatchObject({ done: 0, stopped: true });
    await vi.advanceTimersByTimeAsync(10_000);
    if (b.fake.state.likes.length) expect(stored()).toMatchObject({ done: expect.any(Number), stopped: true });
    await finish(run);
    expect(stored()).toMatchObject({ done: 50, stopped: false });
  });

  it('keep their figures up to date while they run', async () => {
    const b = browser();
    const tab = await b.open();
    tab.S.target.categories.value = ['saved'];
    tab.auto.createRule('ménage', 24);
    tab.S.updateSettings({ speed: 'custom', actionDelay: 4000 });
    const run = tab.auto.runRule(tab.S.rules.value[0].id);
    await finish(run, () => tab.S.run.stats.value.done >= 5);
    const { lastResult } = tab.storage.load<{ lastResult: { done: number; stopped: boolean } }[]>('rules', [])[0];
    expect(lastResult.stopped).toBe(true);
    expect(lastResult.done).toBeGreaterThan(0);
    tab.controller.stop();
    await finish(run);
  });

  it('are told apart even with the same name', async () => {
    const b = browser();
    const tab = await b.open();
    const first = await withRule(tab, '');
    vi.setSystemTime(Date.now() + 10);
    const second = await withRule(tab, '');
    expect(first).not.toBe(second);
    const run = tab.auto.runRule(second);
    await finish(run, () => tab.S.run.status.value === 'running');
    expect(tab.S.run.rule.value?.id).toBe(second);
    await finish(run);
  });

  it('do not hide how your own cleanup ended', async () => {
    const b = browser();
    const tab = await b.open();
    const id = await withRule(tab);
    const { IgApiError } = await import('../src/core/api');
    const broken = vi.spyOn(tab.controller.engine as any, 'runJob').mockRejectedValue(new IgApiError('drift', 200, 'x'));
    tab.S.target.categories.value = ['saved'];
    await finish(tab.controller.startClean('delete'));
    broken.mockRestore();
    await finish(tab.auto.runRule(id));
    expect(tab.S.run.jobs.value[0]).toMatchObject({ status: 'done', target: { category: 'likes' } });
    expect(tab.S.run.last.value?.jobs[0]).toMatchObject({ status: 'failed', target: { category: 'saved' } });
    expect(tab.S.run.showRule.value).toBe(false);
  });
});

describe('what the window says', () => {
  it('says that another tab is at work before asking anything', async () => {
    const b = browser();
    const [one, two] = [await b.open(), await b.open()];
    one.S.target.categories.value = two.S.target.categories.value = ['saved'];
    const run = one.controller.startClean('delete');
    await finish(run, () => b.fake.state.saved.size <= 20);
    two.S.updateSettings({ confirm: true });
    await two.controller.startClean('delete');
    expect(two.S.confirmDialog.value).toBeNull();
    expect(two.toasts()).toContain(two.t('toast.busyElsewhere'));
    expect(two.toasts()).not.toContain(two.t('session.forgotten'));
    expect(await finish(run)).toBe(true);
    void two.controller.startClean('delete');
    await vi.advanceTimersByTimeAsync(0);
    expect(two.S.confirmDialog.value).not.toBeNull();
    two.S.confirmDialog.value!.resolve(false);
  });

  it('never gives a conversation the name of the one before the last', async () => {
    const b = browser();
    const tab = await b.open();
    tab.location.pathname = '/direct/t/1001/';
    tab.header.innerText = 'Alice';
    await vi.advanceTimersByTimeAsync(1000);
    expect(tab.S.ig.threadTitle.value).toBe('Alice');
    // Two quick clicks: the header has not changed yet.
    tab.location.pathname = '/direct/t/1002/';
    await vi.advanceTimersByTimeAsync(1000);
    tab.location.pathname = '/direct/t/1003/';
    await vi.advanceTimersByTimeAsync(1500);
    expect(tab.S.ig.threadTitle.value).toBeNull();
    tab.header.innerText = 'Chloé';
    await vi.advanceTimersByTimeAsync(1000);
    expect(tab.S.ig.threadTitle.value).toBe('Chloé');
  });

  it('never calls finished what Instagram refused, or did not show in full', async () => {
    const { ending } = await import('../src/ui/pages/WipePage');
    const { CleanEngine, createJob } = await import('../src/core/engine');
    const { shortfall } = await import('../src/ui/format');
    const { t } = await import('../src/i18n');
    const of = (stats: Partial<EngineStats>, job: Partial<Job>): [EngineStats, Job[]] =>
      [{ ...CleanEngine.emptyStats(), ...stats }, [{ ...createJob({ category: 'dms', label: 'x' }, '1'), status: 'done', ...job }]];
    expect(ending(...of({ done: 3, failed: 1 }, {}))).toBe('finished');
    expect(ending(...of({ failed: 4 }, {}))).toBe('incomplete');
    expect(shortfall(...of({ failed: 4 }, {}))).toBe(t('run.nothingDone', { n: '4' }));
    expect(ending(...of({ done: 3 }, { partial: true }))).toBe('incomplete');
    expect(shortfall(...of({ done: 3 }, { partial: true }))).toBe(t('run.partial'));
    expect(ending(...of({ done: 3 }, { partial: true, status: 'stopped' }))).toBe('stopped');
  });

  it('says when a conversation was only cleaned in part', async () => {
    for (const broken of [true, false]) {
      const b = browser();
      const tab = await b.open();
      const { S, controller } = tab;
      const thread = b.fake.state.direct.threads.find(x => x.key === '1001')!;
      thread.brokenPaging = broken;
      tab.location.pathname = '/direct/t/1001/';
      S.target.categories.value = ['dms'];
      for (const kind of ['preview', 'delete'] as const) {
        expect(await finish(controller.startClean(kind))).toBe(true);
        expect(S.run.jobs.value[0].status).toBe('done');
        expect(controller.runProblem()).toBe(broken ? tab.t('run.partial') : null);
      }
      expect(S.run.stats.value.done).toBeGreaterThan(0);
      const { ending } = await import('../src/ui/pages/WipePage');
      expect(ending(S.run.stats.value, S.run.jobs.value)).toBe(broken ? 'incomplete' : 'finished');
    }
  });

  it('says what becomes of each kind of item', async () => {
    const { consequences } = await import('../src/ui/App');
    expect(consequences({ categories: ['posts'], postAction: 'archive' })).toEqual(['confirm.archivedPosts']);
    expect(consequences({ categories: ['posts'], postAction: 'delete' })).toEqual(['confirm.irreversiblePosts']);
    expect(consequences({ categories: ['dms'], postAction: 'delete' })).toEqual(['confirm.irreversibleDms']);
    expect(consequences({ categories: ['likes', 'dms', 'posts'], postAction: 'archive' }))
      .toEqual(['confirm.irreversible', 'confirm.irreversibleDms', 'confirm.archivedPosts']);
  });

  it('names the conversation about to be cleaned, not the former one', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller } = tab;
    S.updateSettings({ confirm: true });
    S.target.categories.value = ['dms'];
    const asked = async () => {
      void controller.startClean('delete');
      await vi.advanceTimersByTimeAsync(0);
      const names = S.confirmDialog.value!.conversations;
      S.confirmDialog.value!.resolve(false);
      await vi.advanceTimersByTimeAsync(0);
      return names;
    };
    tab.location.pathname = '/direct/t/1001/';
    tab.header.innerText = 'Alice';
    await vi.advanceTimersByTimeAsync(1000);
    expect(await asked()).toEqual([tab.t('target.dmWith', { name: 'Alice' })]);

    // The address changes first, the header follows.
    tab.location.pathname = '/direct/t/1002/';
    expect(await asked()).toEqual([tab.t('target.dmOpen')]);
    await vi.advanceTimersByTimeAsync(2000);
    expect(S.ig.threadTitle.value).toBeNull();
    tab.header.innerText = 'Bob';
    expect(await asked()).toEqual([tab.t('target.dmWith', { name: 'Bob' })]);

    // Two conversations can have the same name.
    tab.location.pathname = '/direct/t/1003/';
    await vi.advanceTimersByTimeAsync(8000);
    expect(S.ig.threadTitle.value).toBe('Bob');
    tab.header.innerText = 'Groupe';
    await vi.advanceTimersByTimeAsync(1000);
    expect(S.ig.threadTitle.value).toBe('Groupe');
  });

  it('always asks about an export it cannot compare with the account', async () => {
    const b = browser({ profileRoutes: 'throttled', accountForm: 'throttled' });
    const tab = await b.open();
    const { S, controller } = tab;
    await vi.advanceTimersByTimeAsync(30_000);
    expect(S.ig.me.value?.username).toBe('');
    S.pkg.data.value = { username: 'autre.compte', files: 1, likes: b.fake.state.likes.map(l => likeItem(l.pk)), saved: [], following: [], followers: [], comments: [], messages: [] } as any;
    void controller.startPackageClean('delete');
    await vi.advanceTimersByTimeAsync(0);
    expect(S.confirmDialog.value?.exportOf).toEqual({ owner: 'autre.compte', sure: false });
    S.confirmDialog.value!.resolve(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(b.fake.state.likes).toHaveLength(50);
  });

  it('refuses to start with an account to spare it cannot read', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller, auto, t } = tab;
    S.target.categories.value = ['likes'];
    for (const field of ['keepText', 'onlyText'] as const) {
      S.filter.value = { ...S.defaultUiFilter(), [field]: '@ami https://www.instagram.com/p/DabC123/' };
      await controller.startClean('delete');
      expect(tab.toasts().at(-1)).toBe(t('toast.badAccounts'));
      expect(auto.createRule('x', 24)).toBe(false);
    }
    expect(b.fake.state.likes).toHaveLength(50);
  });

  it('a preview you stop is partial, not empty or ready', async () => {
    const b = browser();
    const tab = await b.open();
    const { S, controller, t } = tab;
    S.target.categories.value = ['comments'];
    const run = controller.startClean('preview');
    await finish(run, () => S.run.status.value === 'running');
    controller.stop();
    await finish(run);
    expect(S.preview.outcome.value).toMatchObject({ stopped: true, halted: null, failed: [] });
    const { ending, percentDone } = await import('../src/ui/pages/WipePage');
    expect(ending(S.run.stats.value, S.run.jobs.value)).toBe('stopped');
    expect(percentDone(S.run.stats.value, S.run.status.value, S.run.jobs.value)).toBe(0);
    expect(t(`status.${ending(S.run.stats.value, S.run.jobs.value)}`)).toBe('Arrêté');
  });

  it('does not call a blocked cleanup finished', async () => {
    const b = browser({ blockAfter: 2 });
    const { S, controller } = await b.open();
    S.target.categories.value = ['comments'];
    await finish(controller.startClean('delete'));
    const { ending, percentDone } = await import('../src/ui/pages/WipePage');
    expect(ending(S.run.stats.value, S.run.jobs.value)).toBe('incomplete');
    expect(percentDone(S.run.stats.value, S.run.status.value, S.run.jobs.value)).toBeLessThan(100);
  });

  it('describes a period in plain words', async () => {
    const b = browser();
    const { S, t } = await b.open();
    const { describeFilter } = await import('../src/ui/describe');
    const said = (olderThanDays: number) => describeFilter({ ...S.defaultUiFilter(), olderThanDays });
    expect(said(730)).toEqual([`${t('filters.olderThan')} 2 ans`]);
    expect(said(90)).toEqual([`${t('filters.olderThan')} 90 jours`]);
  });

  it('has every text in both languages', async () => {
    const [{ fr }, { en }] = [await import('../src/i18n/fr'), await import('../src/i18n/en')];
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort());
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const key of Object.keys(fr) as (keyof typeof fr)[]) expect([key, holes(en[key])]).toEqual([key, holes(fr[key])]);
  });
});

describe('Instagram’s clock and the one of the computer', () => {
  const MINUTE = 60_000;
  /** Answers dated by Instagram, `ahead` of this computer. */
  function dated(b: ReturnType<typeof browser>, clock: { ahead: number }) {
    const real = b.fake.fetch;
    b.fake.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const resp = await real(input, init);
      resp.headers.set('date', new Date(Date.now() + clock.ahead).toUTCString());
      return resp;
    }) as typeof real;
  }

  it('are compared again once the computer is put right', async () => {
    const b = browser();
    const { own, deletedPosts } = b.fake.state;
    const clock = { ahead: 120 * MINUTE };
    dated(b, clock);
    const { S, controller } = await b.open();
    S.target.categories.value = ['posts'];
    S.target.postAction.value = 'delete';
    await finish(controller.startClean('preview'));
    expect(Math.abs(controller.api.clockGap - clock.ahead)).toBeLessThan(2000);
    vi.setSystemTime(Date.now() + clock.ahead);
    clock.ahead = 0;
    await vi.advanceTimersByTimeAsync(30 * MINUTE);
    S.target.categories.value = ['comments', 'posts'];
    const click = Date.now();
    let added = false;
    await finish(controller.startClean('delete'), () => {
      if (!added && Date.now() - click > 3000) added = !!own.unshift({ ...own[0], pk: '3999', taken_at: Math.floor(Date.now() / 1000) });
      return false;
    });
    expect(added).toBe(true);
    expect(deletedPosts.has('3999')).toBe(false);
    expect(deletedPosts.size).toBe(own.length - 1);
  });

  it.each([-10, 0, 10])('are compared before anything is removed, even on a page that has asked nothing yet (%i min)', async minutes => {
    const b = browser({ known: true });
    const ahead = minutes * MINUTE;
    dated(b, { ahead });
    const { likes } = b.fake.state;
    const [model] = likes;
    likes.length = 0;
    for (let i = 0; i < 100; i++) likes.push({ ...model, pk: String(88_000 + i), likedAt: Date.now() + ahead - (i + 600) * MINUTE });
    const one = await b.open();
    one.S.target.categories.value = ['likes'];
    const click = Date.now();
    const run = one.controller.startClean('delete');
    await finish(run, () => likes.length <= 60);
    one.controller.stop();
    await finish(run);
    await vi.advanceTimersByTimeAsync(5 * MINUTE);
    likes.unshift({ ...model, pk: '99001', likedAt: click + ahead + 2 * MINUTE }, { ...model, pk: '99000', likedAt: click + ahead - 2 * MINUTE });
    const two = await b.open();
    expect(two.sent).toEqual([]);
    await finish(two.controller.resumeSession());
    expect(likes.map(l => l.pk)).toEqual(['99001']);
  });
});
