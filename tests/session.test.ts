import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Job } from '../src/core/engine';
import type { Item } from '../src/core/types';
import { openPage } from './page';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const ME = '7000000001';
const OTHER = 'csrftoken=x; ds_user_id=42';

async function ready(opts: Parameters<typeof openPage>[0] = {}) {
  const page = await openPage(opts);
  const { controller, S } = page;
  S.updateSettings({ confirm: false, speed: 'custom', listDelay: 1, actionDelay: 1, cooldownEvery: 0, maxPasses: 1 });
  controller.initInstagram();
  await vi.advanceTimersByTimeAsync(0);
  /** Lets a run go on until it ends (or until `until`). */
  const finish = async (run: Promise<unknown>, until?: () => boolean) => {
    let over = false;
    void run.finally(() => (over = true));
    for (let i = 0; i < 200_000 && !over && !until?.(); i++) await vi.advanceTimersByTimeAsync(5);
    if (!until) expect(over).toBe(true);
  };
  const likes = () => page.fake.state.likes.length;
  return { ...page, finish, likes };
}

/** A cleanup of these jobs, as the window would start it. */
function cleanup(controller: Awaited<ReturnType<typeof openPage>>['controller'], jobs: Job[] = [], options = {}) {
  const built = controller.buildFilter();
  if ('error' in built) throw new Error();
  return { targets: [], jobs, kind: 'delete' as const, options: { ...controller.engineOptions(built, false), ...options }, oldestFirst: false, account: ME };
}

const likeItem = (key: string): Item => ({ key, category: 'likes', mediaId: key, text: '', owner: '', timestamp: null, url: null, thumb: null, kind: 'photo' });

describe('resuming an interrupted cleanup', () => {
  it('never hands the resumed job over to the next one', async () => {
    const { controller, S, fake, finish, likes } = await ready();
    const before = likes();
    const { createJob } = await import('../src/core/engine');
    const built = controller.buildFilter();
    if ('error' in built) throw new Error();
    // Saved by a previous page, where numbering also started at 1.
    S.saveSession(ME, {
      savedAt: Date.now(), account: ME, options: controller.engineOptions(built, false),
      jobs: [createJob({ category: 'likes', label: 'likes', items: [likeItem(fake.state.likes[0].pk)], chosen: true }, 'job-1')],
    });
    await finish(controller.resumeSession());
    expect(likes()).toBe(before - 1);

    S.target.categories.value = ['comments'];
    const comments = fake.state.comments.filter(c => c.mine).length;
    expect(comments).toBeGreaterThan(0);
    await finish(controller.startClean('delete'));
    expect(likes()).toBe(before - 1);
    expect(fake.state.deletedComments.size).toBe(comments);
  });

  it('never turns a large selection into "clean everything"', async () => {
    const { controller, S, finish } = await ready();
    const { createJob } = await import('../src/core/engine');
    const items = Array.from({ length: 6000 }, (_, i) => likeItem(String(9_000_000 + i)));
    const job = createJob({ category: 'likes', label: 'likes', items, verify: true, chosen: true }, 'x');
    await finish(controller.runJobs(cleanup(controller, [job])), () => job.scanned > 60);
    controller.stop();
    await vi.advanceTimersByTimeAsync(5000);
    const saved = S.savedSession.value!;
    expect(saved.account).toBe(ME);
    expect(saved.jobs[0].target.items).toHaveLength(5000);
    expect(saved.jobs[0].target.chosen).toBe(true);
  });

  it('drops a picked list whose items are missing', async () => {
    const { controller, S, finish, likes } = await ready();
    const before = likes();
    const { createJob } = await import('../src/core/engine');
    const built = controller.buildFilter();
    if ('error' in built) throw new Error();
    for (const mark of [{ chosen: true }, { verify: true }]) {
      S.saveSession(ME, { savedAt: 1, account: ME, options: controller.engineOptions(built, false), jobs: [createJob({ category: 'likes', label: 'l', ...mark }, 'job-1')] });
      await finish(controller.resumeSession());
    }
    expect(likes()).toBe(before);
  });

  it('does not start the list again when only the final check was interrupted', async () => {
    const { controller, S, fake, finish } = await ready();
    const { createJob } = await import('../src/core/engine');
    const items = fake.state.likes.slice(0, 30).map(l => likeItem(l.pk));
    const job = createJob({ category: 'likes', label: 'likes', items, verify: true, chosen: true }, 'x');
    await finish(controller.runJobs(cleanup(controller, [job], { maxPasses: 3 })), () => (job.pass ?? 1) > 1);
    expect(job.done).toBe(30);
    controller.stop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(S.savedSession.value).toBeNull();
  });
});

