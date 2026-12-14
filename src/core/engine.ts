import { endsJob, IgApiError, isFatal, type HaltReason } from './api';
import { createMatcher, type ItemFilter, type SkipReason } from './filters';
import type { Category, Item, ItemRecord } from './types';
import { AbortedError, clamp, formatDuration, isAbortError, sleep as defaultSleep, type Sleeper } from './util';

// ---- jobs ---------------------------------------------------------------------------

export type PostAction = 'delete' | 'archive';

export interface JobTarget {
  category: Category;
  label: string;
  /** Exact items to process (preview selection, data package): no listing. */
  items?: Item[];
  /** The items were picked by the user: if the list is lost, never fall back on listing everything. */
  chosen?: boolean;
  /** posts: delete them or only archive them. */
  postAction?: PostAction;
  /** dms: the conversation. */
  threadId?: string;
  /**
   * Items picked in a preview: once cleaned, re-list the source (drivers that rescan) and retry
   * only those that came back. Never touches anything outside the selection.
   */
  verify?: boolean;
}

export type JobStatus = 'pending' | 'running' | 'done' | 'skipped' | 'failed' | 'stopped';

export interface Job {
  id: string;
  target: JobTarget;
  status: JobStatus;
  done: number;
  failed: number;
  skipped: number;
  matched: number;
  scanned: number;
  /** Items that came back after being cleaned (soft failures) and were tried again. */
  reappeared: number;
  /** Estimated number of candidates (null = unknown). */
  total: number | null;
  /** Listing cursor ("" = first page) or "i:N" for item lists. */
  cursor?: string;
  /** Your activity: content ids needed by the bulk actions. */
  ids?: number[];
  pass?: number;
  error?: string;
  /** When the cleanup began, kept when it is resumed later. */
  startedAt?: number;
  /** Taken up again after an interruption: lists start again from their first page. */
  resumed?: boolean;
  /** Not the first of its run: hours may go by before it is listed. */
  queued?: boolean;
  /** The source did not give everything: what it kept for itself is still there. */
  partial?: boolean;
  /** Picked items cleaned so far that may come back: known name → key they were recorded with. */
  cleaned?: DoneKeys;
  /** The same, from before an interruption: still to be checked, but not counted in this run. */
  toCheck?: [string, string][];
}

/** The run ended before these were over. A job that never got its turn is no different from one cut in the middle. */
export const cutShort = (jobs: Job[]) => jobs.some(j => j.status === 'stopped' || j.status === 'pending');

export function createJob(target: JobTarget, id: string): Job {
  return {
    id, target, status: 'pending', done: 0, failed: 0, skipped: 0, matched: 0, scanned: 0, reappeared: 0, total: null,
  };
}

export const jobProcessed = (j: Job) => j.done + j.failed + j.skipped + j.matched;

/**
 * What was posted or liked after the cleanup began is not part of it. Null where that can't
 * happen: the very first listing, newest first, has passed the top before anything new gets there.
 * `clockGap` turns the time of this computer into Instagram's.
 */
export const startLimit = (j: Job, clockGap: number, oldestFirst = false) =>
  (j.startedAt !== undefined && (j.resumed || j.queued || oldestFirst || (j.pass ?? 1) > 1) ? j.startedAt + clockGap : null);

/** The same thing under two names: a like from a data export doesn't know the author's number its key usually ends with. */
const sameId = (it: Item) => (it.category === 'likes' && it.mediaId ? it.mediaId : it.key);

// ---- drivers ----------------------------------------------------------------------------

export type Outcome = 'done' | 'gone' | 'forbidden' | 'failed' | 'uncertain';

export interface PageResult {
  items: Item[];
  /** null = no more pages. */
  cursor: string | null;
  /** Total number of items when the source knows it. */
  total?: number | null;
}

/** A rhythm of its own, for sources that don't follow the general delays and safety pauses. */
export interface Pacing {
  /** Time between the starts of two actions, from the user's "action delay". */
  interval(actionDelay: number): number;
  /** Random variation: 0.25 = up to 25 % more or less. */
  jitter: number;
  /** Never faster than this, whatever the settings. */
  floor: number;
  /** Breaks replacing the general safety pause, rarest first. Skipped when the user turned pauses off. */
  breaks: { every: number; ms: number }[];
}

