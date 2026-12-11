import { IgApiError } from './api';
import { createMatcher, type ItemFilter, type SkipReason } from './filters';
import type { Category, Item, ItemRecord } from './types';
import { AbortedError, clamp, isAbortError, sleep as defaultSleep, type Sleeper } from './util';

// ---- jobs ---------------------------------------------------------------------------

export type PostAction = 'delete' | 'archive';

export interface JobTarget {
  category: Category;
  label: string;
  /** Exact items to process (preview selection, data package): no listing. */
  items?: Item[];
  /** posts: delete them or only archive them. */
  postAction?: PostAction;
  /** dms: the conversation (must stay open while it runs). */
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
}

export function createJob(target: JobTarget, id: string): Job {
  return {
    id, target, status: 'pending', done: 0, failed: 0, skipped: 0, matched: 0, scanned: 0, reappeared: 0, total: null,
  };
}

export const jobProcessed = (j: Job) => j.done + j.failed + j.skipped + j.matched;

// ---- drivers ----------------------------------------------------------------------------

export type Outcome = 'done' | 'gone' | 'forbidden' | 'failed' | 'uncertain';

export interface PageResult {
  items: Item[];
  /** null = no more pages. */
  cursor: string | null;
  /** Total number of items when the source knows it. */
  total?: number | null;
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
  /** The source already applied the date window. */
  serverDates: boolean;
  /** List everything first, then act (lists whose cursor shifts when items disappear). */
  collectFirst?: boolean;
  /** Re-list after cleaning to catch items that came back or were skipped by a shifting cursor. */
  rescan?: boolean;
  /** Optional setup before the first page (e.g. loading followers to know who follows back). */
  prepare?(job: Job, signal: AbortSignal): Promise<void>;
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
  /** Max listing passes for drivers that rescan (1 = no verification). */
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
  /** Why the run stopped early, if it did. */
  haltReason: 'login' | 'checkpoint' | 'blocked' | null;
}

export interface EngineEvents {
  /** `key` is an i18n key, so the core stays language-agnostic. */
  onLog?(level: LogLevel, key: string, params?: Record<string, string | number>): void;
  onUpdate?(): void;
  onRecord?(record: ItemRecord): void;
  /** Called after each page so the caller can persist a resumable snapshot. */
  onCheckpoint?(): void;
}

export interface EngineDeps {
  sleep?: Sleeper;
  now?: () => number;
  /** Rate-limit events of the API, wired by the caller. */
  bindApiHooks?: (hooks: { onRateLimit(waitMs: number): void; onRetry(reason: string, attempt: number, waitMs: number): void } | undefined) => void;
}

// ---- adaptive delay ---------------------------------------------------------------------

export class AdaptiveDelay {
  factor = 1;
  private streak = 0;

  constructor(private adaptive: boolean, private max = 8) {}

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

const MAX_LIST_FAILURES = 3;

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
  private readonly sleep: Sleeper;
  private readonly now: () => number;

  constructor(private drivers: DriverProvider, private events: EngineEvents = {}, private deps: EngineDeps = {}) {
    this.sleep = deps.sleep ?? defaultSleep;
    this.now = deps.now ?? Date.now;
  }

