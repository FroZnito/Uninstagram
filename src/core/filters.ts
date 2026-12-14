import type { Category, Item, MediaKind } from './types';

export const KIND_FILTERS: MediaKind[] = ['photo', 'video', 'reel', 'carousel'];

export interface ItemFilter {
  /** Text that must appear (comment, caption, message, username / full name). */
  content: string;
  /** Local regular expression, `foo` or `/foo/flags`. */
  pattern: string;
  /** `datetime-local` values (local time) or ''. */
  afterDate: string;
  beforeDate: string;
  /** Only these media kinds (empty = all). Items without a kind are not concerned. */
  kinds: MediaKind[];
  /** Usernames that must never be touched. */
  keepAccounts: string[];
  /** Only touch these usernames (empty = everyone). */
  onlyAccounts: string[];
  /** Following: only accounts that don't follow you back. */
  notFollowingBack: boolean;
  /** Following / followers: leave verified accounts alone. */
  skipVerified: boolean;
}

export function defaultFilter(): ItemFilter {
  return {
    content: '',
    pattern: '',
    afterDate: '',
    beforeDate: '',
    kinds: [],
    keepAccounts: [],
    onlyAccounts: [],
    notFollowingBack: false,
    skipVerified: false,
  };
}

export interface Range {
  after: number | null;
  before: number | null;
}

export function computeRange(f: ItemFilter): Range {
  const after = f.afterDate ? Date.parse(f.afterDate) : NaN;
  const before = f.beforeDate ? Date.parse(f.beforeDate) : NaN;
  return { after: Number.isFinite(after) ? after : null, before: Number.isFinite(before) ? before : null };
}

export const hasRange = (r: Range) => r.after !== null || r.before !== null;

export type RegexResult = { regex: RegExp | null; error?: string };

export function compileRegex(pattern: string): RegexResult {
  const src = pattern.trim();
  if (!src) return { regex: null };
  try {
    const literal = /^\/(.+)\/([dgimsuvy]*)$/s.exec(src);
    if (literal) return { regex: new RegExp(literal[1], literal[2].replace('g', '')) };
    return { regex: new RegExp(src, 'i') };
  } catch (err) {
    return { regex: null, error: (err as Error).message };
  }
}

export const normalizeText = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const NAME = /^@?([A-Za-z0-9._]{1,30})\/?$/;
const PROFILE_LINK = /(?:^|[/.])instagram\.com\/(?:_u\/)?([A-Za-z0-9._]{1,30})(?=[/?#]|$)/i;
/** First word of addresses that are not a profile. */
const NOT_A_PROFILE = new Set(['p', 'reel', 'reels', 'tv', 'stories', 'explore', 'direct', 'accounts', 'share', 's']);

/**
 * "@Name, other ; third" → names in lower case. Also accepts profile links, with whatever follows
 * the name ("?igsh=…"). `unreadable`: what is not an account, which must never be ignored quietly.
 */
export function readAccounts(text: string): { names: string[]; unreadable: string[] } {
  const names = new Set<string>();
  const unreadable: string[] = [];
  for (const raw of text.split(/[\s,;]+/)) {
    if (!raw) continue;
    const link = /instagram\.com/i.test(raw);
    // No username ends with a dot: it closes the sentence.
    const name = (link ? PROFILE_LINK : NAME).exec(raw)?.[1].toLowerCase().replace(/\.+$/, '');
    if (name && !(link && NOT_A_PROFILE.has(name))) names.add(name);
    else unreadable.push(raw);
  }
  return { names: [...names], unreadable };
}

export const parseAccounts = (text: string) => readAccounts(text).names;

export type SkipReason =
  | 'range' | 'content' | 'pattern' | 'kind' | 'kept' | 'account' | 'followsBack' | 'verified' | 'unverifiable';

export interface MatchOptions {
  /** True when Instagram already applied the date window (Your activity "Sort & filter"). */
  serverDates: boolean;
  /** Items of a data export, which may not say who follows you back: in doubt, they are left out. */
  needFlags?: boolean;
}

const HAS_KIND: readonly Category[] = ['likes', 'posts', 'saved'];
/** Messages of a group have no single partner, and your own posts are yours. */
const HAS_OWNER: readonly Category[] = ['comments', 'likes', 'saved', 'following', 'followers'];

export function createMatcher(f: ItemFilter, opts: MatchOptions) {
  const range = computeRange(f);
  const { regex } = compileRegex(f.pattern);
  const content = normalizeText(f.content.trim());
  const keep = new Set(f.keepAccounts.map(a => a.toLowerCase()));
  const only = new Set(f.onlyAccounts.map(a => a.toLowerCase()));
  const kinds = new Set(f.kinds);

  return (it: Item): SkipReason | null => {
    const owner = it.owner.toLowerCase();
    if (owner && keep.has(owner)) return 'kept';
    // Whose is it? Without an answer, the accounts to keep can't be protected.
    if (!owner && keep.size && HAS_OWNER.includes(it.category)) return 'unverifiable';
    if (only.size && !only.has(owner)) return 'account';
    if (!opts.serverDates && hasRange(range)) {
      // When unsure, never delete: items without a date can't be checked against a period.
      if (it.timestamp === null) return 'unverifiable';
      if (range.after !== null && it.timestamp <= range.after) return 'range';
      if (range.before !== null && it.timestamp >= range.before) return 'range';
    }
    if (kinds.size && HAS_KIND.includes(it.category)) {
      if (!it.kind) return 'unverifiable';
      if (!kinds.has(it.kind)) return 'kind';
    }
    if (it.category === 'following' && f.notFollowingBack) {
      if (it.flags?.followsYou) return 'followsBack';
      if (opts.needFlags && it.flags?.followsYou === undefined) return 'unverifiable';
    }
    if ((it.category === 'following' || it.category === 'followers') && f.skipVerified && it.flags?.verified) return 'verified';
    const haystack = it.category === 'following' || it.category === 'followers' ? `${it.owner} ${it.text}` : it.text;
    if (content && !normalizeText(haystack).includes(content)) return 'content';
    if (regex && !regex.test(haystack)) return 'pattern';
    return null;
  };
}

/** Date window for Your activity's own filter (unix seconds, -1 = open end). */
export function activityWindow(f: ItemFilter): { start: number; end: number } {
  const r = computeRange(f);
  return {
    start: r.after !== null ? Math.floor(r.after / 1000) : -1,
    end: r.before !== null ? Math.ceil(r.before / 1000) : -1,
  };
}