/** How one category is listed and cleaned. */
export interface Driver {
  /** Lists one page. `cursor` is '' for the first page. */
  list(job: Job, cursor: string, signal: AbortSignal): Promise<PageResult>;
  /** Cleans a batch (at most `batchSize` items); one outcome per item. */
  act(job: Job, items: Item[], signal: AbortSignal): Promise<Outcome[]>;
  batchSize: number;
  /** Multiplier applied to the action delay (unfollowing must go slower than unliking). */
  pace: number;
  /** Replaces `pace` and the general safety pause. */
  pacing?: Pacing;
  /** Multiplier applied to the delay between two pages (default 1). */
  listPace?: number;
  /** The source already applied the date window. */
  serverDates: boolean;
  /**
   * List everything first, then act (lists whose cursor shifts when items disappear).
   * 'clean' = only when cleaning: previews show results as they come, and empty pages don't end the list.
   */
  collectFirst?: boolean | 'clean';
  /** Re-list after cleaning to catch items that came back or were skipped by a shifting cursor. */
  rescan?: boolean;
  /** When the last action really left, for sources whose actions may start with a long wait. */
  actedAt?: number;
  /** Keys reported as done that turned out to be refused later on, since the last call. */
  returned?(): string[];
  /** Once everything was tried: waits for the last answers to be final, before the last `returned`. */
  finish?(signal: AbortSignal): Promise<void>;
  /**
   * Optional setup before the first page (e.g. loading followers to know who follows back).
   * `step` is awaited between two requests: it waits, and throws when the run must not go on.
   */
  prepare?(job: Job, signal: AbortSignal, step: () => Promise<void>): Promise<void>;
  /** This setup is also needed for items that were given, not listed. */
  prepareItems?: boolean;
}

export type DriverProvider = (job: Job) => Driver;

// ---- options / events -------------------------------------------------------------------

export interface EngineOptions {
  filter: ItemFilter;
  /** Preview: find matching items without changing anything. */
  dryRun: boolean;
  listDelay: number;
  actionDelay: number;
  adaptive: boolean;
  maxAttempts: number;
  /** Safety pause: after this many actions (0 = never)… */
  cooldownEvery: number;
  /** …wait this long. */
  cooldownMs: number;
  /** Passes that clean, for drivers that rescan. One more only checks: what is still there counts as failed. */
  maxPasses: number;
}

export type EngineStatus = 'idle' | 'running' | 'paused' | 'stopping' | 'finished';
export type LogLevel = 'debug' | 'info' | 'success' | 'warn' | 'error';

export interface EngineStats {
  done: number;
  failed: number;
  skipped: number;
  matched: number;
  scanned: number;
  reappeared: number;
  rateLimits: number;
  rateLimitedMs: number;
  elapsedMs: number;
  delay: number;
  speedPerMin: number;
  etaMs: number | null;
  total: number | null;
  processed: number;
  /** Timestamp until which a safety pause runs (null = none). */
  cooldownUntil: number | null;
  /** Timestamp until which Instagram asked to wait (null = none). */
  limitedUntil: number | null;
  /** Why the run stopped early, if it did. */
  haltReason: HaltReason | null;
}

export interface EngineEvents {
  /** `key` is an i18n key, so the core stays language-agnostic. */
  onLog?(level: LogLevel, key: string, params?: Record<string, string | number>): void;
  onUpdate?(): void;
  onRecord?(record: ItemRecord): void;
  /** An item recorded as done was not: Instagram put it back. */
  onReturned?(key: string, job: Job): void;
  /** Called after each page so the caller can persist a resumable snapshot. */
  onCheckpoint?(): void;
}

export interface EngineDeps {
  sleep?: Sleeper;
  now?: () => number;
  /** Called before every step: throws when the run must not go on (another account logged in…). */
  guard?: () => void;
  /** Rate-limit events of the API, wired by the caller. */
  bindApiHooks?: (hooks: { onRateLimit(waitMs: number): void; onRetry(reason: string, attempt: number, waitMs: number): void } | undefined) => void;
}

// ---- adaptive delay ---------------------------------------------------------------------

export class AdaptiveDelay {
  factor = 1;
  private streak = 0;

  constructor(private adaptive: boolean, private max = 8) {}

  setAdaptive(on: boolean) {
    this.adaptive = on;
    if (!on) this.factor = 1;
  }

  onSuccess() {
    if (!this.adaptive || this.factor <= 1) return;
    if (++this.streak >= 10) {
      this.factor = Math.max(1, this.factor * 0.8);
      this.streak = 0;
    }
  }

  onTrouble() {
    this.streak = 0;
    if (this.adaptive) this.factor = clamp(this.factor * 1.6, 1, this.max);
  }
}

// ---- engine -------------------------------------------------------------------------------

/** What was cleaned and may come back: how it is recognised in a list → the key it was recorded with. */
type DoneKeys = Map<string, string>;

const MAX_LIST_FAILURES = 3;
/** Batches refused one after the other: the rest would be too. */
const MAX_FORBIDDEN = 5;
/** Empty pages one after the other, each pointing to a next one: nothing more will come. */
const MAX_EMPTY = 20;
/** Time given to the last checks of a run that is already over. */
const COUNT_WITHIN = 20_000;

