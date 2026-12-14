/** Glue between the UI state and the engine / Instagram. */

import { batch, effect } from '@preact/signals';
import { IgApiError, InstagramApi } from '../core/api';
import { archiveToCsv, archiveToHtml, archiveToJson, type ArchiveFormat } from '../core/archive';
import { parseExportInput } from '../core/datapackage';
import { createDmDriver } from '../core/dms';
import { createDrivers } from '../core/drivers';
import {
  CleanEngine, createJob, cutShort, type EngineOptions, type Job, type JobTarget, type LogLevel, type PostAction,
} from '../core/engine';
import { compileRegex, createMatcher, defaultFilter, readAccounts, type ItemFilter } from '../core/filters';
import type { Category, IgUser, Item, ItemRecord } from '../core/types';
import { downloadFile, isAbortError, sleep, timestampForFile } from '../core/util';
import { t, type I18nKey, type Params } from '../i18n';
import { createPageDmDriver } from '../platform/dmPage';
import { readLocation, readThreadTitle } from '../platform/igDom';
import { desktopNotify, playChime } from '../platform/notify';
import {
  csrfToken, fetchViewer, getBloksTokens, getGraphTokens, nativeFetch, pageAccountId, pageDocument, pageViewer, sessionUserId, wwwClaim,
} from '../platform/session';
import { APP_NAME, BRAND, REPO_URL } from './constants';
import { categoryLabel, categoryLabels, daysAgoLocal, jobError, safeImage, shortfall, truncate } from './format';
import * as S from './state';

export const api = new InstagramApi({
  getCsrf: csrfToken,
  getClaim: wwwClaim,
  getBloksTokens,
  getGraphTokens,
  pageDocument,
  fetch: nativeFetch,
  gate: () => (engine.isActive ? engine.checkpoint() : Promise.resolve()),
});

// ---- logs & toasts -------------------------------------------------------------

let logId = 0;
export function log(level: LogLevel, key: string, params?: Params, sensitive = false) {
  S.logs.push({ id: ++logId, time: Date.now(), level, key, params, sensitive });
}

let toastId = 0;
export const toast = (kind: S.Toast['kind'], key: I18nKey, params?: Params) => toastText(kind, t(key, params));
export function toastText(kind: S.Toast['kind'], text: string) {
  const id = ++toastId;
  S.toasts.value = [...S.toasts.value, { id, kind, text }].slice(-4);
  setTimeout(() => dismissToast(id), 4500);
}
export const dismissToast = (id: number) => (S.toasts.value = S.toasts.value.filter(x => x.id !== id));

// ---- engine ----------------------------------------------------------------------

let lastOptions: EngineOptions | null = null;
/** Filter of the run in progress (the drivers read the date window and options from it). */
let runFilter: ItemFilter = defaultFilter();
let runOldestFirst = false;
/** Account the run was started on. */
let runAccount: string | null = null;

/** Cookies are shared by all tabs: if another account logs in meanwhile, nothing of theirs must be touched. */
function checkAccount() {
  const id = sessionUserId();
  if (!runAccount || id === runAccount) return;
  throw id ? new IgApiError('account', 401, 'Another account is logged in') : new IgApiError('login', 401, 'Logged out');
}

const drivers = createDrivers({
  api,
  // Not what the window shows: it takes a few seconds to notice a change of account.
  meId: () => runAccount,
  filter: () => runFilter,
  oldestFirst: () => runOldestFirst,
  log: (level, key, params) => log(level, key, params),
  dms: () => createDmDriver({
    api,
    meId: sessionUserId,
    pageAccount: pageAccountId,
    gate: () => engine.checkpoint(),
    filter: () => runFilter,
    log: (level, key, params) => log(level, key, params),
    onThread: (job, thread) => {
      mergeAccount(thread.viewerId, thread.viewer);
      if (!thread.title) return;
      job.target.label = t('target.dmWith', { name: thread.title });
      if (S.ig.location.peek().threadId === thread.key) S.ig.threadTitle.value = thread.title;
    },
    onListing: (job, listing) => {
      job.partial = !listing.complete;
      if (lastKind === 'preview') S.preview.dms.value = listing;
    },
    onScreen: () => batch(() => {
      S.run.onScreen.value = true;
      if (lastKind === 'preview') S.preview.dms.value = { read: 0, mine: 0, hidden: 0, unclear: 0, complete: false, source: 'page' };
    }),
    pageDriver: (job, hooks) => {
      if (!job.target.threadId || readLocation().threadId !== job.target.threadId) return null;
      return createPageDmDriver(hooks);
    },
  }),
});

