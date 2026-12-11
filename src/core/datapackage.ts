import { strFromU8, unzipSync } from 'fflate';
import { shortcodeFromUrl, shortcodeToPk, usernameFromUrl } from './shortcode';
import type { Item, MediaKind } from './types';

/**
 * Parser for Instagram's "Download your information" export (JSON format).
 * Folders moved several times (your_instagram_activity/, connections/, media/
 * vs content/…), so files are recognised by name wherever they are.
 * Instagram also writes UTF-8 bytes as separate \u00XX characters: fixText()
 * repairs that ("Ã©" → "é").
 */

export interface ExportComment {
  text: string;
  owner: string;
  timestamp: number | null;
  reel: boolean;
}

export interface ExportMessage {
  sender: string;
  mine: boolean;
  timestamp: number;
  text: string;
  kind: MediaKind;
}

export interface ExportThread {
  id: string;
  title: string;
  participants: string[];
  group: boolean;
  /** Your messages only (texts of the others are not kept). */
  mine: ExportMessage[];
  total: number;
}

export interface ParsedExport {
  username: string | null;
  displayName: string | null;
  likes: Item[];
  saved: Item[];
  following: Item[];
  followers: { username: string; timestamp: number | null }[];
  comments: ExportComment[];
  threads: ExportThread[];
  posts: { timestamp: number | null; text: string }[];
  files: number;
}

export function emptyExport(): ParsedExport {
  return { username: null, displayName: null, likes: [], saved: [], following: [], followers: [], comments: [], threads: [], posts: [], files: 0 };
}

// ---- text helpers ---------------------------------------------------------------------------

const utf8 = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8', { fatal: true }) : null;

/** Repairs Instagram's latin-1 / UTF-8 mix-up without touching correct text. */
export function fixText(s: string): string {
  if (!s || !utf8 || !/[\u0080-ÿ]/.test(s)) return s;
  for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) > 0xff) return s;
  try {
    return utf8.decode(Uint8Array.from(s, c => c.charCodeAt(0)));
  } catch {
    return s;
  }
}

const stripBom = (s: string) => (s.charCodeAt(0) === 0xfeff ? s.slice(1) : s);

function parseJson(text: string): any {
  try {
    return JSON.parse(stripBom(text));
  } catch {
    return null;
  }
}

/** Export files are either an array or an object wrapping a single array. */
export function readArray(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    const arrays = Object.values(data).filter(Array.isArray) as any[][];
    if (arrays.length === 1) return arrays[0];
    if (arrays.length > 1) return arrays.flat();
  }
  return [];
}

/** Seconds or milliseconds → milliseconds. */
const toMs = (v: unknown): number | null => {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n < 1e12 ? n * 1000 : n;
};

/** Flattens `label_values` (and nested `dict`s) into `{ label: value }`, keeping `label#href` / `label#ts`. */
export function labelMap(item: any): Record<string, string | number> {
  const map: Record<string, string | number> = {};
  const visit = (list: any[], depth: number) => {
    if (depth > 6) return;
    for (const lv of list ?? []) {
      if (!lv || typeof lv !== 'object') continue;
      const label = lv.label;
      if (label) {
        if (lv.value !== undefined && map[label] === undefined) map[label] = typeof lv.value === 'number' ? lv.value : fixText(String(lv.value));
        if (lv.href !== undefined) map[`${label}#href`] = String(lv.href);
        if (lv.timestamp_value !== undefined) map[`${label}#ts`] = Number(lv.timestamp_value);
      }
      if (Array.isArray(lv.dict)) visit(lv.dict, depth + 1);
      if (Array.isArray(lv.vec)) visit(lv.vec, depth + 1);
    }
  };
  visit(item?.label_values ?? [], 0);
  return map;
}

const first = (item: any) => item?.string_list_data?.[0] ?? {};

/** Rebuilds a clean post link from the shortcode: never reuse a raw link from the file. */
const postUrl = (code: string, raw: string) => `https://www.instagram.com/${/\/reels?\//.test(raw) ? 'reel' : 'p'}/${code}/`;

// ---- sections ---------------------------------------------------------------------------------

export function parseLikedPosts(data: any): Item[] {
  const out: Item[] = [];
  for (const item of readArray(data)) {
    const labels = labelMap(item);
    const entry = first(item);
    const url = String(labels.URL ?? labels['URL#href'] ?? entry.href ?? '');
    const code = shortcodeFromUrl(url);
    const pk = code ? shortcodeToPk(code) : null;
    if (!pk) continue;
    const owner = fixText(String(item.title || labels.Username || labels.Owner || ''));
    out.push({
      key: `${pk}_0`,
      category: 'likes',
      mediaId: pk,
      text: fixText(String(labels.Caption ?? '')),
      owner,
      timestamp: toMs(item.timestamp ?? entry.timestamp),
      url: postUrl(code!, url),
      thumb: null,
      kind: /\/reels?\//.test(url) ? 'reel' : null,
    });
  }
  return dedupe(out);
}