describe('several accounts in one browser', () => {
  it('stops as soon as another account is logged in', async () => {
    const { controller, S, page, finish, likes } = await ready();
    S.target.categories.value = ['likes'];
    const before = likes();
    const run = controller.startClean('delete');
    await finish(run, () => likes() < before);
    page.cookie = OTHER;
    const left = likes();
    await finish(run);
    expect(controller.engine.stats.haltReason).toBe('account');
    // At most the batch that was already on its way.
    expect(likes()).toBeGreaterThanOrEqual(left - 25);
    expect(likes()).toBeGreaterThan(0);
  });

  it('refuses to start, or to clean a preview, on another account than the one shown', async () => {
    const { controller, S, page, finish, likes } = await ready();
    S.target.categories.value = ['likes'];
    const before = likes();
    await finish(controller.startClean('preview'));
    expect(S.preview.results.items).toHaveLength(before);
    page.cookie = OTHER;
    await finish(controller.startClean('delete'));
    await vi.advanceTimersByTimeAsync(10_000);
    expect(S.ig.me.value?.pk).toBe('42');
    await finish(controller.deletePreviewSelection());
    expect(likes()).toBe(before);
  });

  it('runs a rule only on the account it was made for', async () => {
    const { controller, S, page, finish, likes } = await ready();
    void controller;
    const auto = await import('../src/ui/auto');
    S.target.categories.value = ['likes'];
    const before = likes();
    expect(auto.createRule('ménage', 24)).toBe(true);
    expect(S.rules.value[0].account).toBe(ME);
    page.cookie = OTHER;
    await vi.advanceTimersByTimeAsync(10_000);
    auto.startScheduler();
    await vi.advanceTimersByTimeAsync(200_000);
    expect(likes()).toBe(before);
    page.cookie = `csrftoken=x; ds_user_id=${ME}`;
    await finish(vi.advanceTimersByTimeAsync(300_000));
    expect(likes()).toBe(0);
  });

  it('waits for the user before running a rule that names no account', async () => {
    const { S, likes } = await ready();
    const auto = await import('../src/ui/auto');
    S.target.categories.value = ['likes'];
    auto.createRule('ancienne', 24);
    const { save } = await import('../src/platform/storage');
    save('rules', [{ ...S.rules.value[0], account: undefined }]);
    S.initState();
    expect(S.rules.value[0].enabled).toBe(false);
    const before = likes();
    auto.startScheduler();
    await vi.advanceTimersByTimeAsync(200_000);
    expect(likes()).toBe(before);
    S.settings.value = { ...S.settings.value };
    auto.toggleRule(S.rules.value[0].id);
    expect(S.rules.value[0]).toMatchObject({ enabled: true, account: ME });
  });
});

describe('a preview that could not be read', () => {
  it('does not pretend there is nothing', async () => {
    const { controller, S, finish } = await ready({ direct: 'down' });
    S.target.categories.value = ['dms'];
    location.pathname = '/direct/t/1001/';
    await finish(controller.startClean('preview'));
    expect(S.run.jobs.value[0].status).toBe('failed');
    expect(S.toasts.value.map(x => x.kind)).toContain('error');
    const { jobError } = await import('../src/ui/format');
    expect(jobError(S.run.jobs.value[0].error!)).toMatch(/^(Instagram a changé|Instagram has changed)/);
    const { t } = await import('../src/i18n');
    const why = (key: Parameters<typeof t>[0], n = '') => `${t('error.refused')} (${t(key, { n })})`;
    expect(jobError('refused: The conversation is no longer open')).toBe(why('why.closed'));
    expect(jobError('refused: 5 refusals among the last 7 messages')).toBe(why('why.refusals', '5'));
    expect(jobError('refused: 3 refusals in a row')).toBe(why('why.refusals', '3'));
    expect(jobError('refused: The page no longer loads older messages')).toBe(why('why.stuck'));
  });
});