  static emptyStats(): EngineStats {
    return {
      done: 0, failed: 0, skipped: 0, matched: 0, scanned: 0, reappeared: 0, rateLimits: 0, rateLimitedMs: 0,
      elapsedMs: 0, delay: 0, speedPerMin: 0, etaMs: null, total: null, processed: 0, cooldownUntil: null, haltReason: null,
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
    this.pauseGate = new Promise(resolve => (this.releasePause = resolve));
    this.log('info', 'log.paused');
    this.emit();
  }

  resume() {
    if (this.status !== 'paused') return;
    this.status = 'running';
    this.activeSince = this.now();
    this.releasePause?.();
    this.pauseGate = null;
    this.releasePause = null;
    this.log('info', 'log.resumed');
    this.emit();
  }

  stop() {
    if (!this.isActive) return;
    if (this.status === 'paused') this.activeSince = this.now();
    this.status = 'stopping';
    this.controller?.abort();
    this.releasePause?.();
    this.pauseGate = null;
    this.emit();
  }

  /** Lets the UI change speed while a run is in progress. */
  updateSpeed(listDelay: number, actionDelay: number, adaptive: boolean) {
    if (!this.options) return;
    this.options.listDelay = listDelay;
    this.options.actionDelay = actionDelay;
    this.options.adaptive = adaptive;
    this.delay = new AdaptiveDelay(adaptive);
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
    this.activeSince = this.now();
    this.delay = new AdaptiveDelay(options.adaptive);
    this.controller = new AbortController();
    this.status = 'running';

    this.deps.bindApiHooks?.({
      onRateLimit: waitMs => {
        this.stats.rateLimits++;
        this.stats.rateLimitedMs += waitMs;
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
    try {
      for (const job of jobs) {
        if (job.status === 'done' || job.status === 'skipped') continue;
        await this.checkpoint();
        this.currentJob = job;
        job.status = 'running';
        job.error = undefined;
        this.log('info', 'log.jobStart', { label: job.target.label, index: jobs.indexOf(job) + 1, count: jobs.length });
        this.emit();
        try {
          await this.runJob(job);
          job.status = 'done';
          this.log('success', 'log.jobDone', {
            label: job.target.label, done: job.done, matched: job.matched, failed: job.failed, skipped: job.skipped,
          });
        } catch (err) {
          if (isAbortError(err)) {
            job.status = 'stopped';
            throw err;
          }
          if (err instanceof IgApiError && (err.kind === 'login' || err.kind === 'checkpoint' || err.kind === 'blocked')) {
            job.status = 'stopped';
            job.error = err.kind;
            this.stats.haltReason = err.kind;
            halted = true;
            this.log('error', `log.halt.${err.kind}`, { error: err.message });
            throw err;
          }
          job.status = 'failed';
          job.error = err instanceof IgApiError ? `${err.kind}: ${err.message}` : (err as Error).message;
          this.log('error', err instanceof IgApiError && err.kind === 'drift' ? 'log.jobDrift' : 'log.jobFailed', {
            label: job.target.label, error: job.error,
          });
        } finally {
          if (job.status !== 'stopped') job.total = jobProcessed(job);
          this.events.onCheckpoint?.();
          this.emit();
        }
      }
    } catch (err) {
      if (isAbortError(err)) this.log('warn', 'log.stopped');
      else if (!halted) this.log('error', 'log.unexpected', { error: (err as Error).message });
    } finally {
      this.activeAccum += this.now() - this.activeSince;
      this.status = 'finished';
      this.currentJob = null;
      this.stats.cooldownUntil = null;
      this.deps.bindApiHooks?.(undefined);
      this.computeStats();
      this.log('success', this.options.dryRun ? 'log.previewFinished' : 'log.finished', {
        done: this.stats.done, matched: this.stats.matched, failed: this.stats.failed, skipped: this.stats.skipped,
      });
      this.events.onCheckpoint?.();
      this.emit();
    }
  }

  private async runJob(job: Job) {
    const driver = this.drivers(job);
    const matcher = createMatcher(this.options.filter, { serverDates: driver.serverDates && !job.target.items });
    if (!job.target.items) await driver.prepare?.(job, this.signal!);

    if (job.target.items) {
      const items = job.target.items;
      const doneKeys = job.target.verify && driver.rescan && !this.options.dryRun ? new Set<string>() : null;
      await this.runItems(job, driver, items, matcher, true, doneKeys);
      if (doneKeys?.size) {
        await this.verifyItems(job, driver, matcher, doneKeys);
        job.cursor = `i:${items.length}`;
      }
      return;
    }

    if (driver.collectFirst) {
      const collected = await this.collect(job, driver);
      job.target = { ...job.target, items: collected };
      job.cursor = 'i:0';
      return this.runItems(job, driver, collected, matcher, false);
    }

    const seen = new Set<string>();
    const doneKeys = new Set<string>();
    const maxPasses = this.options.dryRun || !driver.rescan ? 1 : Math.max(1, this.options.maxPasses);
    for (let pass = job.pass ?? 1; pass <= maxPasses; pass++) {
      job.pass = pass;
      if (pass > 1) {
        job.cursor = '';
        this.log('info', 'log.rescan', { label: job.target.label, pass });
      }
      const acted = await this.runListing(job, driver, matcher, seen, doneKeys, pass, false);
      // Nothing was cleaned in this pass: a new listing would find nothing new either.
      if (!acted) break;
    }
  }

  /** Verification passes for a preview selection: only items already cleaned that came back are retried. */
  private async verifyItems(job: Job, driver: Driver, matcher: (it: Item) => SkipReason | null, doneKeys: Set<string>) {
    const seen = new Set<string>();
    for (let pass = 2; pass <= Math.max(1, this.options.maxPasses); pass++) {
      job.pass = pass;
      job.cursor = '';
      this.log('info', 'log.rescan', { label: job.target.label, pass });
      const acted = await this.runListing(job, driver, matcher, seen, doneKeys, pass, true);
      if (!acted) break;
    }
  }

  /**
   * Lists page by page and acts on matches as they come. With `onlyKnown`, only items of
   * `doneKeys` (cleaned earlier, now back) are considered.
   */
  private async runListing(
    job: Job, driver: Driver, matcher: (it: Item) => SkipReason | null,
    seen: Set<string>, doneKeys: Set<string>, pass: number, onlyKnown: boolean,
  ): Promise<number> {
    let cursor = job.cursor ?? '';
    let acted = 0;
    let batch: Item[] = [];
    let listFailures = 0;
    for (;;) {
      await this.checkpoint();
      let page: PageResult;
      try {
        page = await driver.list(job, cursor, this.signal!);
        listFailures = 0;
      } catch (err) {
        if (isAbortError(err) || !(err instanceof IgApiError) || err.kind === 'login' || err.kind === 'checkpoint'
          || err.kind === 'blocked' || err.kind === 'drift' || ++listFailures >= MAX_LIST_FAILURES) throw err;
        this.log('warn', 'log.listRetry', { error: err.message, attempt: listFailures });
        this.delay.onTrouble();
        await this.wait(this.options.listDelay * 3 * listFailures);
        continue;
      }
      if (page.total != null && pass === 1) job.total = Math.max(page.total, jobProcessed(job));

      for (const it of page.items) {
        if (pass > 1) {
          // Later passes only retry items that came back, plus anything the shifting cursor hid.
          if (doneKeys.has(it.key)) {
            job.reappeared++;
            this.stats.reappeared++;
            job.done--;
            this.stats.done--;
            doneKeys.delete(it.key);
            this.log('warn', 'log.reappeared', { label: job.target.label });
          } else if (onlyKnown || seen.has(it.key)) {
            continue;
          }
        } else if (seen.has(it.key)) {
          continue;
        }
        if (!seen.has(it.key)) {
          seen.add(it.key);
          job.scanned++;
          this.stats.scanned++;
        }
        const reason = matcher(it);
        if (reason) {
          this.count(job, 'skipped');
          continue;
        }
        if (this.options.dryRun) {
          this.count(job, 'matched');
          this.record(it, job, 'matched');
          continue;
        }
        batch.push(it);
        if (batch.length >= driver.batchSize) {
          await this.flush(job, driver, batch, doneKeys);
          acted += batch.length;
          batch = [];
        }
      }
      if (batch.length) {
        await this.flush(job, driver, batch, doneKeys);
        acted += batch.length;
        batch = [];
      }
      if (job.total !== null && jobProcessed(job) > job.total) job.total = jobProcessed(job);
      this.emit();
      if (page.cursor === null || page.cursor === cursor) break;
      cursor = page.cursor;
      job.cursor = cursor;
      this.events.onCheckpoint?.();
      await this.wait(this.options.listDelay * this.delay.factor);
    }
    return acted;
  }

  /** Lists every page before acting (follow lists, saved posts). */
  private async collect(job: Job, driver: Driver): Promise<Item[]> {
    const out: Item[] = [];
    const seen = new Set<string>();
    let cursor = '';
    let failures = 0;
    for (;;) {
      await this.checkpoint();
      let page: PageResult;
      try {
        page = await driver.list(job, cursor, this.signal!);
        failures = 0;
      } catch (err) {
        if (isAbortError(err) || !(err instanceof IgApiError) || err.kind === 'login' || err.kind === 'checkpoint'
          || err.kind === 'blocked' || err.kind === 'drift' || ++failures >= MAX_LIST_FAILURES) throw err;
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
      if (page.cursor === null || page.cursor === cursor || !page.items.length) break;
      cursor = page.cursor;
      await this.wait(this.options.listDelay * this.delay.factor);
    }
    job.total = out.length;
    return out;
  }

  /** Known item lists: preview selection, data package, collected lists. */
  private async runItems(
    job: Job, driver: Driver, items: Item[], matcher: (it: Item) => SkipReason | null, explicit: boolean, doneKeys: Set<string> | null = null,
  ) {
    job.total = items.length;
    this.emit();
    let start = Number(/^i:(\d+)$/.exec(job.cursor ?? '')?.[1] ?? 0);
    let batch: Item[] = [];
    let forbiddenStreak = 0;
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
      } else batch.push(it);
      if (batch.length >= driver.batchSize || (i === items.length - 1 && batch.length)) {
        const outcomes = await this.flush(job, driver, batch, doneKeys);
        batch = [];
        forbiddenStreak = outcomes.every(o => o === 'forbidden') ? forbiddenStreak + 1 : 0;
        if (forbiddenStreak >= 5) throw new IgApiError('forbidden', 403, 'Too many refusals in a row');
      }
      job.cursor = `i:${i + 1}`;
      start = i + 1;
      if (i % 25 === 24) this.events.onCheckpoint?.();
    }
    if (explicit) this.emit();
  }

  // ---- acting ----------------------------------------------------------------------------

  private async flush(job: Job, driver: Driver, items: Item[], doneKeys: Set<string> | null): Promise<Outcome[]> {
    await this.checkpoint();
    let outcomes: Outcome[] = [];
    for (let attempt = 1; ; attempt++) {
      try {
        outcomes = await driver.act(job, items, this.signal!);
        break;
      } catch (err) {
        if (isAbortError(err)) throw err;
        if (err instanceof IgApiError && (err.kind === 'login' || err.kind === 'checkpoint' || err.kind === 'blocked' || err.kind === 'drift')) throw err;
        this.delay.onTrouble();
        if (attempt >= this.options.maxAttempts) {
          this.log('error', 'log.actionFailed', { error: (err as Error).message, n: items.length });
          outcomes = items.map(() => 'failed' as const);
          break;
        }
        await this.wait(this.options.actionDelay * driver.pace * attempt * this.delay.factor);
      }
    }
    items.forEach((it, i) => {
      const outcome = outcomes[i] ?? 'failed';
      switch (outcome) {
        case 'done':
        case 'uncertain':
          this.count(job, 'done');
          doneKeys?.add(it.key);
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
    this.events.onCheckpoint?.();
    this.sinceCooldown += items.length;
    await this.wait(this.options.actionDelay * driver.pace * this.delay.factor);
    await this.maybeCooldown();
    return outcomes;
  }

  private async maybeCooldown() {
    const every = this.options.cooldownEvery;
    if (!every || this.sinceCooldown < every || this.options.dryRun) return;
    this.sinceCooldown = 0;
    this.stats.cooldownUntil = this.now() + this.options.cooldownMs;
    this.log('info', 'log.cooldown', { minutes: Math.round(this.options.cooldownMs / 60_000), n: every });
    this.emit();
    try {
      await this.wait(this.options.cooldownMs);
    } finally {
      this.stats.cooldownUntil = null;
      this.emit();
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
      status,
    });
  }

  // ---- plumbing ---------------------------------------------------------------------------

  private get signal() {
    return this.controller?.signal;
  }

  private async checkpoint() {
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
    s.elapsedMs = this.activeAccum + (this.status === 'running' ? this.now() - this.activeSince : 0);
    s.delay = Math.round((this.options?.actionDelay ?? 0) * this.delay.factor);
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
