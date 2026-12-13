import type { Category, MediaKind } from '../core/types';
import { currentLang, t } from '../i18n';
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

/** Only https images from Instagram's CDN are shown (privacy mode blurs them). */
/** The @ when Instagram gave it, otherwise the id from the session: either way the account is known. */
export const accountName = (me: { pk: string; username: string } | null) =>
  !me ? '—' : me.username ? `@${me.username}` : `ID ${me.pk}`;

/** Links shown in the window: only instagram.com over https (export files can be edited by anyone). */
export const safeLink = (url: string | null | undefined) =>
  url && /^https:\/\/(?:www\.)?instagram\.com\//i.test(url) ? url : null;

export const safeImage = (url: string | null | undefined) =>
  url && /^https:\/\/[^/]*(?:cdninstagram\.com|fbcdn\.net)\//i.test(url) ? url : null;
