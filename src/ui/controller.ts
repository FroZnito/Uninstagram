/** Glue between the UI state and the engine / Instagram. */

import { batch, effect } from '@preact/signals';
import { IgApiError, InstagramApi } from '../core/api';
import { archiveToCsv, archiveToHtml, archiveToJson, type ArchiveFormat } from '../core/archive';
import { parseExportInput } from '../core/datapackage';
import { createDrivers } from '../core/drivers';
import {
  CleanEngine, createJob, type EngineOptions, type Job, type JobTarget, type LogLevel, type PostAction,
} from '../core/engine';
import { compileRegex, createMatcher, defaultFilter, parseAccounts, type ItemFilter } from '../core/filters';
import type { Category, Item, ItemRecord } from '../core/types';
import { downloadFile, sleep, timestampForFile } from '../core/util';
import { t, type I18nKey, type Params } from '../i18n';
import { createDmDriver } from '../platform/dmDriver';
import { readThreadTitle, watchLocation } from '../platform/igDom';
import { desktopNotify, playChime } from '../platform/notify';
import { csrfToken, getBloksTokens, nativeFetch, sessionUserId, wwwClaim } from '../platform/session';
import { remove, save } from '../platform/storage';
import { APP_NAME, BRAND, REPO_URL } from './constants';
import { categoryLabel, categoryLabels, daysAgoLocal, truncate } from './format';
import * as S from './state';

export const api = new InstagramApi({
  getCsrf: csrfToken,
  getClaim: wwwClaim,
  getBloksTokens,
  fetch: nativeFetch,
});

// ---- logs & toasts -------------------------------------------------------------

let logId = 0;
export function log(level: LogLevel, key: string, params?: Params, sensitive = false) {
  S.logs.push({ id: ++logId, time: Date.now(), level, key, params, sensitive });
}

let toastId = 0;
export function toast(kind: S.Toast['kind'], key: I18nKey, params?: Params) {
  const id = ++toastId;
  S.toasts.value = [...S.toasts.value, { id, kind, text: t(key, params) }].slice(-4);
  setTimeout(() => dismissToast(id), 4500);
}
export const dismissToast = (id: number) => (S.toasts.value = S.toasts.value.filter(x => x.id !== id));

// ---- engine ----------------------------------------------------------------------

let lastOptions: EngineOptions | null = null;
/** Filter of the run in progress (the drivers read the date window and options from it). */
let runFilter: ItemFilter = defaultFilter();
let runOldestFirst = false;

const drivers = createDrivers({
  api,
  meId: () => S.ig.me.peek()?.pk ?? sessionUserId(),
  filter: () => runFilter,
  oldestFirst: () => runOldestFirst,
  log: (level, key, params) => log(level, key, params),
  dms: () => createDmDriver(),
});