export const engine = new CleanEngine(drivers, {
  onLog: (level, key, params) => log(level, key, params),
  onUpdate: () => scheduleSync(),
  onRecord: rec => onRecord(rec),
  onReturned: (key, job) => {
    const same = (r: ItemRecord) => r.status === 'done' && r.key === key && r.category === job.target.category;
    S.archive.drop(same);
    S.run.recent.drop(same);
  },
  onCheckpoint: () => schedulePersist(),
}, {
  guard: checkAccount,
  bindApiHooks: hooks => {
    api.hooks = hooks && {
      onRateLimit: info => hooks.onRateLimit(info.waitMs),
      onRetry: (reason, attempt, waitMs) => hooks.onRetry(reason, attempt, waitMs),
    };
  },
});

let syncTimer = 0;
function scheduleSync() {
  if (syncTimer) return;
  syncTimer = window.setTimeout(() => {
    syncTimer = 0;
    syncNow();
  }, 120);
}

function syncNow() {
  batch(() => {
    S.run.status.value = engine.status;
    S.run.stats.value = { ...engine.stats };
    S.run.jobs.value = engine.jobs.map(j => ({ ...j }));
  });
}

function onRecord(rec: ItemRecord) {
  if (rec.status === 'done') {
    if (S.settings.value.archive) S.archive.push(rec);
  } else {
    S.preview.results.push(rec);
  }
  S.run.recent.push(rec);
  log('debug', 'log.item', {
    what: categoryLabel(rec.category),
    who: rec.owner ? `@${rec.owner}` : '',
    text: truncate(rec.text.replace(/\s+/g, ' '), 140),
  }, true);
}

export const pause = () => engine.pause();
export const resume = () => engine.resume();
export const stop = () => engine.stop();

export function speedValues() {
  const s = S.settings.value;
  return s.speed === 'custom' ? { listDelay: s.listDelay, actionDelay: s.actionDelay } : S.SPEED_PRESETS[s.speed];
}

// Apply speed changes to a running engine.
effect(() => {
  const { listDelay, actionDelay } = speedValues();
  const adaptive = S.settings.value.adaptive;
  if (engine.isActive) engine.updateSpeed(listDelay, actionDelay, adaptive);
});

// ---- account ----------------------------------------------------------------------------

const LOOKUP_TIMEOUT = 20_000;
let lookup: AbortController | null = null;
/** Account Instagram asked to log in again: left alone until the cookies change or the user clicks. */
let refusedId: string | null = null;

const signedOut = () => batch(() => {
  S.ig.me.value = null;
  S.ig.state.value = 'missing';
});

export async function refreshAccount(force = false): Promise<boolean> {
  const id = sessionUserId();
  if (!id) {
    lookup?.abort();
    lookup = refusedId = null;
    signedOut();
    return false;
  }
  if (!force) {
    if (id === refusedId) return false;
    if (S.ig.me.value?.pk === id && S.ig.state.value === 'ok') return true;
  }
  refusedId = null;
  // The cookies say who is logged in and that is all a run needs: be ready now, look the name up after.
  batch(() => {
    if (S.ig.me.value?.pk !== id) S.ig.me.value = { pk: id, username: '' };
    S.ig.state.value = 'ok';
  });

  lookup?.abort();
  const current = (lookup = new AbortController());
  const timer = setTimeout(() => current.abort(), LOOKUP_TIMEOUT);
  const reasons: string[] = [];
  const complete = () => !!(S.ig.me.value?.username && S.ig.me.value.profile_pic_url);
  try {
    // The page says it all without any request, sometimes a moment after it opens.
    mergeAccount(id, pageViewer(id));
    for (let i = 0; i < 8 && !complete(); i++) {
      await sleep(500, current.signal);
      mergeAccount(id, pageViewer(id));
    }
    // Then one try each, never more: the same block in a fresh page, and the name alone.
    if (!complete()) {
      reasons.push('page');
      const found = await fetchViewer(id, current.signal).catch(err => {
        if (isAbortError(err)) throw err;
        reasons.push((err as Error).message);
        return null;
      });
      if (lookup === current && found) mergeAccount(id, found);
    }
    if (!S.ig.me.value?.username) {
      const found = await api.accountFormName(id, current.signal);
      if (lookup === current) mergeAccount(id, found);
    }
  } catch (err) {
    // Only a clear "log in again" counts: an HTML page that mentions the login screen proves nothing.
    if (lookup === current && err instanceof IgApiError && err.kind === 'login' && (err.body || err.status === 401)) {
      lookup = null;
      refusedId = id;
      signedOut();
      return false;
    }
    reasons.push((err as Error).message);
  } finally {
    clearTimeout(timer);
  }
  if (lookup !== current) return S.ig.state.value === 'ok';
  lookup = null;
  const me = S.ig.me.value;
  if (!me?.username) log('debug', 'log.noAccountName', { reason: reasons.join(', ') });
  else if (!me.profile_pic_url) log('debug', 'log.noAccountPicture', { reason: reasons.join(', ') });
  log('success', 'log.loggedIn', { name: me?.username ? `@${me.username}` : `ID ${id}` });
  return true;
}