/** A limit that outlasted all the waiting is a block: insisting would only make it longer. */
const hardened = (err: unknown) =>
  (err instanceof IgApiError && err.kind === 'rate' ? new IgApiError('blocked', err.status, err.message, err.body, err.code) : err);

export class CleanEngine {
  status: EngineStatus = 'idle';
  jobs: Job[] = [];
  currentJob: Job | null = null;
  stats: EngineStats = CleanEngine.emptyStats();

  private options!: EngineOptions;
  private controller: AbortController | null = null;
  private pauseGate: Promise<void> | null = null;
  private releasePause: (() => void) | null = null;
  private delay = new AdaptiveDelay(false);
  private recent: number[] = [];
  private activeSince = 0;
  private activeAccum = 0;
  private sinceCooldown = 0;
  /** Actions done by drivers with their own pacing. */
  private paced = 0;
  private driver: Driver | null = null;
  /** Actions of the job whose answer was unclear. They count as done until a listing settles the matter. */
  private unsure: DoneKeys = new Map();
  /** Cleaned before an interruption, and still to be checked. */
  private earlier = new Set<string>();
  private forbidden = 0;
  /** Lists that could not be read at the start. Read later, they would hold what was added since. */
  private unread = new Map<Job, unknown>();
  /** Jobs whose list was read at the start of this run: their setup is done. */
  private ahead = new Set<Job>();
  private readonly sleep: Sleeper;
  private readonly now: () => number;

  constructor(private drivers: DriverProvider, private events: EngineEvents = {}, private deps: EngineDeps = {}) {
    this.sleep = deps.sleep ?? defaultSleep;
    this.now = deps.now ?? Date.now;
  }

  static emptyStats(): EngineStats {
    return {
      done: 0, failed: 0, skipped: 0, matched: 0, scanned: 0, reappeared: 0, rateLimits: 0, rateLimitedMs: 0,
      elapsedMs: 0, delay: 0, speedPerMin: 0, etaMs: null, total: null, processed: 0, cooldownUntil: null, limitedUntil: null, haltReason: null,
    };
  }

  get isActive() {
    return this.status === 'running' || this.status === 'paused' || this.status === 'stopping';
  }

  get dryRun() {
    return this.options?.dryRun ?? false;
  }

  // ---- control ------------------------------------------------------------------------

  pause() {
    if (this.status !== 'running') return;
    this.status = 'paused';
    this.activeAccum += this.now() - this.activeSince;
    this.openGate();
    this.pauseGate = new Promise(resolve => (this.releasePause = resolve));
    this.log('info', 'log.paused');
    this.emit();
  }

  resume() {
    if (this.status !== 'paused') return;
    this.status = 'running';
    this.activeSince = this.now();
    this.openGate();
    this.log('info', 'log.resumed');
    this.emit();
  }

  stop() {
    if (!this.isActive) return;
    if (this.status === 'paused') this.activeSince = this.now();
    this.status = 'stopping';
    this.controller?.abort();
    this.openGate();
    this.emit();
  }

  private openGate() {
    this.releasePause?.();
    this.pauseGate = this.releasePause = null;
  }

  /** Lets the UI change speed while a run is in progress. What Instagram's limits slowed down stays slow. */
  updateSpeed(listDelay: number, actionDelay: number, adaptive: boolean) {
    if (!this.options) return;
    this.options.listDelay = listDelay;
    this.options.actionDelay = actionDelay;
    this.options.adaptive = adaptive;
    this.delay.setAdaptive(adaptive);
    this.emit();
  }

  // ---- main loop ------------------------------------------------------------------------

