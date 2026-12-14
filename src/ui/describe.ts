/** Short human summaries of targets, filters and durations (used by rules and presets). */

import type { JobTarget } from '../core/engine';
import { parseAccounts } from '../core/filters';
import { currentLang, t } from '../i18n';
import { formatDay, kindLabel } from './format';
import type { UiFilter } from './state';

const PRESET_KEYS: Record<number, string> = { 1: 'preset.1d', 7: 'preset.7d', 30: 'preset.30d', 365: 'preset.1y', 730: 'preset.2y' };

export const intervalLabel = (hours: number) =>
  hours >= 48 && hours % 24 === 0 ? t('auto.days', { n: hours / 24 }) : t('auto.hours', { n: hours });

export function describeTargets(targets: JobTarget[]): string {
  if (targets.length <= 3) return targets.map(x => x.label).join(', ');
  return t('auto.nTargets', { n: targets.length });
}

export function describeFilter(f: UiFilter): string[] {
  const tags: string[] = [];
  if (f.olderThanDays) {
    const key = PRESET_KEYS[f.olderThanDays];
    tags.push(`${t('filters.olderThan')} ${key ? t(key) : t('filters.nDays', { n: f.olderThanDays })}`);
  } else if (f.beforeDate) {
    tags.push(`${t('filters.before')} ${formatDay(f.beforeDate)}`);
  }
  if (f.afterDate) tags.push(`${t('filters.after')} ${formatDay(f.afterDate)}`);
  if (f.content.trim()) tags.push(`« ${f.content.trim()} »`);
  if (f.pattern.trim()) tags.push(`/${f.pattern.trim()}/`);
  if (f.kinds.length) tags.push(`${t('filters.kinds')} : ${f.kinds.map(kindLabel).join(', ')}`);
  const keep = parseAccounts(f.keepText);
  if (keep.length) tags.push(t('filters.keepN', { n: keep.length }));
  const only = parseAccounts(f.onlyText);
  if (only.length) tags.push(t('filters.onlyN', { n: only.length }));
  if (f.notFollowingBack) tags.push(t('filters.notFollowingBack'));
  if (f.skipVerified) tags.push(t('filters.skipVerified'));
  if (f.oldestFirst) tags.push(t('filters.oldestFirst'));
  return tags;
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86_400_000], ['hour', 3_600_000], ['minute', 60_000],
];

/** "il y a 3 heures" / "dans 21 heures". */
export function relativeTime(ts: number, now = Date.now()): string {
  const diff = ts - now;
  const rtf = new Intl.RelativeTimeFormat(currentLang.value, { numeric: 'auto' });
  for (const [unit, ms] of UNITS) {
    if (Math.abs(diff) >= ms || unit === 'minute') return rtf.format(Math.round(diff / ms), unit);
  }
  return rtf.format(0, 'minute');
}
