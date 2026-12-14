import { computed, effect, signal } from '@preact/signals';
import type { ParsedExport } from '../core/datapackage';
import type { DmListing } from '../core/dms';
import type { HaltReason } from '../core/api';
import {
  CleanEngine, type EngineOptions, type EngineStats, type EngineStatus, type Job, type LogLevel, type PostAction,
} from '../core/engine';
import { defaultFilter, type ItemFilter } from '../core/filters';
import type { Category, IgUser, ItemRecord } from '../core/types';
import { currentLang, detectLang, type Params } from '../i18n';
import type { IgLocation } from '../platform/igDom';
import { load, onStored, remove, save } from '../platform/storage';

// ---- settings ----------------------------------------------------------------

export type SpeedPreset = 'safe' | 'balanced' | 'fast' | 'custom';

/** Instagram is much quicker than Discord to flag accounts: even "fast" stays human-paced. */
export const SPEED_PRESETS: Record<Exclude<SpeedPreset, 'custom'>, { listDelay: number; actionDelay: number }> = {
  safe: { listDelay: 4000, actionDelay: 6000 },
  balanced: { listDelay: 2500, actionDelay: 3500 },
  fast: { listDelay: 1500, actionDelay: 2000 },
};

export interface Settings {
  lang: 'auto' | 'fr' | 'en';
  theme: 'auto' | 'dark' | 'light';
  /** Floating button in the corner of Instagram. */
  fab: boolean;
  speed: SpeedPreset;
  listDelay: number;
  actionDelay: number;
  adaptive: boolean;
  maxAttempts: number;
  /** Your activity: listing passes to catch comments / likes that come back. */
  maxPasses: number;
  /** Safety pause every N actions (0 = never)… */
  cooldownEvery: number;
  /** …for this many minutes. */
  cooldownMinutes: number;
  confirm: boolean;
  privacy: boolean;
  archive: boolean;
  notify: boolean;
  sound: boolean;
  /** Master switch for automatic cleanup rules. */
  auto: boolean;
}

export const defaultSettings: Settings = {
  lang: 'auto',
  theme: 'auto',
  fab: true,
  speed: 'balanced',
  listDelay: SPEED_PRESETS.balanced.listDelay,
  actionDelay: SPEED_PRESETS.balanced.actionDelay,
  adaptive: true,
  maxAttempts: 3,
  maxPasses: 3,
  cooldownEvery: 150,
  cooldownMinutes: 10,
  confirm: true,
  privacy: false,
  archive: true,
  notify: true,
  sound: true,
  auto: true,
};

export interface UiFilter extends Omit<ItemFilter, 'keepAccounts' | 'onlyAccounts'> {
  /** Accounts to spare, as typed ("@a, b"). */
  keepText: string;
  /** Only these accounts, as typed. */
  onlyText: string;
  /** "Older than N days": relative, recomputed at each run (wins over beforeDate). */
  olderThanDays: number | null;
  /** Your activity: start with the oldest comments / likes. */
  oldestFirst: boolean;
}

export function defaultUiFilter(): UiFilter {
  const { keepAccounts: _k, onlyAccounts: _o, ...rest } = defaultFilter();
  return { ...rest, keepText: '', onlyText: '', olderThanDays: null, oldestFirst: false };
}

export const settings = signal<Settings>(defaultSettings);
export const filter = signal<UiFilter>(defaultUiFilter());

export const updateSettings = (patch: Partial<Settings>) => (settings.value = { ...settings.value, ...patch });
/** Instagram may be why the rules are off: only the user turns them back on. */
export const resetSettings = () => (settings.value = { ...defaultSettings, auto: settings.peek().auto });
export const updateFilter = (patch: Partial<UiFilter>) => (filter.value = { ...filter.value, ...patch });

export function activeFilterCount(f: UiFilter): number {
  return [
    !!f.content.trim(), !!f.pattern.trim(), f.kinds.length > 0, !!(f.afterDate || f.beforeDate || f.olderThanDays),
    !!f.keepText.trim(), !!f.onlyText.trim(), f.notFollowingBack, f.skipVerified, f.oldestFirst,
  ].filter(Boolean).length;
}

// ---- window / navigation -----------------------------------------------------------

export type Tab = 'wipe' | 'auto' | 'package' | 'stats' | 'archive' | 'logs' | 'settings';
export type WipeView = 'form' | 'run' | 'results';
export interface Rect { x: number; y: number; w: number; h: number }

export const MIN_W = 460;
export const MIN_H = 380;

export function defaultRect(): Rect {
  if (window.innerWidth < 320 || window.innerHeight < 240) return { x: 40, y: 40, w: 860, h: 640 };
  const w = Math.min(860, window.innerWidth - 32);
  const h = Math.min(640, window.innerHeight - 48);
  return { x: Math.max(16, window.innerWidth - w - 24), y: 24, w, h };
}

