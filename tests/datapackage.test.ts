import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import {
  exportTotals, fixText, labelMap, parseExportFiles, parseExportZip, parseLikedPosts, parseSavedPosts, readArray, WANTED_RE,
} from '../src/core/datapackage';
import { shortcodeToPk } from '../src/core/shortcode';
import { computeExportStats } from '../src/core/stats';

/** Instagram writes UTF-8 bytes as separate \u00XX characters. */
const mojibake = (s: string) => String.fromCharCode(...new TextEncoder().encode(s));
const ts = (iso: string) => Math.floor(Date.parse(iso) / 1000);

const ROOT = 'instagram-moi.demo-2026-12-01';
const FILES: Record<string, unknown> = {
  [`${ROOT}/personal_information/personal_information/personal_information.json`]: {
    profile_user: [{ string_map_data: { Username: { value: 'Moi.Demo' }, Name: { value: mojibake('Moi Démo') } } }],
  },
  [`${ROOT}/your_instagram_activity/likes/liked_posts.json`]: {
    likes_media_likes: [
      { title: 'lea.photo', string_list_data: [{ href: 'https://www.instagram.com/p/C0ffee12345/', value: '👍', timestamp: ts('2026-03-01T10:00') }] },
      { title: 'nasa', string_list_data: [{ href: 'https://www.instagram.com/reel/DAbc_-12345/', value: '👍', timestamp: ts('2026-04-02T02:00') }] },
      { title: 'lea.photo', string_list_data: [{ href: 'https://www.instagram.com/p/C0ffee12345/', timestamp: ts('2026-03-01T10:00') }] },
    ],
  },
  // The 2025+ "label_values" dialect.
  [`${ROOT}/your_instagram_activity/saved/saved_posts.json`]: [
    {
      timestamp: ts('2026-05-05T12:00'),
      label_values: [
        { label: 'URL', value: 'https://www.instagram.com/p/Bxyz12345ab/', href: 'https://www.instagram.com/p/Bxyz12345ab/' },
        { label: 'Owner', dict: [{ label: 'Username', value: 'tom_travel' }] },
      ],
    },
    { title: 'chat.mignon', string_map_data: { 'Saved on': { href: 'https://www.instagram.com/reel/Cxyz12345ab/', timestamp: ts('2026-05-06T12:00') } } },
  ],
  [`${ROOT}/connections/followers_and_following/following.json`]: {
    relationships_following: [
      { title: 'lea.photo', string_list_data: [{ href: 'https://www.instagram.com/_u/lea.photo', timestamp: ts('2024-01-01') }] },
      { title: 'nasa', string_list_data: [{ href: 'https://www.instagram.com/_u/nasa', timestamp: ts('2024-02-01') }] },
      { title: '', string_list_data: [{ href: 'https://www.instagram.com/tom_travel', timestamp: ts('2024-03-01') }] },
    ],
  },
  [`${ROOT}/connections/followers_and_following/followers_1.json`]: [
    { title: '', string_list_data: [{ href: 'https://www.instagram.com/lea.photo', value: 'lea.photo', timestamp: ts('2024-01-02') }] },
    { title: '', string_list_data: [{ href: 'https://www.instagram.com/tom_travel', value: 'tom_travel', timestamp: ts('2024-03-02') }] },
  ],
  [`${ROOT}/your_instagram_activity/comments/post_comments_1.json`]: [
    { string_map_data: { Comment: { value: mojibake('Très beau 😍😍') }, 'Media Owner': { value: 'lea.photo' }, Time: { timestamp: ts('2026-03-02T23:30') } } },
    { string_map_data: { Comment: { value: 'magnifique photo' }, 'Media Owner': { value: 'lea.photo' }, Time: { timestamp: ts('2026-03-03T01:30') } } },
  ],
  [`${ROOT}/your_instagram_activity/comments/reels_comments.json`]: {
    comments_reels_comments: [
      { string_map_data: { Comment: { value: 'magnifique fusée' }, 'Media Owner': { value: 'nasa' }, Time: { timestamp: ts('2026-04-03T12:00') } } },
    ],
  },
  [`${ROOT}/your_instagram_activity/messages/inbox/tomtravel_1001/message_1.json`]: {
    participants: [{ name: 'Tom' }, { name: mojibake('Moi Démo') }],
    title: 'Tom',
    thread_path: 'inbox/tomtravel_1001',
    messages: [
      { sender_name: mojibake('Moi Démo'), timestamp_ms: Date.parse('2026-03-04T21:00'), content: 'regarde ce reel', share: { link: 'https://www.instagram.com/reel/C0ffee12345/' } },
      { sender_name: 'Tom', timestamp_ms: Date.parse('2026-03-04T21:05'), content: 'mdr' },
      { sender_name: mojibake('Moi Démo'), timestamp_ms: Date.parse('2026-03-04T21:06'), content: mojibake('génial 😍') },
    ],
  },
  [`${ROOT}/your_instagram_activity/messages/inbox/tomtravel_1001/message_2.json`]: {
    participants: [{ name: 'Tom' }, { name: mojibake('Moi Démo') }],
    title: 'Tom',
    messages: [{ sender_name: mojibake('Moi Démo'), timestamp_ms: Date.parse('2026-02-01T08:00'), content: 'salut' }],
  },
  [`${ROOT}/your_instagram_activity/messages/inbox/groupe_2002/message_1.json`]: {
    participants: [{ name: 'Tom' }, { name: 'Léa' }, { name: mojibake('Moi Démo') }],
    title: mojibake('Les copains ✈️'),
    messages: [{ sender_name: 'Tom', timestamp_ms: Date.parse('2026-02-01T08:00'), content: 'yo' }],
  },
  [`${ROOT}/media/photos/202603/huge.jpg`]: 'not json',
};