  async run(jobs: Job[], options: EngineOptions): Promise<void> {
    if (this.isActive) throw new Error('Engine already running');
    this.options = { ...options };
    this.jobs = jobs;
    this.stats = CleanEngine.emptyStats();
    this.recent = [];
    this.activeAccum = 0;
    this.sinceCooldown = 0;
    this.paced = 0;
    this.ahead.clear();
    this.unread.clear();
    this.activeSince = this.now();
    this.delay = new AdaptiveDelay(options.adaptive);
    this.controller = new AbortController();
    this.openGate();
    this.status = 'running';

    this.deps.bindApiHooks?.({
      onRateLimit: waitMs => {
        this.stats.rateLimits++;
        this.stats.rateLimitedMs += waitMs;
        this.stats.limitedUntil = this.now() + waitMs;
        this.delay.onTrouble();
        this.log('warn', 'log.rateLimited', { seconds: Math.round(waitMs / 1000) });
        this.emit();
      },
      onRetry: (reason, attempt, waitMs) =>
        this.log('warn', 'log.retry', { reason, attempt, seconds: (waitMs / 1000).toFixed(1) }),
    });

    this.log('info', options.dryRun ? 'log.previewStart' : 'log.start', { jobs: jobs.length });
    this.emit();

    let halted = false;
    const todo = jobs.filter(j => j.status !== 'done' && j.status !== 'skipped');
    for (const [n, job] of todo.entries()) {
      job.startedAt ??= this.activeSince;
      job.queued = n > 0;
    }
    try {
      for (const job of todo) {
        // Already reported, when its list could not be read.
        if (this.unread.has(job)) continue;
        if (this.needsFollowers(job)) {
          this.fail(job, new IgApiError('refused', 0, 'The follows must be cleaned first'));
          continue;
        }
        await this.waitWhilePaused();
        this.currentJob = job;
        this.unsure = new Map();
        this.earlier = new Set(job.toCheck?.map(([id]) => id));
        this.forbidden = 0;
        job.status = 'running';
        job.error = undefined;
        this.log('info', 'log.jobStart', { label: job.target.label, index: jobs.indexOf(job) + 1, count: jobs.length });
        this.emit();
        try {
          try {
            if (job === todo[0] && !options.dryRun && todo.length > 1) await this.readAhead(todo);
            if (this.unread.has(job)) throw this.unread.get(job);
            await this.runJob(job);
            await this.driver?.finish?.(this.signal!);
          } catch (err) {
            await this.settleCount();
            throw err;
          } finally {
            this.takeReturned(job, null);
            this.dropUnsure(job);
          }
          job.status = 'done';
          this.log('success', 'log.jobDone', {
            label: job.target.label, done: job.done, matched: job.matched, failed: job.failed, skipped: job.skipped,
          });
        } catch (caught) {
          const err = hardened(caught);
          if (isAbortError(err)) {
            job.status = 'stopped';
            throw err;
          }
          if (isFatal(err)) {
            job.status = 'stopped';
            job.error = err.kind;
            this.stats.haltReason = err.kind;
            halted = true;
            this.log('error', `log.halt.${err.kind}`, { error: err.message });
            throw err;
          }
          this.fail(job, err);
        } finally {
          // A job cut short keeps its total: "5 of 32", not "100 %".
          if (job.status === 'done') job.total = jobProcessed(job);
          this.events.onCheckpoint?.();
          this.emit();
        }
      }
    } catch (err) {
      if (isAbortError(err)) this.log('warn', 'log.stopped');
      else if (!halted) this.log('error', 'log.unexpected', { error: (err as Error).message });
    } finally {
      // Paused during the very last wait: that time is already counted, and nothing must stay on hold.
      if ((this.status as EngineStatus) !== 'paused') this.activeAccum += this.now() - this.activeSince;
      this.openGate();
      this.status = 'finished';
      this.currentJob = null;
      this.stats.cooldownUntil = this.stats.limitedUntil = null;
      this.deps.bindApiHooks?.(undefined);
      this.computeStats();
      this.log('success', this.options.dryRun ? 'log.previewFinished' : 'log.finished', {
        done: this.stats.done, matched: this.stats.matched, failed: this.stats.failed, skipped: this.stats.skipped,
      });
      this.events.onCheckpoint?.();
      this.emit();
    }
  }

  /**
   * Your followers tell who follows you back. When the follows could not all be cleaned, removing the
   * followers now would make everyone look like they don't, once the follows are taken up again.
   */
  private needsFollowers(job: Job) {
    return job.target.category === 'followers' && this.options.filter.notFollowingBack && !this.options.dryRun
      && this.jobs.some(j => j.target.category === 'following' && (j.status === 'failed' || j.partial));
  }

  private fail(job: Job, err: unknown) {
    job.status = 'failed';
    job.error = err instanceof IgApiError ? `${err.kind}: ${err.message}` : (err as Error).message;
    this.log('error', err instanceof IgApiError && err.kind === 'drift' ? 'log.jobDrift' : 'log.jobFailed', {
      label: job.target.label, error: job.error,
    });
  }

  /** Stopped or not, what was just done must be counted right. "Stop" doesn't cut this short, but it can't last either. */
  private async settleCount() {
    const driver: Driver | null = this.driver;
    if (!driver?.finish) return;
    const limit = new AbortController();
    const timer = setTimeout(() => limit.abort(), COUNT_WITHIN);
    await driver.finish(limit.signal).catch(() => {});
    clearTimeout(timer);
  }

  private prepare(job: Job, driver: Driver) {
    return driver.prepare?.(job, this.signal!, async () => {
      await this.checkpoint();
      await this.listWait(driver);
      await this.checkpoint();
    });
  }

