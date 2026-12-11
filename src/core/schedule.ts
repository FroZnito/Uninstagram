/** Timing rules for automatic cleanups (kept pure so it can be tested). */

export const HOUR = 3_600_000;

export interface Schedulable {
  enabled: boolean;
  intervalHours: number;
  createdAt: number;
  lastRunAt: number | null;
}

/** A rule that never ran is due right away. */
export function nextRunAt(rule: Schedulable): number {
  return rule.lastRunAt === null ? rule.createdAt : rule.lastRunAt + rule.intervalHours * HOUR;
}

export const isDue = (rule: Schedulable, now: number) => rule.enabled && now >= nextRunAt(rule);

/** The most overdue rule first, so one busy rule cannot starve the others. */
export function dueRules<T extends Schedulable>(rules: T[], now: number): T[] {
  return rules.filter(r => isDue(r, now)).sort((a, b) => nextRunAt(a) - nextRunAt(b));
}