export const engine = new CleanEngine(drivers, {
  onLog: (level, key, params) => log(level, key, params),
  onUpdate: () => scheduleSync(),
  onRecord: rec => onRecord(rec),
  onCheckpoint: () => schedulePersist(),
}, {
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

const LOOKUP_TIMEOUT = 15_000;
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
  try {
    const me = await api.ownAccount(id, current.signal);
    if (lookup === current) S.ig.me.value = me;
  } catch (err) {
    // Only a clear "log in again" counts: an HTML page that mentions the login screen proves nothing.
    if (lookup === current && err instanceof IgApiError && err.kind === 'login' && (err.body || err.status === 401)) {
      lookup = null;
      refusedId = id;
      signedOut();
      return false;
    }
    if (lookup === current) log('debug', 'log.noAccountName', { reason: (err as Error).message });
  } finally {
    clearTimeout(timer);
  }
  if (lookup !== current) return S.ig.state.value === 'ok';
  lookup = null;
  const name = S.ig.me.value?.username;
  log('success', 'log.loggedIn', { name: name ? `@${name}` : `ID ${id}` });
  return true;
}

export function initInstagram() {
  watchLocation(loc => {
    S.ig.location.value = loc;
    S.ig.threadTitle.value = null;
    if (loc.threadId) {
      // The header renders a little after the route changes.
      let tries = 0;
      const read = () => {
        const title = readThreadTitle();
        if (title) S.ig.threadTitle.value = title;
        else if (++tries < 10 && S.ig.location.peek().threadId === loc.threadId) setTimeout(read, 600);
      };
      setTimeout(read, 400);
    }
  });
  void refreshAccount();
  // Logging in / out happens in the same tab: keep an eye on the session cookie.
  setInterval(() => {
    const id = sessionUserId();
    const known = S.ig.me.peek()?.pk ?? null;
    if (id !== known || (id && S.ig.state.peek() !== 'ok')) void refreshAccount();
  }, 4000);
}

// ---- building runs ------------------------------------------------------------------------

export interface BuiltFilter {
  filter: ItemFilter;
  oldestFirst: boolean;
}

export function buildFilter(f: S.UiFilter = S.filter.value): BuiltFilter | { error: I18nKey } {
  if (compileRegex(f.pattern).error) return { error: 'toast.badRegex' };
  const { keepText, onlyText, olderThanDays, oldestFirst, ...rest } = f;
  // Relative period: computed now, so a saved preset / rule keeps meaning "older than N days".
  const beforeDate = olderThanDays ? daysAgoLocal(olderThanDays) : rest.beforeDate;
  const keepAccounts = parseAccounts(keepText);
  const me = S.ig.me.peek()?.username;
  return {
    filter: { ...rest, beforeDate, keepAccounts: me ? keepAccounts.filter(a => a !== me.toLowerCase()) : keepAccounts, onlyAccounts: parseAccounts(onlyText) },
    oldestFirst,
  };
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
  S.presets.value = [...S.presets.peek().filter(p => p.name !== clean), preset];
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

export const deletePreset = (id: string) => (S.presets.value = S.presets.peek().filter(p => p.id !== id));

// ---- confirmation ---------------------------------------------------------------------------

export const TYPE_TO_CONFIRM_ABOVE = 500;

function confirmDeletion(targets: JobTarget[]): Promise<boolean> {
  const known = targets.every(x => x.items);
  return new Promise<boolean>(resolve => {
    S.confirmDialog.value = {
      categories: targets.map(x => x.category),
      count: known ? targets.reduce((n, x) => n + (x.items?.length ?? 0), 0) : null,
      postAction: targets.find(x => x.category === 'posts')?.postAction ?? 'archive',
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

export async function runJobs(targets: JobTarget[], kind: S.RunKind, options: EngineOptions, oldestFirst: boolean, existing?: Job[]) {
  const jobs = existing ?? targets.map(target => createJob(target, `job-${++jobSeq}`));
  lastOptions = options;
  lastKind = kind;
  runFilter = options.filter;
  runOldestFirst = oldestFirst;
  batch(() => {
    S.run.kind.value = kind;
    S.run.recent.clear();
    if (kind === 'preview') {
      S.preview.results.clear();
      S.preview.excluded.value = new Set();
    }
    if (kind !== 'auto') {
      // Automatic runs stay in the background: never pull the user away from what they are doing.
      S.run.ruleName.value = null;
      S.ui.tab.value = 'wipe';
      S.ui.wipeView.value = kind === 'preview' ? 'results' : 'run';
    }
    if (kind === 'delete') S.savedSession.value = null;
  });
  await engine.run(jobs, options);
  syncNow();
  if (kind === 'delete') persistSession(true);
  if (kind !== 'auto') announceEnd(kind);
  if (engine.stats.haltReason) toast('error', `halt.${engine.stats.haltReason}` as I18nKey);
}

function announceEnd(kind: 'delete' | 'preview') {
  const s = engine.stats;
  const s2 = S.settings.value;
  const [title, body] = kind === 'delete'
    ? [t('run.finishedTitle'), t('run.finishedBody', { done: s.done, failed: s.failed })]
    : [t('run.previewTitle'), t('run.previewBody', { n: s.matched })];
  if (s2.sound) playChime();
  if (s2.notify) desktopNotify(`${APP_NAME} — ${title}`, body);
}

export async function startClean(kind: 'delete' | 'preview') {
  if (engine.isActive) return toast('warn', 'toast.busy');
  if (S.ig.state.value !== 'ok') return toast('error', 'toast.noAccount');
  const built = buildFilter();
  if ('error' in built) return toast('error', built.error);
  const targets = buildTargets();
  if (!targets.length) {
    return toast('warn', S.target.categories.value.includes('dms') ? 'toast.openConversation' : 'toast.noTarget');
  }
  if (kind === 'delete' && S.settings.value.confirm && !(await confirmDeletion(targets))) return;
  await runJobs(targets, kind, engineOptions(built, kind === 'preview'), built.oldestFirst);
}

/** Turns archived / previewed records back into items the drivers can act on. */
export function recordToItem(r: ItemRecord): Item {
  return {
    key: r.key,
    category: r.category,
    mediaId: r.mediaId,
    userId: r.userId,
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
  const excluded = S.preview.excluded.value;
  const chosen = S.preview.results.items.filter(r => !excluded.has(r.key));
  if (!chosen.length) return toast('warn', 'toast.nothingSelected');
  const built = buildFilter();
  if ('error' in built) return toast('error', built.error);
  const byCategory = new Map<Category, ItemRecord[]>();
  for (const r of chosen) byCategory.set(r.category, [...(byCategory.get(r.category) ?? []), r]);
  const postAction = S.target.postAction.peek();
  const targets: JobTarget[] = ORDER.filter(c => byCategory.has(c)).map(c => ({
    ...(targetFor(c, postAction) ?? { category: c, label: categoryLabel(c) }),
    items: byCategory.get(c)!.map(recordToItem),
    verify: true,
  }));
  if (S.settings.value.confirm && !(await confirmDeletion(targets))) return;
  await runJobs(targets, 'delete', engineOptions(built, false), built.oldestFirst);
}

export const toggleExcluded = (key: string) => {
  const next = new Set(S.preview.excluded.value);
  if (!next.delete(key)) next.add(key);
  S.preview.excluded.value = next;
};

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
  const match = createMatcher(built.filter, { serverDates: false });
  return {
    likes: data.likes.filter(i => match(i) === null),
    saved: data.saved.filter(i => match(i) === null),
    following: data.following.filter(i => match(i) === null),
  };
}

const SECTION_CATEGORY: Record<S.PackageSection, Category> = { likes: 'likes', saved: 'saved', following: 'following' };

export async function startPackageClean(kind: 'delete' | 'preview') {
  if (engine.isActive) return toast('warn', 'toast.busy');
  if (S.ig.state.value !== 'ok') return toast('error', 'toast.noAccount');
  const built = buildFilter();
  if ('error' in built) return toast('error', built.error);
  const matches = packageMatches();
  if (!matches) return;
  const targets: JobTarget[] = [];
  for (const section of ['likes', 'saved', 'following'] as const) {
    if (!S.pkg.sections.value.has(section) || !matches[section].length) continue;
    const category = SECTION_CATEGORY[section];
    targets.push({ category, label: `${categoryLabel(category)} (${t('pkg.fromExport')})`, items: matches[section] });
  }
  if (!targets.length) return toast('warn', 'toast.nothingSelected');
  if (kind === 'delete' && S.settings.value.confirm && !(await confirmDeletion(targets))) return;
  await runJobs(targets, kind, engineOptions(built, kind === 'preview'), built.oldestFirst);
}

// ---- resumable sessions ------------------------------------------------------------------------------

const MAX_SAVED_ITEMS = 5000;
let persistTimer = 0;

function schedulePersist() {
  if (persistTimer || lastKind !== 'delete') return;
  persistTimer = window.setTimeout(() => {
    persistTimer = 0;
    persistSession(false);
  }, 2500);
}

function persistSession(final: boolean) {
  if (!lastOptions || lastKind !== 'delete') return;
  // Direct messages depend on the page: they can't be resumed later.
  const unfinished = engine.jobs.filter(j => j.status !== 'done' && j.status !== 'skipped' && j.target.category !== 'dms');
  if (!unfinished.length) {
    remove('session');
    S.savedSession.value = null;
    return;
  }
  let budget = MAX_SAVED_ITEMS;
  const jobs: Job[] = [];
  for (const j of engine.jobs) {
    if (j.target.category === 'dms') continue;
    if (!j.target.items || j.status === 'done' || j.status === 'skipped') {
      // Listings restart from the top: what was cleaned is gone anyway.
      jobs.push({ ...j, cursor: undefined, pass: undefined, target: { ...j.target, items: undefined } });
      continue;
    }
    const start = Number(/^i:(\d+)$/.exec(j.cursor ?? '')?.[1] ?? 0);
    const rest = j.target.items.slice(start);
    if (rest.length > budget) {
      // Too big to store: re-list it from scratch next time.
      jobs.push({ ...j, cursor: undefined, target: { ...j.target, items: undefined } });
      continue;
    }
    budget -= rest.length;
    jobs.push({ ...j, cursor: undefined, target: { ...j.target, items: rest } });
  }
  const snapshot: S.SessionSnapshot = { savedAt: Date.now(), options: lastOptions, jobs };
  save('session', snapshot);
  if (final) S.savedSession.value = snapshot;
}

export async function resumeSession() {
  const snap = S.savedSession.value;
  if (!snap || engine.isActive) return;
  if (S.ig.state.value !== 'ok') return toast('error', 'toast.noAccount');
  const jobs = snap.jobs.map(j => (j.status === 'done' || j.status === 'skipped' ? j : { ...j, status: 'pending' as const }));
  const options: EngineOptions = {
    ...snap.options,
    ...speedValues(),
    adaptive: S.settings.value.adaptive,
  };
  await runJobs(jobs.map(j => j.target), 'delete', options, false, jobs);
}

export function discardSession() {
  remove('session');
  S.savedSession.value = null;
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