const asMap = () => new Map(Object.entries(FILES).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));

describe('text helpers', () => {
  it('repairs mojibake but leaves correct text alone', () => {
    expect(fixText(mojibake('Démo ✈️ 😍'))).toBe('Démo ✈️ 😍');
    expect(fixText('Démo')).toBe('Démo');
    expect(fixText('déjà 😍')).toBe('déjà 😍');
    expect(fixText('')).toBe('');
  });

  it('reads wrapped arrays and label_values', () => {
    expect(readArray({ a: [1, 2] })).toEqual([1, 2]);
    expect(readArray([3])).toEqual([3]);
    expect(readArray({ a: 1 })).toEqual([]);
    expect(labelMap({ label_values: [{ label: 'A', value: mojibake('é'), href: 'h' }, { label: 'B', dict: [{ label: 'C', value: 1 }] }] }))
      .toEqual({ A: 'é', 'A#href': 'h', C: 1 });
  });

  it('only inflates the files it needs', () => {
    expect(WANTED_RE.test('x/your_instagram_activity/likes/liked_posts.json')).toBe(true);
    expect(WANTED_RE.test('x/media/photos/1.jpg')).toBe(false);
    expect(WANTED_RE.test('x/messages/inbox/a_1/message_3.json')).toBe(true);
  });
});

describe('sections', () => {
  it('turns liked links into media ids, without duplicates', () => {
    const likes = parseLikedPosts(FILES[`${ROOT}/your_instagram_activity/likes/liked_posts.json`]);
    expect(likes).toHaveLength(2);
    expect(likes[0]).toMatchObject({ key: `${shortcodeToPk('C0ffee12345')}_0`, owner: 'lea.photo', category: 'likes' });
    expect(likes[1].kind).toBe('reel');
  });

  it('never keeps a raw link from the file', () => {
    const [like] = parseLikedPosts([{ title: 'x', string_list_data: [{ href: 'javascript:alert(1)//instagram.com/reel/C0ffee12345/', timestamp: 1 }] }]);
    expect(like.url).toBe('https://www.instagram.com/reel/C0ffee12345/');
  });

  it('reads both saved-post dialects', () => {
    const saved = parseSavedPosts(FILES[`${ROOT}/your_instagram_activity/saved/saved_posts.json`]);
    expect(saved.map(s => s.owner)).toEqual(['tom_travel', 'chat.mignon']);
    expect(saved[0].timestamp).toBe(Date.parse('2026-05-05T12:00'));
    expect(saved[1].kind).toBe('reel');
  });
});

describe('whole export', () => {
  const data = parseExportFiles(asMap());

  it('finds every section, wherever it is', () => {
    expect(data.username).toBe('moi.demo');
    expect(data.displayName).toBe('Moi Démo');
    expect(exportTotals(data)).toEqual({ likes: 2, saved: 2, following: 3, followers: 2, comments: 3, messages: 3, threads: 2, posts: 0 });
    expect(data.following.map(f => f.owner)).toEqual(['lea.photo', 'nasa', 'tom_travel']);
    expect(data.comments.filter(c => c.reel)).toHaveLength(1);
  });

  it('merges conversation files and keeps only your messages', () => {
    const tom = data.threads.find(t => t.id === 'tomtravel_1001')!;
    expect(tom.mine.map(m => m.text)).toEqual(['salut', 'regarde ce reel', 'génial 😍']);
    expect(tom.total).toBe(4);
    expect(tom.group).toBe(false);
    const group = data.threads.find(t => t.id === 'groupe_2002')!;
    expect(group).toMatchObject({ title: 'Les copains ✈️', group: true, mine: [] });
  });

  it('reads a zip', () => {
    const zip = zipSync(Object.fromEntries([...asMap()].map(([k, v]) => [k, strToU8(v)])));
    expect(exportTotals(parseExportZip(zip))).toEqual(exportTotals(data));
  });

  it('computes the statistics', () => {
    const stats = computeExportStats(data);
    expect(stats).toMatchObject({ messages: 3, comments: 3, likes: 2, saved: 2, following: 3, followers: 2, conversations: 1, notFollowingBack: 1, shared: 1 });
    expect(stats.topCommented[0]).toEqual({ name: 'lea.photo', count: 2 });
    expect(stats.topEmojis[0]).toEqual({ emoji: '😍', count: 3 });
    expect(stats.topWords[0]).toEqual({ word: 'magnifique', count: 2 });
    expect(stats.byMonth.map(m => m.month)).toEqual(['2026-02', '2026-03', '2026-04']);
    expect(stats.byMonth[1]).toEqual({ month: '2026-03', messages: 2, comments: 2, likes: 1 });
    expect(stats.nightOwl).toBeGreaterThan(0);
    expect(stats.first?.getTime()).toBe(Date.parse('2026-02-01T08:00'));
  });
});