/** Adds what a source knows about the account: one may give the name and another the picture. */
function mergeAccount(id: string, found: Partial<IgUser>) {
  const me = S.ig.me.peek();
  if (me?.pk !== id) return;
  const next = {
    ...me,
    username: found.username || me.username,
    full_name: found.full_name || me.full_name,
    profile_pic_url: safeImage(found.profile_pic_url) ?? me.profile_pic_url,
  };
  if (next.username !== me.username || next.full_name !== me.full_name || next.profile_pic_url !== me.profile_pic_url) S.ig.me.value = next;
}

/** The header of the former conversation may stay on screen this long after the address changed. */
const STALE_TITLE = 5000;
let formerTitle: string | null = null;
let movedAt = 0;

/** Where the user is on Instagram, and the name of the open conversation. Cheap: reads the address and one title. */
function followPage() {
  const loc = readLocation();
  if (loc.path !== S.ig.location.peek().path) {
    // Two changes in a row: the header may still be the one of the conversation before both.
    formerTitle = S.ig.threadTitle.peek() ?? formerTitle;
    movedAt = Date.now();
    batch(() => {
      S.ig.location.value = loc;
      S.ig.threadTitle.value = null;
    });
  }
  if (!loc.threadId) return;
  const title = readThreadTitle();
  // For a moment only: two conversations can have the same name.
  if (!title || (title === formerTitle && Date.now() - movedAt < STALE_TITLE)) return;
  S.ig.threadTitle.value = title;
}

export function initInstagram() {
  followPage();
  setInterval(followPage, 700);
  void refreshAccount();
  effect(() => {
    if (S.savedSession.value) void lookElsewhere();
  });
  // Logging in / out happens in the same tab: keep an eye on the session cookie.
  setInterval(() => {
    const id = sessionUserId();
    const known = S.ig.me.peek()?.pk ?? null;
    if (id !== known || (id && S.ig.state.peek() !== 'ok')) void refreshAccount();
    if (S.savedSession.peek()) void lookElsewhere();
  }, 4000);
}

// ---- one run at a time, whatever the tab ----------------------------------------------------

/** Same name as the one 1.0 takes around its rules. */
const LOCK_NAME = 'uninstagram-auto';
const webLocks = () => (globalThis.navigator as (Navigator & { locks?: LockManager }) | undefined)?.locks;

/** Two tabs at work would double the pace on the same account. False: another one is already at it. */
async function alone(work: () => Promise<void>): Promise<boolean> {
  const locks = webLocks();
  let asked = false;
  if (locks) {
    try {
      return await locks.request(LOCK_NAME, { ifAvailable: true }, async lock => {
        asked = true;
        if (lock) await work();
        return !!lock;
      });
    } catch (err) {
      // Some browsers refuse locks altogether (private windows, blocked storage).
      if (asked) throw err;
    }
  }
  await work();
  return true;
}

/** Is another tab cleaning? What it saves as it goes is not an interrupted cleanup. */
async function lookElsewhere() {
  const held = await webLocks()?.query?.().then(all => all.held ?? [], () => []) ?? [];
  S.run.elsewhere.value = !engine.isActive && held.some(l => l.name === LOCK_NAME);
}

// ---- building runs ------------------------------------------------------------------------

export interface BuiltFilter {
  filter: ItemFilter;
  oldestFirst: boolean;
}

export function buildFilter(f: S.UiFilter = S.filter.value): BuiltFilter | { error: I18nKey } {
  if (compileRegex(f.pattern).error) return { error: 'toast.badRegex' };
  const { keepText, onlyText, olderThanDays, oldestFirst, ...rest } = f;
  const keep = readAccounts(keepText);
  const only = readAccounts(onlyText);
  // An account to spare that can't be read would be cleaned like the others.
  if (keep.unreadable.length || only.unreadable.length) return { error: 'toast.badAccounts' };
  // Relative period: computed now, so a saved preset / rule keeps meaning "older than N days".
  const beforeDate = olderThanDays ? daysAgoLocal(olderThanDays) : rest.beforeDate;
  return { filter: { ...rest, beforeDate, keepAccounts: keep.names, onlyAccounts: only.names }, oldestFirst };
}

const ORDER: Category[] = ['comments', 'likes', 'dms', 'posts', 'saved', 'following', 'followers'];

export function targetFor(category: Category, postAction: PostAction): JobTarget | null {
  if (category === 'dms') {
    const threadId = S.ig.location.peek().threadId;
    if (!threadId) return null;
    const title = S.ig.threadTitle.peek();
    return { category, label: title ? t('target.dmWith', { name: title }) : t('target.dmOpen'), threadId };
  }
  const label = category === 'posts' && postAction === 'archive' ? t('cat.postsArchive') : categoryLabel(category);
  return { category, label, postAction: category === 'posts' ? postAction : undefined };
}

