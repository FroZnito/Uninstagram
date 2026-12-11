/** Automatic cleanup rules: creation, and a scheduler that runs them while Instagram is open. */

import type { JobTarget } from '../core/engine';
import { dueRules } from '../core/schedule';
import type { Category } from '../core/types';
import { isAbortError } from '../core/util';
import { t, type I18nKey } from '../i18n';
import { desktopNotify } from '../platform/notify';
import { load } from '../platform/storage';
import { APP_NAME } from './constants';
import { buildFilter, engine, engineOptions, log, runJobs, targetFor, toast } from './controller';
import * as S from './state';

const CHECK_EVERY = 60_000;
/** Leave Instagram time to settle (and the user time to look around) after a page load. */
const STARTUP_DELAY = 90_000;
const LOCK_NAME = 'uninstagram-auto';

export const INTERVALS = [6, 12, 24, 72, 168] as const;

/** Categories a rule can clean: everything but direct messages (they need an open conversation). */
export const RULE_CATEGORIES: Category[] = ['comments', 'likes', 'posts', 'saved', 'following', 'followers'];

// ---- rule management --------------------------------------------------------------------

function updateRule(id: string, patch: Partial<S.AutoRule>) {
  S.rules.value = S.rules.peek().map(r => (r.id === id ? { ...r, ...patch } : r));
}

type RuleDraft =
  | { error: I18nKey }
  | { filter: S.UiFilter; categories: Category[]; targets: JobTarget[] };

/** Snapshot of the Cleanup tab's current setup, as a rule would capture it. */
export function currentRuleDraft(): RuleDraft {
  const f = S.filter.value;
  const built = buildFilter(f);
  if ('error' in built) return { error: built.error };
  const categories = S.target.categories.value.filter(c => RULE_CATEGORIES.includes(c));
  if (!categories.length) return { error: S.target.categories.value.includes('dms') ? 'auto.noDms' : 'toast.noTarget' };
  const postAction = S.target.postAction.value;
  return { filter: f, categories, targets: categories.map(c => targetFor(c, postAction)!) };
}

export function createRule(name: string, intervalHours: number): boolean {
  const draft = currentRuleDraft();
  if ('error' in draft) {
    toast('error', draft.error);
    return false;
  }
  const rule: S.AutoRule = {
    id: `r-${Date.now().toString(36)}`,
    name: name.trim().slice(0, 40) || t('auto.defaultName'),
    enabled: true,
    intervalHours,
    filter: { ...draft.filter },
    categories: draft.categories,
    postAction: S.target.postAction.peek(),
    createdAt: Date.now(),
    lastRunAt: null,
    lastResult: null,
  };
  S.rules.value = [...S.rules.peek(), rule];
  toast('success', 'auto.created', { name: rule.name });
  return true;
}

export const toggleRule = (id: string) => {
  const rule = S.rules.peek().find(r => r.id === id);
  if (rule) updateRule(id, { enabled: !rule.enabled });
};

export const deleteRule = (id: string) => (S.rules.value = S.rules.peek().filter(r => r.id !== id));

export const ruleTargets = (rule: S.AutoRule): JobTarget[] =>
  rule.categories.filter(c => RULE_CATEGORIES.includes(c)).map(c => targetFor(c, rule.postAction)!);

// ---- running ------------------------------------------------------------------------------

let busy = false;

export async function runRule(id: string, manual = false) {
  const rule = S.rules.peek().find(r => r.id === id);
  if (!rule || busy) return;
  if (engine.isActive) {
    if (manual) toast('warn', 'toast.busy');
    return;
  }
  busy = true;
  // Claim the run first so other Instagram tabs see it is no longer due.
  updateRule(id, { lastRunAt: Date.now() });
  try {
    const built = buildFilter({ ...S.defaultUiFilter(), ...rule.filter });
    if ('error' in built) {
      updateRule(id, { lastResult: { at: Date.now(), done: 0, failed: 0, error: t(built.error) } });
      return;
    }
    S.run.ruleName.value = rule.name;
    log('info', 'log.autoStart', { name: rule.name });
    await runJobs(ruleTargets(rule), 'auto', engineOptions(built, false), built.oldestFirst);
    const s = engine.stats;
    const stopped = engine.jobs.some(j => j.status === 'stopped');
    const halted = s.haltReason ? t(`halt.${s.haltReason}`) : undefined;
    updateRule(id, { lastResult: { at: Date.now(), done: s.done, failed: s.failed, stopped, error: halted } });
    if (s.haltReason) {
      // Instagram pushed back: switch automatic rules off until the user looks at it.
      S.updateSettings({ auto: false });
      if (S.settings.peek().notify) desktopNotify(`${APP_NAME} — ${rule.name}`, t(`halt.${s.haltReason}`));
    } else if (s.done > 0 || manual) {
      toast('success', 'auto.done', { name: rule.name, n: s.done });
      if (S.settings.peek().notify && s.done > 0) {
        desktopNotify(`${APP_NAME} — ${rule.name}`, t('auto.done', { name: rule.name, n: s.done }));
      }
    }
  } catch (err) {
    if (!isAbortError(err)) {
      updateRule(id, { lastResult: { at: Date.now(), done: 0, failed: 0, error: (err as Error).message } });
    }
  } finally {
    busy = false;
  }
}

async function tick() {
  if (busy || engine.isActive || S.confirmDialog.peek()) return;
  if (!S.settings.peek().auto || S.ig.state.peek() !== 'ok' || !S.ig.me.peek()) return;
  // Another tab may have run (and stamped) a rule since we loaded: start from what is stored.
  S.rules.value = load<S.AutoRule[]>('rules', S.rules.peek());
  const [next] = dueRules(S.rules.peek(), Date.now());
  if (!next) return;
  const locks = (navigator as Navigator & { locks?: LockManager }).locks;
  if (!locks) return runRule(next.id);
  // Only one Instagram tab runs rules at a time.
  await locks.request(LOCK_NAME, { ifAvailable: true }, async lock => {
    if (lock) await runRule(next.id);
  });
}

export function startScheduler() {
  setTimeout(() => {
    void tick();
    setInterval(() => void tick(), CHECK_EVERY);
  }, STARTUP_DELAY);
}
