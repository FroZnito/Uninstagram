import type { EngineStats, Job } from '../core/engine';
import type { Category, MediaKind } from '../core/types';
import { currentLang, fmt, t, type I18nKey } from '../i18n';
import type { IconName } from './components/Icon';

export const CATEGORY_ICON: Record<Category, IconName> = {
  comments: 'message',
  likes: 'heart',
  dms: 'send',
  posts: 'grid',
  saved: 'bookmark',
  following: 'userMinus',
  followers: 'users',
};

export const categoryLabel = (c: Category) => t(`cat.${c}`);

export const categoryLabels = (): Record<Category, string> => ({
  comments: categoryLabel('comments'),
  likes: categoryLabel('likes'),
  dms: categoryLabel('dms'),
  posts: categoryLabel('posts'),
  saved: categoryLabel('saved'),
  following: categoryLabel('following'),
  followers: categoryLabel('followers'),
});

export const kindLabel = (k: MediaKind) => t(`kind.${k}`);

export const initials = (name: string) =>
  name.replace(/^@/, '').split(/[\s._]+/).filter(Boolean).slice(0, 2).map(w => [...w][0]?.toUpperCase() ?? '').join('') || '?';

export const truncate = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export const formatDate = (iso: string | number | Date) =>
  new Date(iso).toLocaleString(currentLang.value, { dateStyle: 'short', timeStyle: 'short' });

export const formatMonth = (iso: string | number | Date) =>
  new Date(iso).toLocaleDateString(currentLang.value, { month: 'short', year: 'numeric' });

export const formatDay = (iso: string | number | Date) =>
  new Date(iso).toLocaleDateString(currentLang.value, { dateStyle: 'medium' });

/** `datetime-local` input value for "now minus `days`". */
export function daysAgoLocal(days: number): string {
  const d = new Date(Date.now() - days * 86_400_000);
  d.setSeconds(0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** The @ when Instagram gave it, otherwise the id from the session: either way the account is known. */
export const accountName = (me: { pk: string; username: string } | null) =>
  !me ? '—' : me.username ? `@${me.username}` : `ID ${me.pk}`;

/** Links shown in the window: only instagram.com over https (export files can be edited by anyone). */
export const safeLink = (url: string | null | undefined) =>
  url && /^https:\/\/(?:www\.)?instagram\.com\//i.test(url) ? url : null;

/** Why a conversation could not be cleaned to the end, in the user's language. The others stay technical, for bug reports. */
const REASONS: [RegExp, I18nKey][] = [
  [/conversation is no longer open$/, 'why.closed'],
  [/^(\d+) refusals/, 'why.refusals'],
  [/no longer loads older messages$/, 'why.stuck'],
  [/^No conversation selected$/, 'why.noThread'],
  [/^The follows must be cleaned first$/, 'why.followsFirst'],
];

/** "network: Failed to fetch" → a sentence, followed by the technical detail. */
export function jobError(error: string): string {
  const [, kind, detail] = /^(network|server|drift|refused|rate|forbidden|notfound|fail): ([\s\S]*)$/.exec(error) ?? [];
  if (!kind) return truncate(error, 160);
  for (const [re, key] of REASONS) {
    const found = re.exec(detail);
    if (found) return `${t(`error.${kind}` as I18nKey)} (${t(key, { n: found[1] ?? '' })})`;
  }
  return `${t(`error.${kind}` as I18nKey)} (${truncate(detail, 140)})`;
}

/** A run that went to the end without doing what was asked. Null = it did. */
export function shortfall(stats: Pick<EngineStats, 'done' | 'failed' | 'matched'>, jobs: Pick<Job, 'partial'>[]): string | null {
  if (jobs.some(j => j.partial)) return t('run.partial');
  return stats.failed && !stats.done && !stats.matched ? t('run.nothingDone', { n: fmt(stats.failed) }) : null;
}

/** Only https images from Instagram's own servers are shown (privacy mode blurs them). */
export function safeImage(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && /\.(?:cdninstagram\.com|fbcdn\.net)$/i.test(hostname) ? url : null;
  } catch {
    return null;
  }
}