export function buildTargets(categories = S.target.categories.value, postAction = S.target.postAction.value): JobTarget[] {
  // Subscribe to what the labels depend on.
  S.ig.location.value;
  S.ig.threadTitle.value;
  return ORDER.filter(c => categories.includes(c)).flatMap(c => {
    const target = targetFor(c, postAction);
    return target ? [target] : [];
  });
}

export function engineOptions(built: BuiltFilter, dryRun: boolean): EngineOptions {
  const s = S.settings.value;
  return {
    filter: built.filter,
    dryRun,
    ...speedValues(),
    adaptive: s.adaptive,
    maxAttempts: s.maxAttempts,
    maxPasses: s.maxPasses,
    cooldownEvery: s.cooldownEvery,
    cooldownMs: s.cooldownMinutes * 60_000,
  };
}

// ---- presets ----------------------------------------------------------------------------------

export function savePreset(name: string) {
  const clean = name.trim().slice(0, 40);
  if (!clean) return;
  const preset: S.Preset = {
    id: `p-${Date.now().toString(36)}`,
    name: clean,
    filter: { ...S.filter.peek() },
    categories: [...S.target.categories.peek()],
    postAction: S.target.postAction.peek(),
  };
  // Same name replaces the previous preset.
  S.presets.value = [...S.storedPresets().filter(p => p.name !== clean), preset];
  toast('success', 'presets.saved', { name: clean });
}

export function applyPreset(id: string) {
  const p = S.presets.peek().find(x => x.id === id);
  if (!p || engine.isActive) return;
  batch(() => {
    S.filter.value = { ...S.defaultUiFilter(), ...p.filter };
    S.target.categories.value = p.categories;
    S.target.postAction.value = p.postAction;
  });
  toast('info', 'presets.applied', { name: p.name });
}

export const deletePreset = (id: string) => (S.presets.value = S.storedPresets().filter(p => p.id !== id));

// ---- confirmation ---------------------------------------------------------------------------

export const TYPE_TO_CONFIRM_ABOVE = 500;

/** The data export the items come from, unless it is known to be the one of this account. */
const foreignExport = (owner: string | null | undefined): S.ConfirmDialog['exportOf'] => {
  const me = S.ig.me.peek()?.username;
  return owner && owner.toLowerCase() !== me?.toLowerCase() ? { owner, sure: !!me } : undefined;
};

const jobsLeft = (snap: S.SessionSnapshot | null) => snap?.jobs.filter(j => j.status !== 'done' && j.status !== 'skipped') ?? [];

/** Nothing says when these were added. */
const UNDATED: Category[] = ['saved', 'following', 'followers'];

/** What resuming will list again from scratch, including what was added since the interruption. */
export const relisted = (snap: S.SessionSnapshot): string[] =>
  jobsLeft(snap).filter(j => UNDATED.includes(j.target.category) && !j.target.items).map(j => j.target.label);

async function confirmDeletion(targets: JobTarget[], { exportOf, relists = [] }: Partial<Pick<S.ConfirmDialog, 'exportOf' | 'relists'>> = {}): Promise<boolean> {
  await lookElsewhere();
  if (S.run.elsewhere.peek()) {
    toast('warn', 'toast.busyElsewhere');
    return false;
  }
  // Only one interrupted cleanup is kept, and messages never are.
  const forgets = !relists.length && targets.some(x => x.category !== 'dms') ? jobsLeft(S.savedSession.peek()).length : 0;
  if (!S.settings.peek().confirm && !exportOf && !relists.length) {
    if (forgets) toast('warn', 'session.forgotten');
    return true;
  }
  const known = targets.every(x => x.items);
  return new Promise<boolean>(resolve => {
    S.confirmDialog.value = {
      categories: [...new Set(targets.map(x => x.category))],
      conversations: targets.filter(x => x.category === 'dms').map(x => x.label),
      count: known ? targets.reduce((n, x) => n + (x.items?.length ?? 0), 0) : null,
      postAction: targets.find(x => x.category === 'posts')?.postAction ?? 'archive',
      exportOf,
      forgets,
      relists,
      resolve: ok => {
        S.confirmDialog.value = null;
        resolve(ok);
      },
    };
  });
}

// ---- running -----------------------------------------------------------------------------------

let jobSeq = 0;
let lastKind: S.RunKind = 'delete';

const newJobId = () => `job-${++jobSeq}`;

/** Account a run is about to start on. Null (and a message) when there is none, or when the window still shows another one. */
export function readyAccount(): string | null {
  const id = sessionUserId();
  if (!id || S.ig.state.peek() !== 'ok') {
    toast('error', 'toast.noAccount');
    return null;
  }
  if (S.ig.me.peek()?.pk === id) return id;
  accountChanged();
  return null;
}