  /**
   * Follows and saved posts carry no date: their lists are read before anything else, or what
   * you add while the other categories are being cleaned would go too. The first category is
   * among them, and waits for the others when it is not: its turn no longer comes at once.
   */
  private async readAhead(jobs: Job[]) {
    for (const job of jobs) {
      if (job.target.items) continue;
      await this.checkpoint();
      const driver = (this.driver = this.drivers(job));
      if (driver.collectFirst !== true) continue;
      jobs[0].queued = true;
      try {
        await this.prepare(job, driver);
        job.target = { ...job.target, items: await this.collect(job, driver) };
        job.cursor = 'i:0';
        this.ahead.add(job);
        this.events.onCheckpoint?.();
      } catch (err) {
        if (isAbortError(err) || isFatal(hardened(err))) throw err;
        job.total = null;
        this.unread.set(job, err);
        // The first one is being run: it ends by itself.
        if (job !== jobs[0]) this.fail(job, err);
      }
    }
  }

  private async runJob(job: Job) {
    this.driver = null;
    await this.checkpoint();
    const driver = (this.driver = this.drivers(job));
    // What the user picked one by one was already checked against the period, by whoever knew the real dates.
    const matcher = createMatcher(this.options.filter, { serverDates: job.target.items ? !!job.target.chosen : driver.serverDates });
    if (!job.target.items || (driver.prepareItems && !this.ahead.has(job))) await this.prepare(job, driver);

    if (job.target.items) {
      const items = job.target.items;
      const doneKeys: DoneKeys | null = job.target.verify && driver.rescan && !this.options.dryRun ? new Map(job.toCheck) : null;
      if (doneKeys) job.cleaned = doneKeys;
      await this.runItems(job, driver, items, matcher, true, doneKeys);
      if (doneKeys?.size) {
        await this.verifyItems(job, driver, matcher, doneKeys);
        job.cursor = `i:${items.length}`;
      }
      job.cleaned = job.toCheck = undefined;
      return;
    }

    if (driver.collectFirst === true || (driver.collectFirst === 'clean' && !this.options.dryRun)) {
      const collected = await this.collect(job, driver);
      job.target = { ...job.target, items: collected };
      job.cursor = 'i:0';
      const cleaned: DoneKeys | null = driver.rescan && !this.options.dryRun ? new Map() : null;
      await this.runItems(job, driver, collected, matcher, false, cleaned);
      if (cleaned?.size) {
        await this.verifyItems(job, driver, matcher, cleaned);
        job.cursor = `i:${collected.length}`;
      }
      return;
    }

    const seen = new Set<string>();
    const doneKeys: DoneKeys = new Map();
    const { retries, passes } = this.passes(driver);
    for (let pass = job.pass ?? 1; pass <= passes; pass++) {
      job.pass = pass;
      if (pass > 1) {
        job.cursor = '';
        this.log('info', 'log.rescan', { label: job.target.label, pass });
      }
      const acted = await this.runListing(job, driver, matcher, seen, doneKeys, pass, false, pass > retries);
      // Nothing was cleaned in this pass: a new listing would find nothing new either.
      if (!acted) break;
    }
  }

  /** Passes that clean, then one more that only looks: what was done last must be checked too. */
  private passes(driver: Driver) {
    if (this.options.dryRun || !driver.rescan) return { retries: 1, passes: 1 };
    const retries = Math.max(1, this.options.maxPasses);
    return { retries, passes: retries + 1 };
  }

  /** Verification passes for a preview selection: only items already cleaned that came back are retried. */
  private async verifyItems(job: Job, driver: Driver, matcher: (it: Item) => SkipReason | null, doneKeys: DoneKeys) {
    const seen = new Set<string>();
    const { retries, passes } = this.passes(driver);
    for (let pass = 2; pass <= passes; pass++) {
      job.pass = pass;
      job.cursor = '';
      this.log('info', 'log.rescan', { label: job.target.label, pass });
      const acted = await this.runListing(job, driver, matcher, seen, doneKeys, pass, true, pass > retries);
      if (!acted) break;
    }
  }