describe('what interrupted cleanups keep', () => {
  async function saved(count: number, oldestFirst = false) {
    const page = await ready();
    const { controller, S, finish } = page;
    const { createJob } = await import('../src/core/engine');
    const items = Array.from({ length: count }, (_, i) => likeItem(String(9_000_000 + i)));
    const job = createJob({ category: 'likes', label: 'likes', items, chosen: true }, 'x');
    await finish(controller.runJobs({ ...cleanup(controller, [job]), oldestFirst }), () => job.scanned > 60);
    controller.stop();
    await vi.advanceTimersByTimeAsync(50);
    return { ...page, S, job };
  }

  it('says how many items of a huge selection were left out', async () => {
    const { controller, S, finish } = await saved(5300);
    const { dropped, jobs } = S.savedSession.value!;
    expect(jobs[0].target.items).toHaveLength(5000);
    expect(dropped).toBeGreaterThan(0);
    expect(dropped).toBeLessThanOrEqual(300);
    await finish(controller.resumeSession());
    expect(S.savedSession.value).toBeNull();
    expect(S.logs.items.some(l => l.key === 'log.sessionDropped')).toBe(true);
  });

  it('keeps the order, and one cleanup per account', async () => {
    const { controller, S, page, job } = await saved(200, true);
    expect(S.savedSession.value!.oldestFirst).toBe(true);
    page.cookie = OTHER;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(S.savedSession.value).toBeNull();
    S.target.categories.value = ['saved'];
    void controller.startClean('delete');
    await vi.advanceTimersByTimeAsync(60_000);
    page.cookie = `csrftoken=x; ds_user_id=${ME}`;
    await vi.advanceTimersByTimeAsync(20_000);
    expect(S.savedSession.value?.jobs[0].target.items).toHaveLength(200 - job.done);
  });

  it('is gone for good once forgotten', async () => {
    const { controller, S } = await saved(200);
    controller.discardSession();
    await vi.advanceTimersByTimeAsync(10_000);
    const { load } = await import('../src/platform/storage');
    expect(S.savedSession.value).toBeNull();
    expect(load('sessions', {})).toEqual({});
  });
});

describe('automatic rules', () => {
  async function rule(opts: Parameters<typeof openPage>[0] = {}) {
    const page = await ready(opts);
    const { S } = page;
    const auto = await import('../src/ui/auto');
    const storage = await import('../src/platform/storage');
    S.initState();
    S.updateSettings({ confirm: false, speed: 'custom', listDelay: 1, actionDelay: 1, cooldownEvery: 0, maxPasses: 1 });
    S.target.categories.value = ['likes'];
    auto.createRule('ménage', 24);
    await vi.advanceTimersByTimeAsync(0);
    return { ...page, auto, storage, id: S.rules.value[0].id };
  }

  it('do not start once switched off in another tab', async () => {
    const { S, auto, storage, likes } = await rule();
    const before = likes();
    storage.save('settings', { ...S.settings.value, auto: false });
    auto.startScheduler();
    await vi.advanceTimersByTimeAsync(300_000);
    expect(likes()).toBe(before);
    expect(S.settings.value.auto).toBe(false);
  });

  it('stop when switched off while running', async () => {
    const { S, auto, id, finish, likes } = await rule();
    const before = likes();
    const run = auto.runRule(id);
    await finish(run, () => likes() < before);
    S.updateSettings({ auto: false });
    await finish(run);
    expect(likes()).toBeGreaterThan(0);
    expect(S.rules.value[0].lastResult).toMatchObject({ stopped: true });
  });

  it('do not come back when removed in another tab meanwhile', async () => {
    const { S, auto, storage, id, finish, likes } = await rule();
    const before = likes();
    const run = auto.runRule(id);
    await finish(run, () => likes() < before);
    storage.save('rules', []);
    await finish(run);
    expect(S.rules.value).toEqual([]);
  });

  it('wait until the window has noticed a change of account', async () => {
    const { S, auto, page, likes } = await rule();
    const before = likes();
    S.rules.value = S.rules.value.map(r => ({ ...r, account: '42' }));
    page.cookie = OTHER;
    expect(S.ig.me.value!.pk).toBe(ME);
    await auto.runRule(S.rules.value[0].id);
    expect(likes()).toBe(before);
    expect(S.rules.value[0].lastRunAt).toBeNull();
  });

  it('report a failure instead of "0 cleaned"', async () => {
    const { S, auto, id, finish } = await rule();
    const { engine } = await import('../src/ui/controller');
    vi.spyOn(engine as any, 'runJob').mockRejectedValue(new (await import('../src/core/api')).IgApiError('drift', 200, 'Unreadable list'));
    await finish(auto.runRule(id));
    expect(S.rules.value[0].lastResult?.error).toMatch(/Unreadable list/);
    expect(S.toasts.value.at(-1)?.kind).toBe('error');
    expect(S.settings.value.auto).toBe(true);
  });

  it('are only switched off for good when Instagram pushes back', async () => {
    const out = await rule();
    const run = out.auto.runRule(out.id);
    const before = out.likes();
    await out.finish(run, () => out.likes() < before);
    out.page.cookie = 'csrftoken=x';
    await out.finish(run);
    expect(out.S.settings.value.auto).toBe(true);

    const blocked = await rule({ blockAfter: 1 });
    await blocked.finish(blocked.auto.runRule(blocked.id));
    expect(blocked.S.settings.value.auto).toBe(false);
  });

  it('tell when the update paused them, until it is read', async () => {
    const { S, auto, storage } = await rule();
    storage.save('rules', [{ ...S.rules.value[0], account: undefined, enabled: true }]);
    S.rules.value = S.storedRules();
    expect(S.rules.value[0]).toMatchObject({ enabled: false, pausedByUpdate: true });
    auto.startScheduler();
    expect(S.toasts.value.at(-1)?.kind).toBe('warn');
    auto.acknowledgePausedRules();
    await vi.advanceTimersByTimeAsync(0);
    expect(S.storedRules()[0].enabled).toBe(false);
    expect(S.storedRules()[0].pausedByUpdate).toBeUndefined();
  });
});