function accountChanged() {
  toast('warn', 'toast.accountChanged');
  void refreshAccount();
}

export interface RunRequest {
  targets: JobTarget[];
  kind: S.RunKind;
  options: EngineOptions;
  oldestFirst: boolean;
  /** The one logged in when the user asked for this, which may be a while ago (confirmation). */
  account: string;
  /** Jobs of an interrupted cleanup, in place of new ones. */
  jobs?: Job[];
  /** Items of an earlier selection that were already lost when it was saved. */
  dropped?: number;
  /** Username in the data export the items come from. */
  exportOf?: string | null;
  rule?: { id: string; name: string };
  /** Last word before it starts, once no other tab can run. */
  claim?: () => boolean;
}

/** 'busy': this tab or another one is already cleaning. 'refused': the account or the rule changed meanwhile. */
export async function runJobs(request: RunRequest): Promise<'ran' | 'busy' | 'refused'> {
  let result: 'ran' | 'busy' | 'refused' = 'busy';
  await alone(async () => {
    if (!engine.isActive) result = (await carryOut(request)) ? 'ran' : 'refused';
  });
  return result;
}

/** For what the user starts: says why when nothing happens. */
async function runNow(request: RunRequest) {
  if (await runJobs(request) === 'busy') toast('warn', 'toast.busyElsewhere');
}

async function carryOut({ targets, kind, options, oldestFirst, account, dropped = 0, exportOf = null, rule, claim, ...request }: RunRequest): Promise<boolean> {
  if (sessionUserId() !== account) {
    accountChanged();
    return false;
  }
  if (claim && !claim()) return false;
  const jobs = request.jobs ?? targets.map(target => createJob(target, newJobId()));
  runAccount = account;
  lastOptions = options;
  lastKind = kind;
  runFilter = options.filter;
  runOldestFirst = oldestFirst;
  droppedBefore = dropped;
  savedRoom = MAX_SAVED_ITEMS;
  namesEach = NAMES;
  shortTexts = false;
  let running: Promise<void>;
  // All at once: never a page opened on the figures of the run before.
  batch(() => {
    S.run.kind.value = kind;
    S.run.rule.value = rule ?? null;
    S.run.showRule.value = false;
    S.run.onScreen.value = false;
    S.run.recent.clear();
    if (kind === 'preview') {
      S.preview.account = account;
      S.preview.results.clear();
      S.preview.ticks.value = { all: true, except: new Set() };
      S.preview.dms.value = null;
      S.preview.outcome.value = null;
      S.preview.exportOf = exportOf;
    }
    if (kind !== 'auto') {
      // Automatic runs stay in the background: never pull the user away from what they are doing.
      S.ui.tab.value = 'wipe';
      S.ui.wipeView.value = kind === 'preview' ? 'results' : 'run';
    }
    running = engine.run(jobs, options);
    syncNow();
  });
  await running!;
  syncNow();
  const { haltReason } = engine.stats;
  if ((haltReason === 'blocked' || haltReason === 'checkpoint') && S.settings.peek().auto) {
    // Instagram pushed back: no rule starts until the user has looked at it.
    S.updateSettings({ auto: false });
    if (S.rules.peek().some(r => r.enabled)) {
      log('warn', 'log.rulesOff');
      toast('warn', 'auto.switchedOff');
    }
  }
  if (kind === 'preview') {
    S.preview.outcome.value = {
      failed: engine.jobs.filter(j => j.status === 'failed').map(j => ({ ...j })),
      halted: engine.stats.haltReason,
      stopped: cutShort(engine.jobs),
    };
  }
  if (kind === 'delete') {
    clearTimeout(persistTimer);
    persistTimer = 0;
    persistSession(true);
    S.run.last.value = { jobs: engine.jobs.map(j => ({ ...j })), stats: { ...engine.stats }, recent: [...S.run.recent.items] };
  }
  if (kind !== 'auto') announceEnd(kind);
  return true;
}

/** What went wrong in the last run, in a few words. Null = nothing. */
export function runProblem(): string | null {
  const { haltReason } = engine.stats;
  if (haltReason) return t(`halt.${haltReason}`);
  const failed = engine.jobs.find(j => j.status === 'failed');
  if (failed) return `${failed.target.label} : ${jobError(failed.error ?? '')}`;
  return cutShort(engine.jobs) ? null : shortfall(engine.stats, engine.jobs);
}