export function parseSavedPosts(data: any): Item[] {
  const out: Item[] = [];
  for (const item of readArray(data)) {
    const labels = labelMap(item);
    const map = item?.string_map_data ?? {};
    const saved = map['Saved on'] ?? Object.values(map).find((v: any) => v?.href) ?? {};
    const url = String(saved.href ?? labels.URL ?? labels['URL#href'] ?? first(item).href ?? '');
    const code = shortcodeFromUrl(url);
    const pk = code ? shortcodeToPk(code) : null;
    if (!pk) continue;
    out.push({
      key: pk,
      category: 'saved',
      mediaId: pk,
      text: '',
      owner: fixText(String(item.title || labels.Username || labels.Owner || '')),
      timestamp: toMs(saved.timestamp ?? item.timestamp),
      url: postUrl(code!, url),
      thumb: null,
      kind: /\/reels?\//.test(url) ? 'reel' : null,
    });
  }
  return dedupe(out);
}

function accountEntries(data: any): { username: string; timestamp: number | null; href: string }[] {
  const out: { username: string; timestamp: number | null; href: string }[] = [];
  for (const item of readArray(data)) {
    const entry = first(item);
    const href = String(entry.href ?? '');
    const name = String(entry.value || item.title || usernameFromUrl(href) || '').trim().replace(/^@/, '');
    if (!/^[A-Za-z0-9._]{1,30}$/.test(name)) continue;
    out.push({ username: name.toLowerCase(), timestamp: toMs(entry.timestamp ?? item.timestamp), href });
  }
  return out;
}

export function parseFollowing(data: any): Item[] {
  const seen = new Set<string>();
  const out: Item[] = [];
  for (const e of accountEntries(data)) {
    if (seen.has(e.username)) continue;
    seen.add(e.username);
    out.push({
      key: `u:${e.username}`,
      category: 'following',
      text: '',
      owner: e.username,
      timestamp: e.timestamp,
      url: `https://www.instagram.com/${e.username}/`,
      thumb: null,
      kind: null,
    });
  }
  return out;
}

export function parseComments(data: any, reel: boolean): ExportComment[] {
  const out: ExportComment[] = [];
  for (const item of readArray(data)) {
    const map = item?.string_map_data ?? {};
    const labels = labelMap(item);
    const text = map.Comment?.value ?? labels.Comment;
    if (text === undefined) continue;
    out.push({
      text: fixText(String(text)),
      owner: fixText(String(map['Media Owner']?.value ?? labels['Media Owner'] ?? '')),
      timestamp: toMs(map.Time?.timestamp ?? labels['Time#ts'] ?? labels.Time ?? item.timestamp),
      reel,
    });
  }
  return out;
}