export function clampRect(r: Rect): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // Hidden or minimised windows can briefly report a 0×0 viewport: keep the last good rect.
  if (vw < 320 || vh < 240) return r;
  const w = Math.max(Math.min(MIN_W, vw - 16), Math.min(r.w, vw - 16));
  const h = Math.max(Math.min(MIN_H, vh - 16), Math.min(r.h, vh - 16));
  return {
    w,
    h,
    x: Math.min(Math.max(8, r.x), Math.max(8, vw - w - 8)),
    y: Math.min(Math.max(8, r.y), Math.max(8, vh - h - 8)),
  };
}

export const ui = {
  open: signal(false),
  tab: signal<Tab>('wipe'),
  rect: signal<Rect>({ x: 0, y: 0, w: 860, h: 640 }),
  wipeView: signal<WipeView>('form'),
  filtersOpen: signal(true),
  igLight: signal(true),
};

export const isLight = computed(() => {
  const theme = settings.value.theme;
  return theme === 'auto' ? ui.igLight.value : theme === 'light';
});

// ---- what to clean ---------------------------------------------------------------------

export const target = {
  categories: signal<Category[]>(['comments']),
  postAction: signal<PostAction>('archive'),
};

// ---- presets -------------------------------------------------------------------------------

export interface Preset {
  id: string;
  name: string;
  filter: UiFilter;
  categories: Category[];
  postAction: PostAction;
}

export const presets = signal<Preset[]>([]);

/** Presets as stored, which another tab may have changed. */
export const storedPresets = () => load<Preset[]>('presets', presets.peek());

// ---- automatic cleanup rules -------------------------------------------------------------

export interface AutoRule {
  id: string;
  name: string;
  enabled: boolean;
  intervalHours: number;
  filter: UiFilter;
  /** Never 'dms': a rule can't rely on a conversation being open. */
  categories: Category[];
  postAction: PostAction;
  /** Id of the account the rule was made for: it never runs on another one. Missing in rules made before 1.1. */
  account?: string;
  /** It was running before the update to 1.1, which paused it: the user has not seen that yet. */
  pausedByUpdate?: boolean;
  createdAt: number;
  lastRunAt: number | null;
  /** `running`: how far it was when last noted. Stopped, then, if nothing more comes. */
  lastResult: { at: number; done: number; failed: number; stopped?: boolean; running?: boolean; error?: string } | null;
}

export const rules = signal<AutoRule[]>([]);

/** Rules as stored, which another tab may have changed. Those made before 1.1 wait to be tied to an account. */
export const storedRules = () => load<AutoRule[]>('rules', rules.peek()).map(r => (r.account || !r.enabled ? r : { ...r, enabled: false, pausedByUpdate: true }));

export type RunKind = 'delete' | 'preview' | 'auto';

// ---- instagram account -------------------------------------------------------------------

export type AccountState = 'detecting' | 'ok' | 'missing';

export interface Me extends IgUser {
  follower_count?: number;
  following_count?: number;
}

export const ig = {
  state: signal<AccountState>('detecting'),
  me: signal<Me | null>(null),
  location: signal<IgLocation>({ threadId: null, path: '/' }),
  threadTitle: signal<string | null>(null),
};

// ---- runs ---------------------------------------------------------------------------------

/** Append-only list with a version signal: cheap even with 100k entries. */
export class ListStore<T> {
  items: T[] = [];
  readonly version = signal(0);
  private timer = 0;

  constructor(private cap = Infinity) {}

  push(item: T) {
    this.items.push(item);
    if (this.items.length > this.cap) this.items.splice(0, this.items.length - this.cap);
    if (!this.timer) {
      this.timer = window.setTimeout(() => {
        this.timer = 0;
        this.version.value++;
      }, 150);
    }
  }

  /** Removes the most recent entry that matches. */
  drop(match: (item: T) => boolean) {
    let at = this.items.length - 1;
    while (at >= 0 && !match(this.items[at])) at--;
    if (at < 0) return;
    this.items.splice(at, 1);
    this.version.value++;
  }

  clear() {
    this.items = [];
    this.version.value++;
  }
}

export interface LogEntry {
  id: number;
  time: number;
  level: LogLevel;
  key: string;
  params?: Params;
  sensitive?: boolean;
}

/** How a cleanup ended. */
export interface RunOutcome {
  jobs: Job[];
  stats: EngineStats;
  recent: ItemRecord[];
}

export const run = {
  status: signal<EngineStatus>('idle'),
  kind: signal<RunKind>('delete'),
  /** The automatic rule behind the current/last run. */
  rule: signal<{ id: string; name: string } | null>(null),
  /** The user's last cleanup. Kept apart: a rule may start right after it. */
  last: signal<RunOutcome | null>(null),
  /** While a rule runs, or after it: show it in place of the user's last cleanup. */
  showRule: signal(false),
  /** Another Instagram tab is cleaning. */
  elsewhere: signal(false),
  stats: signal<EngineStats>(CleanEngine.emptyStats()),
  jobs: signal<Job[]>([]),
  /** Direct messages are read and cleaned through the open page: the conversation must stay open. */
  onScreen: signal(false),
  recent: new ListStore<ItemRecord>(40),
};

export const logs = new ListStore<LogEntry>(3000);
export const archive = new ListStore<ItemRecord>();