function announceEnd(kind: 'delete' | 'preview') {
  const s = engine.stats;
  const { sound, notify } = S.settings.peek();
  const problem = runProblem();
  const counted = kind === 'delete' ? t('run.finishedBody', { done: s.done, failed: s.failed }) : t('run.previewBody', { n: s.matched });
  // Blocked after 10 items, or nothing could be read: that is not "done", nor "0 found".
  const nothing = kind === 'preview' && !s.matched;
  const stopped = cutShort(engine.jobs);
  const title = s.haltReason ? problem!
    : problem ? t(kind === 'delete' ? 'run.incompleteTitle' : nothing ? 'run.previewFailed' : 'run.previewIncomplete')
    : stopped ? t(kind === 'delete' ? 'run.stoppedTitle' : 'run.previewStopped')
    : t(kind === 'delete' ? 'run.finishedTitle' : 'run.previewTitle');
  if (problem) toastText('error', title);
  else if (sound && !stopped) playChime();
  if (notify) desktopNotify(`${APP_NAME} — ${title}`, [problem !== title && problem, !nothing || !problem ? counted : ''].filter(Boolean).join('\n'));
}

export async function startClean(kind: 'delete' | 'preview') {
  if (engine.isActive) return toast('warn', 'toast.busy');
  const account = readyAccount();
  if (!account) return;
  const built = buildFilter();
  if ('error' in built) return toast('error', built.error);
  // The conversation may have changed since the last look at the page.
  followPage();
  const targets = buildTargets();
  if (!targets.length) {
    return toast('warn', S.target.categories.value.includes('dms') ? 'toast.openConversation' : 'toast.noTarget');
  }
  if (kind === 'delete' && !(await confirmDeletion(targets))) return;
  await runNow({ targets, kind, options: engineOptions(built, kind === 'preview'), oldestFirst: built.oldestFirst, account });
}

/** Turns archived / previewed records back into items the drivers can act on. */
export function recordToItem(r: ItemRecord): Item {
  return {
    key: r.key,
    category: r.category,
    mediaId: r.mediaId,
    userId: r.userId,
    threadId: r.threadId,
    text: r.text,
    owner: r.owner,
    timestamp: r.timestamp ? Date.parse(r.timestamp) : null,
    url: r.url,
    thumb: r.thumb,
    kind: r.kind,
  };
}

export async function deletePreviewSelection() {
  if (engine.isActive) return toast('warn', 'toast.busy');
  const account = readyAccount();
  if (!account) return;
  if (S.preview.account !== account) return toast('warn', 'toast.otherPreview');
  const ticks = S.preview.ticks.peek();
  const chosen = S.preview.results.items.filter(r => S.isTicked(r, ticks));
  if (!chosen.length) return toast('warn', 'toast.nothingSelected');
  const built = buildFilter();
  if ('error' in built) return toast('error', built.error);
  const byCategory = new Map<Category, ItemRecord[]>();
  for (const r of chosen) byCategory.set(r.category, [...(byCategory.get(r.category) ?? []), r]);
  const postAction = S.target.postAction.peek();
  const targets: JobTarget[] = ORDER.filter(c => byCategory.has(c)).flatMap((c): JobTarget[] => {
    const items = byCategory.get(c)!;
    if (c !== 'dms') return [{ ...(targetFor(c, postAction) ?? { category: c, label: categoryLabel(c) }), items: items.map(recordToItem), verify: true, chosen: true }];
    // The conversation is the one of the messages, whatever is open on screen by now.
    return [...new Set(items.map(r => r.threadId))].map(threadId => {
      const own = items.filter(r => r.threadId === threadId);
      return { category: c, label: own[0].where, threadId, items: own.map(recordToItem), verify: true, chosen: true };
    });
  });
  if (!(await confirmDeletion(targets, { exportOf: foreignExport(S.preview.exportOf) }))) return;
  await runNow({ targets, kind: 'delete', options: engineOptions(built, false), oldestFirst: built.oldestFirst, account });
}

export const toggleTick = (r: ItemRecord) => {
  const { all, except } = S.preview.ticks.peek();
  const next = new Set(except);
  if (!next.delete(S.recordId(r))) next.add(S.recordId(r));
  S.preview.ticks.value = { all, except: next };
};
export const tickAll = (all: boolean) => (S.preview.ticks.value = { all, except: new Set() });

// ---- data export -------------------------------------------------------------------------------

export async function loadPackage(files: File[]) {
  if (!files.length) return;
  batch(() => {
    S.pkg.loading.value = true;
    S.pkg.error.value = null;
  });
  await sleep(30); // let the "reading" state paint before the synchronous unzip
  try {
    const data = await parsePackageFiles(files);
    S.pkg.data.value = data;
    log('success', 'log.packageLoaded', {
      likes: data.likes.length, saved: data.saved.length, following: data.following.length, comments: data.comments.length,
    });
  } catch (err) {
    S.pkg.error.value = (err as Error).message || String(err);
  } finally {
    S.pkg.loading.value = false;
  }
}

async function parsePackageFiles(files: File[]) {
  const data = await parseExportInput(files);
  if (!data.files) throw new Error(t('pkg.nothingFound'));
  // Following entries only carry usernames: mark who follows you back, from the same export.
  if (data.followers.length) {
    const followers = new Set(data.followers.map(f => f.username));
    for (const it of data.following) it.flags = { followsYou: followers.has(it.owner) };
  }
  return data;
}