function messageKind(m: any): MediaKind {
  if (m.photos?.length) return 'photo';
  if (m.videos?.length) return 'video';
  if (m.audio_files?.length) return 'voice';
  if (m.share?.link) return /\/reels?\//.test(m.share.link) ? 'reel' : 'link';
  if (m.content && /https?:\/\//.test(m.content)) return 'link';
  if (m.content) return 'text';
  return 'other';
}

interface RawMessage {
  sender: string;
  timestamp: number;
  text: string;
  kind: MediaKind;
}

interface RawThread {
  title: string;
  participants: Set<string>;
  messages: RawMessage[];
}

/** Messages of one conversation file (several message_N.json share a thread folder). */
export function parseThreadFile(data: any): { title: string; participants: string[]; path: string; messages: RawMessage[] } | null {
  if (!data || !Array.isArray(data.messages)) return null;
  return {
    title: fixText(String(data.title ?? '')),
    participants: (data.participants ?? []).map((p: any) => fixText(String(p?.name ?? ''))).filter(Boolean),
    path: String(data.thread_path ?? ''),
    messages: data.messages
      .filter((m: any) => m && Number.isFinite(Number(m.timestamp_ms)))
      .map((m: any) => ({
        sender: fixText(String(m.sender_name ?? '')),
        timestamp: Number(m.timestamp_ms),
        text: fixText(String(m.content ?? m.share?.share_text ?? '')),
        kind: messageKind(m),
      })),
  };
}

function dedupe(items: Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter(i => (seen.has(i.key) ? false : (seen.add(i.key), true)));
}

// ---- whole export -----------------------------------------------------------------------------------

const RE = {
  liked: /(?:^|\/)liked_posts\.json$/i,
  saved: /(?:^|\/)saved_posts\.json$/i,
  following: /(?:^|\/)following\.json$/i,
  followers: /(?:^|\/)followers(?:_\d+)?\.json$/i,
  postComments: /(?:^|\/)post_comments(?:_\d+)?\.json$/i,
  reelComments: /(?:^|\/)reels?_comments(?:_\d+)?\.json$/i,
  thread: /(?:^|\/)messages\/(?:inbox|message_requests|archived_threads)\/([^/]+)\/message_\d+\.json$/i,
  personal: /(?:^|\/)personal_information\.json$/i,
  posts: /(?:^|\/)(?:media|content)\/posts(?:_\d+)?\.json$/i,
};

export const WANTED_RE = new RegExp(Object.values(RE).map(r => r.source).join('|'), 'i');

/** `files` maps archive paths to their text content. */
export function parseExportFiles(files: Map<string, string>): ParsedExport {
  const out = emptyExport();
  const threads = new Map<string, RawThread>();
  const followers = new Map<string, number | null>();

  for (const [rawPath, text] of files) {
    const path = rawPath.replace(/\\/g, '/');
    if (!WANTED_RE.test(path)) continue;
    const data = parseJson(text);
    if (data === null) continue;
    out.files++;
    if (RE.liked.test(path)) out.likes.push(...parseLikedPosts(data));
    else if (RE.saved.test(path)) out.saved.push(...parseSavedPosts(data));
    else if (RE.following.test(path)) out.following.push(...parseFollowing(data));
    else if (RE.followers.test(path)) for (const e of accountEntries(data)) followers.set(e.username, e.timestamp);
    else if (RE.postComments.test(path)) out.comments.push(...parseComments(data, false));
    else if (RE.reelComments.test(path)) out.comments.push(...parseComments(data, true));
    else if (RE.personal.test(path)) {
      const entry = readArray(data)[0] ?? data;
      const map = entry?.string_map_data ?? {};
      const labels = labelMap(entry);
      out.username = String(map.Username?.value ?? labels.Username ?? '').toLowerCase() || out.username;
      out.displayName = fixText(String(map.Name?.value ?? labels.Name ?? '')) || out.displayName;
    } else if (RE.posts.test(path)) {
      for (const p of readArray(data)) {
        const ts = toMs(p?.creation_timestamp ?? p?.media?.[0]?.creation_timestamp);
        out.posts.push({ timestamp: ts, text: fixText(String(p?.title ?? p?.media?.[0]?.title ?? '')) });
      }
    } else {
      const m = RE.thread.exec(path);
      const parsed = m ? parseThreadFile(data) : null;
      if (m && parsed) {
        const id = m[1];
        let t = threads.get(id);
        if (!t) threads.set(id, (t = { title: parsed.title, participants: new Set(), messages: [] }));
        parsed.participants.forEach(p => t!.participants.add(p));
        t.messages.push(...parsed.messages);
      }
    }
  }

  out.likes = dedupe(out.likes);
  out.saved = dedupe(out.saved);
  out.followers = [...followers].map(([username, timestamp]) => ({ username, timestamp }));
  out.threads = buildThreads(threads, out.displayName);
  return out;
}

/** Your display name is the one sending in the most conversations when the profile file is missing. */
function guessMe(threads: Map<string, { messages: { sender: string }[] }>): string | null {
  const counts = new Map<string, number>();
  for (const t of threads.values()) {
    for (const name of new Set(t.messages.map(m => m.sender))) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  let best: string | null = null;
  let max = 0;
  for (const [name, n] of counts) if (n > max) [best, max] = [name, n];
  return threads.size > 1 ? best : null;
}

function buildThreads(raw: Map<string, RawThread>, displayName: string | null): ExportThread[] {
  const me = displayName || guessMe(raw);
  const out: ExportThread[] = [];
  for (const [id, t] of raw) {
    const participants = [...t.participants];
    const others = participants.filter(p => p !== me);
    const mine = t.messages
      .filter(m => me !== null && m.sender === me)
      .map(m => ({ ...m, mine: true }))
      .sort((a, b) => a.timestamp - b.timestamp);
    out.push({
      id,
      title: t.title || others.join(', ') || id,
      participants,
      group: participants.length > 2,
      mine,
      total: t.messages.length,
    });
  }
  return out.sort((a, b) => b.mine.length - a.mine.length);
}

export function parseExportZip(data: Uint8Array): ParsedExport {
  // Only inflate the files we read: exports also hold every photo and video.
  const files = unzipSync(data, { filter: f => WANTED_RE.test(f.name) });
  const map = new Map<string, string>();
  for (const [name, bytes] of Object.entries(files)) map.set(name, strFromU8(bytes));
  return parseExportFiles(map);
}

/** Accepts one or several .zip parts, or files picked from the extracted folder. */
export async function parseExportInput(files: File[]): Promise<ParsedExport> {
  const map = new Map<string, string>();
  let zips = 0;
  for (const f of files) {
    if (/\.zip$/i.test(f.name)) {
      zips++;
      const part = unzipSync(new Uint8Array(await f.arrayBuffer()), { filter: e => WANTED_RE.test(e.name) });
      for (const [name, bytes] of Object.entries(part)) map.set(`${zips}/${name}`, strFromU8(bytes));
      continue;
    }
    const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
    if (WANTED_RE.test(path)) map.set(path, await f.text());
  }
  return parseExportFiles(map);
}

export const exportTotals = (p: ParsedExport) => ({
  likes: p.likes.length,
  saved: p.saved.length,
  following: p.following.length,
  followers: p.followers.length,
  comments: p.comments.length,
  messages: p.threads.reduce((n, t) => n + t.mine.length, 0),
  threads: p.threads.length,
  posts: p.posts.length,
});
