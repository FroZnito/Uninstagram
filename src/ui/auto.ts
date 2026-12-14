/** Automatic cleanup rules: creation, and a scheduler that runs them while Instagram is open. */

import { effect } from '@preact/signals';
import { cutShort, type JobTarget } from '../core/engine';
import { dueRules } from '../core/schedule';
import type { Category } from '../core/types';
import { isAbortError } from '../core/util';
import { t, type I18nKey } from '../i18n';
import { desktopNotify } from '../platform/notify';
import { load } from '../platform/storage';
import { APP_NAME } from './constants';
import { sessionUserId } from '../platform/session';
import { buildFilter, engine, engineOptions, log, readyAccount, runJobs, runProblem, targetFor, toast, toastText } from './controller';
import * as S from './state';

const CHECK_EVERY = 60_000;
/** Leave Instagram time to settle (and the user time to look around) after a page load. */
const STARTUP_DELAY = 90_000;
/** How often a running rule notes how far it is. */
const NOTE_EVERY = 10_000;

/** A hidden tab may only be woken up once a minute. */
const NEWS_WITHIN = 90_000;

/** A rule that another tab is running. Without news for a while, it was cut short. */
export const runsElsewhere = ({ lastResult }: S.AutoRule, now = Date.now()) => !!lastResult?.running && now - lastResult.at < NEWS_WITHIN;

export const INTERVALS = [6, 12, 24, 72, 168] as const;

/** Categories a rule can clean: everything but direct messages (they need an open conversation). */
export const RULE_CATEGORIES: Category[] = ['comments', 'likes', 'posts', 'saved', 'following', 'followers'];

// ---- rule management --------------------------------------------------------------------

/** Always from what is stored: a rule may have been removed, switched off or added in another tab meanwhile. */
function updateRule(id: string, patch: Partial<S.AutoRule>) {
  S.rules.value = S.storedRules().map(r => (r.id === id ? { ...r, ...patch } : r));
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
  const account = readyAccount();
  if (!account) return false;
  const rule: S.AutoRule = {
    id: `r-${Date.now().toString(36)}`,
    name: name.trim().slice(0, 40) || t('auto.defaultName'),
    enabled: true,
    intervalHours,
    filter: { ...draft.filter },
    categories: draft.categories,
    postAction: S.target.postAction.peek(),
    account,
    createdAt: Date.now(),
    lastRunAt: null,
    lastResult: null,
  };
  S.rules.value = [...S.storedRules(), rule];
  toast('success', 'auto.created', { name: rule.name });
  return true;
}

export const toggleRule = (id: string) => {
  const rule = S.rules.peek().find(r => r.id === id);
  if (!rule) return;
  if (rule.enabled) return updateRule(id, { enabled: false, pausedByUpdate: undefined });
  // Switching a rule on is saying "on this account".
  const account = readyAccount();
  if (account) updateRule(id, { enabled: true, account, pausedByUpdate: undefined });
};

export const deleteRule = (id: string) => (S.rules.value = S.storedRules().filter(r => r.id !== id));

/** The user has read that the update paused some rules. */
export const acknowledgePausedRules = () => (S.rules.value = S.storedRules().map(r => ({ ...r, pausedByUpdate: undefined })));

export const ruleTargets = (rule: S.AutoRule): JobTarget[] =>
  rule.categories.filter(c => RULE_CATEGORIES.includes(c)).map(c => targetFor(c, rule.postAction)!);

// ---- running ------------------------------------------------------------------------------

let busy = false;

/** The account in the cookies, once the window has caught up with it. */
const settledAccount = () => {
  const id = sessionUserId();
  return id && S.ig.state.peek() === 'ok' && S.ig.me.peek()?.pk === id ? id : null;
};

export async function runRule(id: string, manual = false) {
  const rule = S.rules.peek().find(r => r.id === id);
  if (!rule || busy) return;
  if (engine.isActive) {
    if (manual) toast('warn', 'toast.busy');
    return;
  }
  const account = manual ? readyAccount() : settledAccount();
  if (!account) return;
  if (rule.account !== account && (rule.account || !manual)) {
    if (manual) toast('warn', 'auto.otherAccount');
    return;
  }
  busy = true;
  let unwatch = () => {};
  let notes = 0;
  try {
    const built = buildFilter({ ...S.defaultUiFilter(), ...rule.filter });
    if ('error' in built) {
      updateRule(id, { lastRunAt: Date.now(), lastResult: { at: Date.now(), done: 0, failed: 0, error: t(built.error) } });
      return;
    }
    const claim = () => {
      // Another tab may have run, switched off or removed it since the last look.
      const fresh = S.storedRules().find(r => r.id === id);
      if (!fresh || (!manual && (!fresh.enabled || fresh.lastRunAt !== rule.lastRunAt))) return false;
      // Written first and as it goes: closing the page cuts the rule short without a word.
      const note = (done: number, failed: number) => updateRule(id, { lastResult: { at: Date.now(), done, failed, stopped: true, running: true } });
      updateRule(id, { lastRunAt: Date.now() });
      note(0, 0);
      notes = window.setInterval(() => note(engine.stats.done, engine.stats.failed), NOTE_EVERY);
      log('info', 'log.autoStart', { name: rule.name });
      return true;
    };
    // Switched off or removed meanwhile, here or in another tab: stop.
    if (!manual) {
      unwatch = effect(() => {
        if (!S.settings.value.auto || !S.rules.value.some(r => r.id === id && r.enabled)) engine.stop();
      });
    }
    const result = await runJobs({
      targets: ruleTargets(rule), kind: 'auto', options: engineOptions(built, false), oldestFirst: built.oldestFirst, account,
      rule: { id, name: rule.name }, claim,
    });
    unwatch();
    clearInterval(notes);
    if (result !== 'ran') {
      if (manual && result === 'busy') toast('warn', 'toast.busyElsewhere');
      return;
    }
    const s = engine.stats;
    const stopped = cutShort(engine.jobs);
    const problem = runProblem();
    updateRule(id, { lastResult: { at: Date.now(), done: s.done, failed: s.failed, stopped, error: problem ?? undefined } });
    if (problem) {
      toastText('error', `${rule.name} — ${problem}`);
      if (S.settings.peek().notify) desktopNotify(`${APP_NAME} — ${rule.name}`, problem);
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
    unwatch();
    clearInterval(notes);
    busy = false;
  }
}

async function tick() {
  if (busy || engine.isActive || S.confirmDialog.peek()) return;
  const account = settledAccount();
  // Another tab may have switched the rules off, or just run one: start from what is stored.
  const { auto } = load('settings', S.settings.peek());
  if (auto !== S.settings.peek().auto) S.updateSettings({ auto });
  if (!account || !auto) return;
  S.rules.value = S.storedRules();
  const [next] = dueRules(S.rules.peek().filter(r => r.account === account), Date.now());
  if (next) await runRule(next.id);
}

export function startScheduler() {
  if (S.rules.peek().some(r => r.pausedByUpdate)) {
    log('warn', 'log.rulesPaused');
    toast('warn', 'auto.pausedByUpdate');
  }
  setTimeout(() => {
    void tick();
    setInterval(() => void tick(), CHECK_EVERY);
  }, STARTUP_DELAY);
}