/** Items of each export section that pass the current filters. */
export function packageMatches(): Record<S.PackageSection, Item[]> | null {
  const data = S.pkg.data.value;
  const built = buildFilter();
  if (!data || 'error' in built) return null;
  const match = createMatcher(built.filter, { serverDates: false, needFlags: true });
  return {
    likes: data.likes.filter(i => match(i) === null),
    saved: data.saved.filter(i => match(i) === null),
    following: data.following.filter(i => match(i) === null),
  };
}

const SECTION_CATEGORY: Record<S.PackageSection, Category> = { likes: 'likes', saved: 'saved', following: 'following' };

export async function startPackageClean(kind: 'delete' | 'preview') {
  if (engine.isActive) return toast('warn', 'toast.busy');
  const account = readyAccount();
  if (!account) return;
  const built = buildFilter();
  if ('error' in built) return toast('error', built.error);
  const matches = packageMatches();
  if (!matches) return;
  const targets: JobTarget[] = [];
  for (const section of ['likes', 'saved', 'following'] as const) {
    if (!S.pkg.sections.value.has(section) || !matches[section].length) continue;
    const category = SECTION_CATEGORY[section];
    targets.push({ category, label: `${categoryLabel(category)} (${t('pkg.fromExport')})`, items: matches[section], chosen: true });
  }
  if (!targets.length) return toast('warn', 'toast.nothingSelected');
  const exportOf = S.pkg.data.peek()?.username ?? null;
  if (kind === 'delete' && !(await confirmDeletion(targets, { exportOf: foreignExport(exportOf) }))) return;
  await runNow({ targets, kind, options: engineOptions(built, kind === 'preview'), oldestFirst: built.oldestFirst, account, exportOf });
}

// ---- resumable sessions ------------------------------------------------------------------------------

const MAX_SAVED_ITEMS = 5000;
/** Below that many items, the browser's storage is simply full. */
const MIN_SAVED_ITEMS = 50;
let persistTimer = 0;
let droppedBefore = 0;
/** Items that fit in the browser's storage, which is shared with Instagram. */
let savedRoom = MAX_SAVED_ITEMS;
/** Names of cleaned items kept for the check, for each of these. They give way first: what is left to do matters more. */
const NAMES = 4;
let namesEach = NAMES;
/** Texts are cut when they don't fit: the archive of a resumed cleanup then only has their beginning. */
let shortTexts = false;

function schedulePersist() {
  if (persistTimer || lastKind !== 'delete') return;
  persistTimer = window.setTimeout(() => {
    persistTimer = 0;
    persistSession(false);
  }, 2500);
}

/** Picked items already cleaned, and not checked yet: some may come back. */
const unchecked = (j: Job) => [...(j.cleaned ?? j.toCheck ?? [])];

/** Everything asked for was done, and checked. */
const isFinished = (j: Job) => j.status === 'done' || j.status === 'skipped' || (!!j.target.items && (j.pass ?? 1) > 1 && !unchecked(j).length);

/** Only what is needed to go on. */
const slim = (it: Item): Item => ({ ...it, thumb: null, text: shortTexts ? truncate(it.text, 200) : it.text });

/** What is left to do, with `budget` items at most, and how many of the user's picks did not fit. */
function remaining(lasting: Job[], budget: number) {
  let dropped = droppedBefore;
  let unverified = 0;
  const jobs: Job[] = [];
  for (const job of lasting) {
    const j: Job = { ...job, cursor: undefined, pass: undefined, cleaned: undefined, toCheck: undefined };
    if (isFinished(job)) {
      jobs.push({ ...j, status: j.status === 'skipped' ? 'skipped' : 'done', target: { ...j.target, items: undefined } });
      continue;
    }
    const { items, chosen } = j.target;
    // In its second pass, a list was gone through: what is left is the check.
    const start = (job.pass ?? 1) > 1 ? Infinity : Number(/^i:(\d+)$/.exec(job.cursor ?? '')?.[1] ?? 0);
    const rest = items?.slice(start) ?? [];
    if (!items || (rest.length > budget && !chosen)) {
      // Listings restart from the top: what was cleaned is gone anyway. Same for a list too big to store.
      jobs.push({ ...j, target: { ...j.target, items: undefined } });
      continue;
    }
    // Picked by the user: listing again would also take what they left out. Keep what fits.
    const kept = rest.slice(0, budget);
    dropped += rest.length - kept.length;
    budget -= kept.length;
    const cleaned = unchecked(job);
    const toCheck = cleaned.slice(-Math.ceil(namesEach * savedRoom));
    unverified += cleaned.length - toCheck.length;
    if (kept.length || toCheck.length) jobs.push({ ...j, toCheck, target: { ...j.target, items: kept.map(slim) } });
  }
  return { jobs, dropped, unverified };
}