/** An account can be in two lists at once: the category is part of the identity. */
export const recordId = (r: { category: Category; key: string }) => `${r.category}:${r.key}`;

export interface Ticks {
  all: boolean;
  except: Set<string>;
}
export const isTicked = (r: ItemRecord, ticks = preview.ticks.value) => ticks.all !== ticks.except.has(recordId(r));

export const preview = {
  results: new ListStore<ItemRecord>(),
  /** Everything is ticked but the exceptions, or nothing is but them: also decides for what is found later. */
  ticks: signal<Ticks>({ all: true, except: new Set() }),
  /** How the preview ended. Kept apart: an automatic rule may run while its results are on screen. */
  outcome: signal<{ failed: Job[]; halted: HaltReason | null; stopped: boolean } | null>(null),
  /** Username in the data export the results come from. */
  exportOf: null as string | null,
  /** What was read of the conversation, when the preview has messages. */
  dms: signal<DmListing | null>(null),
  /** Account the results belong to. */
  account: null as string | null,
};

export interface SessionSnapshot {
  savedAt: number;
  /** Account it was started on: never resumed on another one. */
  account: string;
  options: EngineOptions;
  oldestFirst?: boolean;
  jobs: Job[];
  /** Items picked by the user that did not fit: they will not be resumed. */
  dropped?: number;
  /** Items cleaned before the interruption that are too many to be checked again. */
  unverified?: number;
}
/** Interrupted cleanups, one per account. */
export const sessions = signal<Record<string, SessionSnapshot>>({});
/** The one of the account logged in. */
export const savedSession = computed<SessionSnapshot | null>(() => sessions.value[ig.me.value?.pk ?? ''] ?? null);

const storedSessions = () => load<Record<string, SessionSnapshot>>('sessions', {});

/** Another tab may have finished a cleanup, or forgotten it. */
export const reloadSessions = () => (sessions.value = storedSessions());

/** False when there is no room for it: nothing changes then. */
export function saveSession(account: string, snapshot: SessionSnapshot | null): boolean {
  const all = { ...storedSessions() };
  if (snapshot) all[account] = snapshot;
  else delete all[account];
  if (!save('sessions', all, true)) return false;
  sessions.value = all;
  return true;
}

// ---- data export ----------------------------------------------------------------------------

export type PackageSection = 'likes' | 'saved' | 'following';

export const pkg = {
  data: signal<ParsedExport | null>(null),
  loading: signal(false),
  error: signal<string | null>(null),
  sections: signal<Set<PackageSection>>(new Set(['likes'])),
};

// ---- toasts & dialogs ----------------------------------------------------------------------------

export interface Toast {
  id: number;
  kind: 'info' | 'success' | 'warn' | 'error';
  text: string;
}
export const toasts = signal<Toast[]>([]);

export interface ConfirmDialog {
  categories: Category[];
  /** Conversations about to be cleaned. */
  conversations: string[];
  count: number | null;
  postAction: PostAction;
  /** The items come from the data export of another account, or maybe so when the name of this one is not known. */
  exportOf?: { owner: string; sure: boolean };
  /** Jobs left in an interrupted cleanup that this one will replace. */
  forgets: number;
  /** Resuming: lists without dates that will be read again, with what was added since. */
  relists: string[];
  resolve: (ok: boolean) => void;
}
export const confirmDialog = signal<ConfirmDialog | null>(null);

// ---- persistence ------------------------------------------------------------------------------

export function initState() {
  settings.value = { ...defaultSettings, ...load('settings', defaultSettings) };
  filter.value = { ...defaultUiFilter(), ...load('filter', defaultUiFilter()) };
  ui.rect.value = clampRect(load('rect', defaultRect()));
  ui.tab.value = load<Tab>('tab', 'wipe');
  ui.filtersOpen.value = load('filtersOpen', true);
  target.categories.value = load<Category[]>('categories', ['comments']);
  target.postAction.value = load<PostAction>('postAction', 'archive');
  presets.value = storedPresets();
  rules.value = storedRules();
  reloadSessions();
  // Interrupted cleanups saved before 1.1 don't say which account they belong to.
  remove('session');

  effect(() => void save('settings', settings.value));
  effect(() => void save('filter', filter.value));
  effect(() => void save('tab', ui.tab.value));
  effect(() => void save('filtersOpen', ui.filtersOpen.value));
  effect(() => void save('categories', target.categories.value));
  effect(() => void save('postAction', target.postAction.value));
  effect(() => void save('presets', presets.value));
  effect(() => void save('rules', rules.value));
  // The other Instagram tabs follow: switching the rules off in one must stop them all.
  onStored('presets', () => (presets.value = storedPresets()));
  onStored('sessions', reloadSessions);
  onStored('settings', () => (settings.value = { ...defaultSettings, ...load('settings', defaultSettings) }));
  onStored('rules', () => (rules.value = storedRules()));
  effect(() => {
    const lang = settings.value.lang;
    currentLang.value = lang === 'auto' ? detectLang() : lang;
  });
}

export const saveRect = () => save('rect', ui.rect.value);