  /**
   * Lists page by page and acts on matches as they come. With `onlyKnown`, only items of
   * `doneKeys` (cleaned earlier, now back) are considered. In the `last` pass, what is still
   * there is not tried again: nobody would check it, so it counts as failed.
   */
  private async runListing(
    job: Job, driver: Driver, matcher: (it: Item) => SkipReason | null,
    seen: Set<string>, doneKeys: DoneKeys, pass: number, onlyKnown: boolean, last: boolean,
  ): Promise<number> {
    let cursor = job.cursor ?? '';
    const read = new Set([cursor]);
    let acted = 0;
    let batch: Item[] = [];
    let listFailures = 0;
    /** Unclear answers that this pass settles. Those of its own actions are for the next one. */
    const doubtful = this.unsure;
    this.unsure = new Map();
    /** Found back on the page, and not dealt with yet. */
    const back = new Set<string>();
    const send = async () => {
      const items = batch;
      batch = [];
      await this.flush(job, driver, items, doneKeys, n => items.slice(0, n).forEach(it => back.delete(sameId(it))));
      acted += items.length;
    };
    try {
      for (;;) {
        await this.checkpoint();
        let page: PageResult;
        try {
          page = await driver.list(job, cursor, this.signal!);
          listFailures = 0;
        } catch (err) {
          if (!(err instanceof IgApiError) || endsJob(err) || ++listFailures >= MAX_LIST_FAILURES) throw err;
          this.log('warn', 'log.listRetry', { error: err.message, attempt: listFailures });
          this.delay.onTrouble();
          await this.wait(this.options.listDelay * 3 * listFailures);
          continue;
        }
        if (page.total != null && pass === 1) job.total = Math.max(page.total, jobProcessed(job));

        // The whole page first: a run that ends on the first retry must not leave the others counted as cleaned.
        if (pass > 1) {
          for (const it of page.items) {
            const id = sameId(it);
            const key = doneKeys.get(id);
            if (key === undefined || back.has(id)) continue;
            back.add(id);
            doubtful.delete(id);
            this.takeBack(job, key, this.earlier.delete(id));
          }
        }
        const met = new Set<string>();
        for (const it of page.items) {
          const id = sameId(it);
          if (met.has(id)) continue;
          met.add(id);
          if (back.has(id)) {
            // Later passes only retry items that came back, plus anything the shifting cursor hid.
            if (last) {
              seen.add(id);
              back.delete(id);
              doneKeys.delete(id);
              this.count(job, 'failed');
              this.log('error', 'log.stillThere', { what: it.text.slice(0, 60) || it.owner || it.key });
              continue;
            }
            job.reappeared++;
            this.stats.reappeared++;
            this.log('warn', 'log.reappeared', { label: job.target.label });
          } else if (seen.has(id) || (pass > 1 && onlyKnown)) {
            continue;
          }
          if (!seen.has(id)) {
            seen.add(id);
            job.scanned++;
            this.stats.scanned++;
          }
          const reason = matcher(it);
          if (reason) {
            back.delete(id);
            doneKeys.delete(id);
            this.count(job, 'skipped');
            continue;
          }
          if (this.options.dryRun) {
            this.count(job, 'matched');
            this.record(it, job, 'matched');
            continue;
          }
          batch.push(it);
          if (batch.length >= driver.batchSize) await send();
        }
        if (batch.length) await send();
        if (job.total !== null && jobProcessed(job) > job.total) job.total = jobProcessed(job);
        this.emit();
        if (page.cursor === null || read.has(page.cursor)) break;
        cursor = page.cursor;
        read.add(cursor);
        job.cursor = cursor;
        this.events.onCheckpoint?.();
        await this.listWait(driver);
      }
    } catch (err) {
      // Seen back, and nothing more will be tried. The rest of this pass was not checked.
      for (let n = back.size; n > 0; n--) this.count(job, 'failed');
      for (const [id, key] of doubtful) this.unsure.set(id, key);
      throw err;
    }
    return acted;
  }

  /** Lists every page before acting (follow lists, saved posts). */
  private async collect(job: Job, driver: Driver): Promise<Item[]> {
    const out: Item[] = [];
    const seen = new Set<string>();
    let cursor = '';
    const read = new Set([cursor]);
    let failures = 0;
    let empty = 0;
    for (;;) {
      await this.checkpoint();
      let page: PageResult;
      try {
        page = await driver.list(job, cursor, this.signal!);
        failures = 0;
      } catch (err) {
        if (!(err instanceof IgApiError) || endsJob(err) || ++failures >= MAX_LIST_FAILURES) throw err;
        this.log('warn', 'log.listRetry', { error: err.message, attempt: failures });
        await this.wait(this.options.listDelay * 3 * failures);
        continue;
      }
      for (const it of page.items) {
        if (seen.has(it.key)) continue;
        seen.add(it.key);
        out.push(it);
      }
      this.log('debug', 'log.collecting', { label: job.target.label, n: out.length });
      job.total = page.total ?? out.length;
      this.emit();
      // An empty page is not the end: only the source says when there is nothing more.
      empty = page.items.length ? 0 : empty + 1;
      if (page.cursor === null || read.has(page.cursor)) break;
      // Conversations only give your own messages, and others may have written hundreds in a row.
      if (empty > MAX_EMPTY && driver.collectFirst === true) {
        job.partial = true;
        this.log('warn', 'log.listCut', { label: job.target.label, n: out.length });
        break;
      }
      cursor = page.cursor;
      read.add(cursor);
      await this.listWait(driver);
    }
    job.total = out.length;
    return out;
  }