function persistSession(final: boolean) {
  if (!lastOptions || !runAccount || lastKind !== 'delete') return;
  // Direct messages are never written to disk: they can't be resumed later.
  const lasting = engine.jobs.filter(j => j.target.category !== 'dms');
  if (!lasting.length) return;
  if (lasting.every(isFinished)) {
    S.saveSession(runAccount, null);
    if (final && droppedBefore) {
      log('warn', 'log.sessionDropped', { n: droppedBefore });
      toast('warn', 'session.dropped', { n: droppedBefore });
    }
    return;
  }
  // The filters will read the texts again: cut, some items would no longer match.
  const textsMatter = !!(runFilter.content.trim() || runFilter.pattern.trim());
  while (savedRoom >= MIN_SAVED_ITEMS) {
    const { jobs, dropped, unverified } = remaining(lasting, savedRoom);
    const snapshot = { savedAt: Date.now(), account: runAccount, options: lastOptions, oldestFirst: runOldestFirst, jobs, dropped, unverified };
    if (S.saveSession(runAccount, snapshot)) {
      if (final && dropped) log('warn', 'log.sessionTrimmed', { n: dropped });
      return;
    }
    if (!shortTexts && !textsMatter) shortTexts = true;
    else if (namesEach > 1 / 16) namesEach /= 2;
    else {
      savedRoom = Math.floor(savedRoom / 2);
      namesEach = NAMES;
    }
  }
  // Better nothing than an older state of it.
  S.saveSession(runAccount, null);
  if (final) {
    log('warn', 'log.sessionNotSaved');
    toast('warn', 'session.notSaved');
  }
}

/** When the interrupted cleanup was first started. */
export const sessionStart = (snap: S.SessionSnapshot) => Math.min(snap.savedAt, ...snap.jobs.map(j => j.startedAt ?? Infinity));

export async function resumeSession() {
  if (engine.isActive) return toast('warn', 'toast.busy');
  const account = readyAccount();
  if (!account) return;
  // Another tab may have finished it, or forgotten it.
  S.reloadSessions();
  const snap = S.savedSession.peek();
  if (!snap) return toast('info', 'session.gone');
  if (snap.account !== account) return toast('warn', 'toast.accountChanged');
  const relists = relisted(snap);
  if (relists.length) {
    if (!(await confirmDeletion(jobsLeft(snap).map(j => j.target), { relists }))) return;
    S.reloadSessions();
    if (S.savedSession.peek()?.savedAt !== snap.savedAt) return toast('info', 'session.gone');
  }
  if (snap.unverified) log('warn', 'log.sessionUnverified', { n: snap.unverified });
  const startedAt = sessionStart(snap);
  const jobs = snap.jobs
    // A picked list without its items would turn into "clean everything".
    .filter(j => j.status === 'done' || j.status === 'skipped' || j.target.items || !(j.target.chosen || j.target.verify))
    .map((j): Job => {
      const over = j.status === 'done' || j.status === 'skipped';
      return {
        // New ids: numbering starts again with each page. So do the figures: they are the ones of this run.
        ...createJob(j.target, newJobId()),
        status: over ? j.status : 'pending',
        total: over ? 0 : null,
        // What was posted or liked since then was not part of it.
        startedAt,
        resumed: true,
        toCheck: j.toCheck,
        // The list was not given in full, and it is not read again: the rest is still there.
        partial: over || j.target.items ? j.partial : undefined,
      };
    });
  const options: EngineOptions = {
    ...snap.options,
    ...speedValues(),
    adaptive: S.settings.value.adaptive,
  };
  await runNow({ targets: jobs.map(j => j.target), kind: 'delete', options, oldestFirst: snap.oldestFirst ?? false, account, jobs, dropped: snap.dropped ?? 0 });
}

export function discardSession() {
  clearTimeout(persistTimer);
  persistTimer = 0;
  const account = S.ig.me.peek()?.pk;
  if (account) S.saveSession(account, null);
}

// ---- exports ------------------------------------------------------------------------------------------

export function exportRecords(records: ItemRecord[], format: ArchiveFormat, name: string) {
  const file = `${name}-${timestampForFile()}`;
  const credit = { text: BRAND, url: REPO_URL };
  if (format === 'json') downloadFile(archiveToJson(records, credit), `${file}.json`, 'application/json');
  else if (format === 'csv') downloadFile(archiveToCsv(records), `${file}.csv`, 'text/csv;charset=utf-8');
  else downloadFile(archiveToHtml(records, name, categoryLabels(), credit), `${file}.html`, 'text/html;charset=utf-8');
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast('success', 'toast.copied');
  } catch { /* clipboard blocked */ }
}

