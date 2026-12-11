import type { ParsedExport } from './datapackage';

/** Everything the Statistics tab shows, computed locally from an Instagram export. */
export interface ExportStats {
  messages: number;
  comments: number;
  likes: number;
  saved: number;
  following: number;
  followers: number;
  /** Accounts you follow that don't follow you back (by username, from the export). */
  notFollowingBack: number;
  conversations: number;
  first: Date | null;
  last: Date | null;
  activeDays: number;
  busiestDay: { day: string; count: number } | null;
  /** Messages + comments + likes per month. */
  byMonth: { month: string; messages: number; comments: number; likes: number }[];
  byHour: number[];
  /** Monday first. */
  byWeekday: number[];
  topConversations: { id: string; name: string; group: boolean; count: number }[];
  topLiked: { name: string; count: number }[];
  topCommented: { name: string; count: number }[];
  topWords: { word: string; count: number }[];
  topEmojis: { emoji: string; count: number }[];
  avgLength: number;
  nightOwl: number;
  shared: number;
}

const STOPWORDS = new Set((
  // fr
  'les des une est pas que qui dans pour sur avec mais plus tout tous toute toutes son ses aux ont été être '
  + 'fait faire comme bien très aussi peu non oui elle ils elles nous vous leur leurs lui moi toi mon ton ta '
  + 'mes tes nos vos ces cet cette ceux par ici là quoi quand alors donc car comment où après avant encore '
  + 'jamais rien même autre autres sans sous chez entre vers ouais bah euh juste trop ça cest c’est j’ai '
  + 'jai suis es sont était avais avait vais vas va peut faut dit fais etc lol mdr ptdr '
  // en
  + 'the and for you that this with have are was not but all can just like get got your what out its it’s '
  + 'dont don’t yeah yes they them then than there their from will would should could about what’s '
  + 'when where who how why which one too also some any been were did does doing has had him her his '
  + 'she our ours i’m im i’ll ill you’re youre lmao haha '
  // Instagram system texts found in exports
  + 'sent attachment liked message reacted replied story reel shared vous avez envoyé une pièce jointe'
).split(/\s+/));

const URL_RE = /https?:\/\/\S+/gi;
const MENTION_RE = /@[\w.]+/g;
const WORD_RE = /[\p{L}][\p{L}\p{N}'’-]*/gu;
const EMOJI_RE = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu;
/** System lines Instagram writes in place of a message ("Liked a message", "You sent an attachment."). */
const SYSTEM_RE = /^(liked a message|a aimé un message|you sent an attachment\.?|vous avez envoyé une pièce jointe\.?|reacted .* to your message|.* sent an attachment\.?)$/i;

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

export function computeExportStats(data: ParsedExport, topN = 10): ExportStats {
  const byHour = new Array<number>(24).fill(0);
  const byWeekday = new Array<number>(7).fill(0);
  const months = new Map<string, { messages: number; comments: number; likes: number }>();
  const days = new Map<string, number>();
  const words = new Map<string, number>();
  const emojis = new Map<string, number>();
  let first: Date | null = null;
  let last: Date | null = null;
  let textChars = 0;
  let textCount = 0;
  let night = 0;
  let total = 0;
  let shared = 0;

  const count = (ts: number | null, field: 'messages' | 'comments' | 'likes') => {
    if (ts === null) return;
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return;
    total++;
    if (!first || d < first) first = d;
    if (!last || d > last) last = d;
    const h = d.getHours();
    byHour[h]++;
    if (h < 5) night++;
    byWeekday[(d.getDay() + 6) % 7]++;
    const mk = monthKey(d);
    const m = months.get(mk) ?? { messages: 0, comments: 0, likes: 0 };
    m[field]++;
    months.set(mk, m);
    const dk = dayKey(d);
    days.set(dk, (days.get(dk) ?? 0) + 1);
  };

  const readText = (text: string) => {
    if (!text || SYSTEM_RE.test(text.trim())) return;
    textChars += text.length;
    textCount++;
    for (const e of text.match(EMOJI_RE) ?? []) emojis.set(e, (emojis.get(e) ?? 0) + 1);
    for (const raw of text.replace(URL_RE, ' ').replace(MENTION_RE, ' ').match(WORD_RE) ?? []) {
      const w = raw.toLowerCase().replace(/['’-]+$/, '');
      if (w.length < 3 || STOPWORDS.has(w)) continue;
      words.set(w, (words.get(w) ?? 0) + 1);
    }
  };

  let messages = 0;
  for (const thread of data.threads) {
    for (const m of thread.mine) {
      messages++;
      count(m.timestamp, 'messages');
      if (m.kind === 'reel' || m.kind === 'link') shared++;
      readText(m.text);
    }
  }
  for (const c of data.comments) {
    count(c.timestamp, 'comments');
    readText(c.text);
  }
  for (const l of data.likes) count(l.timestamp, 'likes');

  const byMonth: ExportStats['byMonth'] = [];
  if (first && last) {
    const cursor = new Date((first as Date).getFullYear(), (first as Date).getMonth(), 1);
    const end = new Date((last as Date).getFullYear(), (last as Date).getMonth(), 1);
    while (cursor <= end) {
      const key = monthKey(cursor);
      byMonth.push({ month: key, ...(months.get(key) ?? { messages: 0, comments: 0, likes: 0 }) });
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  let busiestDay: ExportStats['busiestDay'] = null;
  for (const [day, n] of days) if (!busiestDay || n > busiestDay.count) busiestDay = { day, count: n };

  const tally = (names: string[]) => {
    const map = new Map<string, number>();
    for (const n of names) if (n) map.set(n, (map.get(n) ?? 0) + 1);
    return [...map].sort((a, b) => b[1] - a[1]).slice(0, topN).map(([name, n]) => ({ name, count: n }));
  };

  const followerSet = new Set(data.followers.map(f => f.username));

  return {
    messages,
    comments: data.comments.length,
    likes: data.likes.length,
    saved: data.saved.length,
    following: data.following.length,
    followers: data.followers.length,
    notFollowingBack: data.followers.length ? data.following.filter(f => !followerSet.has(f.owner)).length : 0,
    conversations: data.threads.filter(t => t.mine.length).length,
    first,
    last,
    activeDays: days.size,
    busiestDay,
    byMonth,
    byHour,
    byWeekday,
    topConversations: data.threads
      .filter(t => t.mine.length)
      .slice(0, topN)
      .map(t => ({ id: t.id, name: t.title, group: t.group, count: t.mine.length })),
    topLiked: tally(data.likes.map(l => l.owner)),
    topCommented: tally(data.comments.map(c => c.owner)),
    topWords: [...words].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([word, n]) => ({ word, count: n })),
    topEmojis: [...emojis].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([emoji, n]) => ({ emoji, count: n })),
    avgLength: textCount ? Math.round(textChars / textCount) : 0,
    nightOwl: total ? Math.round((night / total) * 100) : 0,
    shared,
  };
}