  /** Known item lists: preview selection, data package, collected lists. */
  private async runItems(
    job: Job, driver: Driver, items: Item[], matcher: (it: Item) => SkipReason | null, explicit: boolean, doneKeys: DoneKeys | null = null,
  ) {
    job.total = items.length;
    this.emit();
    const start = Number(/^i:(\d+)$/.exec(job.cursor ?? '')?.[1] ?? 0);
    let batch: Item[] = [];
    /** Places of the batch's items in the list. */
    let places: number[] = [];
    for (let i = start; i < items.length; i++) {
      await this.checkpoint();
      const it = items[i];
      job.scanned++;
      this.stats.scanned++;
      const reason = matcher(it);
      if (reason) this.count(job, 'skipped');
      else if (this.options.dryRun) {
        this.count(job, 'matched');
        this.record(it, job, 'matched');
      } else {
        batch.push(it);
        places.push(i);
      }
      if (batch.length >= driver.batchSize || (i === items.length - 1 && batch.length)) {
        const at = places;
        // As soon as they are counted, before any wait: a run stopped during the wait must not do them again.
        await this.flush(job, driver, batch, doneKeys, n => (job.cursor = `i:${at[n] ?? i + 1}`));
        batch = [];
        places = [];
      }
      // Items waiting in the batch are not done yet: a run stopped now must start again from them.
      if (!batch.length) job.cursor = `i:${i + 1}`;
      if (i % 25 === 24) this.events.onCheckpoint?.();
    }
    if (explicit) this.emit();
  }

  // ---- acting ----------------------------------------------------------------------------

  /** `counted` is told how many items of the batch are over, before the delay that follows. */
  private async flush(job: Job, driver: Driver, items: Item[], doneKeys: DoneKeys | null, counted?: (n: number) => void): Promise<void> {
    await this.checkpoint();
    const started = this.now();
    let outcomes: Outcome[] = [];
    for (let attempt = 1; ; attempt++) {
      try {
        outcomes = await driver.act(job, items, this.signal!);
        break;
      } catch (err) {
        if (isAbortError(err) || endsJob(err)) throw err;
        if (items.length > driver.batchSize) {
          // The driver just gave up on batches: the same items one by one, each with its own delay.
          for (const [k, it] of items.entries()) await this.flush(job, driver, [it], doneKeys, () => counted?.(k + 1));
          return;
        }
        this.delay.onTrouble();
        if (attempt >= this.options.maxAttempts) {
          this.log('error', 'log.actionFailed', { error: (err as Error).message, n: items.length });
          outcomes = items.map(() => 'failed' as const);
          break;
        }
        await this.wait(this.options.actionDelay * driver.pace * attempt * this.delay.factor);
        await this.checkpoint();
      }
    }
    items.forEach((it, i) => {
      const outcome = outcomes[i] ?? 'failed';
      const id = sameId(it);
      if (outcome === 'uncertain') this.unsure.set(id, it.key);
      if (outcome !== 'done' && outcome !== 'uncertain') doneKeys?.delete(id);
      switch (outcome) {
        case 'done':
        case 'uncertain':
          this.count(job, 'done');
          doneKeys?.set(id, it.key);
          this.record(it, job, 'done');
          this.delay.onSuccess();
          break;
        case 'gone':
          this.count(job, 'skipped');
          break;
        case 'forbidden':
          this.count(job, 'failed');
          this.log('warn', 'log.forbidden', { what: it.owner || it.key });
          break;
        default:
          this.count(job, 'failed');
          this.log('error', 'log.itemFailed', { what: it.owner || it.key });
      }
    });
    counted?.(items.length);
    this.takeReturned(job, doneKeys);
    this.events.onCheckpoint?.();
    this.forbidden = outcomes.every(o => o === 'forbidden') ? this.forbidden + 1 : 0;
    if (this.forbidden >= MAX_FORBIDDEN) throw new IgApiError('forbidden', 403, 'Too many refusals in a row');
    if (driver.pacing) return this.keepRhythm(driver.pacing, items.length, Math.max(started, driver.actedAt ?? 0));
    this.sinceCooldown += items.length;
    await this.wait(this.options.actionDelay * driver.pace * this.delay.factor);
    await this.maybeCooldown();
  }

  /** Drivers with their own pacing: the time an action took counts, and breaks are short but regular. */
  private async keepRhythm(pacing: Pacing, acted: number, started: number) {
    const before = this.paced;
    this.paced += acted;
    const due = this.options.cooldownEvery > 0 && pacing.breaks.find(b => Math.floor(this.paced / b.every) > Math.floor(before / b.every));
    if (due) return this.takeBreak(due.ms, due.every);
    const spread = 1 + (Math.random() * 2 - 1) * pacing.jitter;
    const target = Math.max(pacing.floor, pacing.interval(this.options.actionDelay) * spread) * this.delay.factor;
    await this.wait(Math.max(0, target - (this.now() - started)));
  }