describe('what you pick and what you are told', () => {
  it('keeps your own posts when you ask to spare yourself', async () => {
    const { controller, S } = await ready();
    S.filter.value = { ...S.defaultUiFilter(), keepText: '@moi.demo, nasa' };
    const built = controller.buildFilter();
    expect('error' in built ? null : built.filter.keepAccounts).toEqual(['moi.demo', 'nasa']);
  });

  it('ticks the same person apart in the two lists', async () => {
    const { controller, S } = await ready();
    const person = { key: '5', where: '', owner: 'lea', text: '', kind: null, url: null, thumb: null, timestamp: null, status: 'matched' } as const;
    const [a, b] = [{ ...person, category: 'following' }, { ...person, category: 'followers' }] as any[];
    controller.toggleTick(b);
    expect([S.isTicked(a), S.isTicked(b)]).toEqual([true, false]);
    // Unticking everything also counts for what is found later.
    controller.tickAll(false);
    controller.toggleTick(a);
    expect([S.isTicked(a), S.isTicked(b)]).toEqual([true, false]);
  });

  it('does not announce a blocked cleanup as finished', async () => {
    const { controller, S, finish } = await ready({ blockAfter: 2 });
    S.target.categories.value = ['likes'];
    await finish(controller.startClean('delete'));
    const { t } = await import('../src/i18n');
    expect(S.toasts.value.map(x => x.text)).toEqual([t('halt.blocked')]);
    expect(controller.runProblem()).toBe(t('halt.blocked'));
  });

  it('keeps the outcome of a preview when a rule runs after it', async () => {
    const { controller, S, finish } = await ready();
    S.target.categories.value = ['comments'];
    await finish(controller.startClean('preview'));
    expect(S.preview.outcome.value).toEqual({ failed: [], halted: null, stopped: false });
    const { IgApiError } = await import('../src/core/api');
    vi.spyOn(controller.engine as any, 'runJob').mockRejectedValue(new IgApiError('drift', 200, 'x'));
    await finish(controller.runJobs({ ...cleanup(controller), targets: [{ category: 'likes', label: 'l' }], jobs: undefined, kind: 'auto' }));
    expect(controller.engine.jobs[0].status).toBe('failed');
    expect(S.preview.outcome.value).toEqual({ failed: [], halted: null, stopped: false });
  });

  it('always asks before applying the export of another account', async () => {
    const { controller, S, finish, likes } = await ready({ profileRoutes: 'ok' });
    await vi.advanceTimersByTimeAsync(20_000);
    expect(S.ig.me.value?.username).toBe('moi.demo');
    S.target.categories.value = ['likes'];
    await finish(controller.startClean('preview'));
    S.preview.exportOf = 'autre.compte';
    void controller.deletePreviewSelection();
    await vi.advanceTimersByTimeAsync(0);
    expect(S.confirmDialog.value?.exportOf).toEqual({ owner: 'autre.compte', sure: true });
    S.confirmDialog.value!.resolve(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(likes()).toBeGreaterThan(0);
    // Yours: the setting alone decides.
    S.preview.exportOf = 'Moi.Demo';
    await finish(controller.deletePreviewSelection());
    expect(likes()).toBe(0);
  });
});