  private async maybeCooldown() {
    const every = this.options.cooldownEvery;
    if (!every || this.sinceCooldown < every || this.options.dryRun) return;
    this.sinceCooldown = 0;
    await this.takeBreak(this.options.cooldownMs, every);
  }

  private async takeBreak(ms: number, every: number) {
    this.stats.cooldownUntil = this.now() + ms;
    this.log('info', 'log.cooldown', { time: formatDuration(ms), n: every });
    this.emit();
    try {
      await this.wait(ms);
    } finally {
      this.stats.cooldownUntil = null;
      this.emit();
    }
  }

  /** Counted as done, but it is still there. `earlier`: counted by the run before an interruption, not by this one. */
  private takeBack(job: Job, key: string, earlier = false) {
    if (!earlier) {
      job.done--;
      this.stats.done--;
    }
    this.events.onReturned?.(key, job);
  }

  /**
   * The job ended before a listing could settle the unclear answers: nothing proves these are gone.
   * The archive keeps them, as it may be their only copy.
   */
  private dropUnsure(job: Job) {
    if (!this.unsure.size) return;
    this.log('warn', 'log.unconfirmed', { label: job.target.label, n: this.unsure.size });
    job.done -= this.unsure.size;
    this.stats.done -= this.unsure.size;
    for (let n = this.unsure.size; n > 0; n--) this.count(job, 'failed');
    this.unsure = new Map();
  }

  /** Items the driver first believed done, then saw come back. */
  private takeReturned(job: Job, doneKeys: DoneKeys | null) {
    for (const key of this.driver?.returned?.() ?? []) {
      doneKeys?.delete(key);
      this.takeBack(job, key);
      this.count(job, 'failed');
    }
  }

  private count(job: Job, field: 'done' | 'failed' | 'skipped' | 'matched') {
    job[field]++;
    this.stats[field]++;
    this.tick();
  }

  private record(it: Item, job: Job, status: ItemRecord['status']) {
    this.events.onRecord?.({
      key: it.key,
      category: it.category,
      where: job.target.label,
      owner: it.owner,
      text: it.text,
      timestamp: it.timestamp !== null ? new Date(it.timestamp).toISOString() : '',
      url: it.url,
      thumb: it.thumb,
      kind: it.kind,
      mediaId: it.mediaId,
      userId: it.userId,
      threadId: it.threadId,
      status,
    });
  }

  // ---- plumbing ---------------------------------------------------------------------------

  private get signal() {
    return this.controller?.signal;
  }

  /** Between two steps: waits while paused, and throws if the run was stopped or must not go on. */
  async checkpoint() {
    await this.waitWhilePaused();
    this.deps.guard?.();
  }

  /** Delay between two pages. Sources with a pace of their own still leave half a second. */
  private listWait(driver: Driver) {
    const { listDelay } = this.options;
    const ms = driver.listPace === undefined ? listDelay : Math.max(500, listDelay * driver.listPace);
    return this.wait(ms * this.delay.factor);
  }

  private async waitWhilePaused() {
    const signal = this.signal;
    if (signal?.aborted) throw new AbortedError();
    while (this.pauseGate) {
      await this.pauseGate;
      if (signal?.aborted) throw new AbortedError();
    }
  }

  private wait(ms: number) {
    return this.sleep(Math.round(ms), this.signal);
  }

  private tick() {
    const now = this.now();
    this.recent.push(now);
    while (this.recent.length > 2 && now - this.recent[0] > 120_000) this.recent.shift();
    if (this.recent.length > 200) this.recent.shift();
    this.emit();
  }

  private computeStats() {
    const s = this.stats;
    s.processed = s.done + s.failed + s.skipped + s.matched;
    if (s.limitedUntil !== null && this.now() >= s.limitedUntil) s.limitedUntil = null;
    s.elapsedMs = this.activeAccum + (this.status === 'running' ? this.now() - this.activeSince : 0);
    const base = this.options?.actionDelay ?? 0;
    s.delay = Math.round((this.driver?.pacing?.interval(base) ?? base) * this.delay.factor);
    const r = this.recent;
    const span = r.length >= 2 ? r[r.length - 1] - r[0] : 0;
    s.speedPerMin = span > 0 ? Math.round(((r.length - 1) / span) * 60_000) : 0;
    const known = this.jobs.filter(j => j.total !== null);
    s.total = known.length === this.jobs.length && known.length ? known.reduce((sum, j) => sum + (j.total ?? 0), 0) : null;
    const remaining = s.total !== null ? Math.max(0, s.total - s.processed) : null;
    s.etaMs = remaining !== null && s.speedPerMin > 0 ? (remaining / s.speedPerMin) * 60_000 : null;
  }

  private emit() {
    this.computeStats();
    this.events.onUpdate?.();
  }

  private log(level: LogLevel, key: string, params?: Record<string, string | number>) {
    this.events.onLog?.(level, key, params);
  }
}
