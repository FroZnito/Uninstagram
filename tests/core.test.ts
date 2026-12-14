import { describe, expect, it } from 'vitest';
import { classifyFailure, parseCommentRows, parseLikeRows, parseRelativeAge, activityState } from '../src/core/api';
import { archiveToCsv, archiveToHtml, archiveToJson } from '../src/core/archive';
import { asBloksMap, findIdsAfter, parseBloksExpr, readBloksAnswer, scanBloks, unwrapConst } from '../src/core/bloks';
import { activityWindow, compileRegex, createMatcher, defaultFilter, parseAccounts, readAccounts, type ItemFilter } from '../src/core/filters';
import {
  cleanShortcode, compareIds, mediaPk, pkToDate, pkToShortcode, shortcodeFromUrl, shortcodeToPk, usernameFromUrl,
} from '../src/core/shortcode';
import type { Category, Item, ItemRecord } from '../src/core/types';

describe('shortcodes', () => {
  it('round-trips a 64-bit pk without losing precision', () => {
    const pk = '3456789012345678901';
    const code = pkToShortcode(pk);
    expect(shortcodeToPk(code)).toBe(pk);
    expect(Number(pk).toString()).not.toBe(pk); // proof that plain numbers would have broken it
  });

  it('strips the 28-character token of private share links', () => {
    const code = 'C0ffee12345';
    const token = 'x'.repeat(28);
    expect(cleanShortcode(code + token)).toBe(code);
    expect(shortcodeToPk(code + token)).toBe(shortcodeToPk(code));
    expect(cleanShortcode(code)).toBe(code);
  });

  it('reads post, reel and profile links', () => {
    expect(shortcodeFromUrl('https://www.instagram.com/p/C0ffee12345/')).toBe('C0ffee12345');
    expect(shortcodeFromUrl('https://www.instagram.com/reel/DAbc_-12345/?igsh=xyz')).toBe('DAbc_-12345');
    expect(shortcodeFromUrl('https://www.instagram.com/someone/p/C0ffee12345/')).toBe('C0ffee12345');
    expect(shortcodeFromUrl('https://example.com/')).toBeNull();
    expect(usernameFromUrl('https://www.instagram.com/_u/Lea.Photo')).toBe('lea.photo');
    expect(usernameFromUrl('https://www.instagram.com/explore/')).toBeNull();
  });

  it('handles owner suffixes, dates and ordering', () => {
    expect(mediaPk('3456789012345678901_123')).toBe('3456789012345678901');
    const d = pkToDate('3456789012345678901');
    expect(d?.getFullYear()).toBeGreaterThanOrEqual(2024);
    expect(compareIds('20000000000000000000', '3456789012345678901')).toBe(1);
    expect(compareIds('1_2', '1_9')).toBe(0);
  });
});

describe('Bloks reader', () => {
  it('parses the old named functions', () => {
    const expr = '(bk.action.map.Make, (bk.action.array.Make, "comment_id", "comment_text", "n"), (bk.action.array.Make, "17900000000000001", "nice \\"one\\"", (bk.action.i64.Const, 5)))';
    expect(asBloksMap(parseBloksExpr(expr))).toEqual({ comment_id: '17900000000000001', comment_text: 'nice "one"', n: 5 });
  });

  it('parses the compact late-2026 aliases and keeps 64-bit ids exact', () => {
    const expr = '(f4i, (dkc, "media_id", "is_selectable", "media_type"), (dkc, 3456789012345678901, (dqp, true), (ety, 8)))';
    expect(asBloksMap(parseBloksExpr(expr))).toEqual({ media_id: '3456789012345678901', is_selectable: true, media_type: 8 });
    expect(unwrapConst(parseBloksExpr('(a, (b, 7))'))).toBe(7);
  });

  it('throws on unbalanced input and refuses non-maps', () => {
    expect(() => parseBloksExpr('(f4i, (dkc, "a")')).toThrow();
    expect(asBloksMap(parseBloksExpr('(f4i, (dkc, "a"), (xyz, 1))'))).toBeNull();
    expect(asBloksMap(parseBloksExpr('(f4i, (dkc, 1), (dkc, 2))'))).toBeNull();
  });

  it('reads the guard, errors and logged-out answers', () => {
    expect(readBloksAnswer('for (;;);{"payload":1}').json).toEqual({ payload: 1 });
    expect(readBloksAnswer('for (;;);{"error":1357001,"errorSummary":"Please log in"}').error?.login).toBe(true);
    expect(readBloksAnswer('for (;;);{"error":1357054,"errorSummary":"Stale"}').error?.login).toBe(false);
    const html = readBloksAnswer('<html><a href="/accounts/login/">');
    expect(html.error).toMatchObject({ code: 'format', login: true });
  });

  it('collects rows, embedded app calls and the action ids', () => {
    const tree = [
      '(zrk,',
      '(f4i, (dkc, "comment_id", "comment_text"), (dkc, "1", "a")),',
      '(hgx, "com.instagram.privacy.activity_center.comments_next", (f4i, (dkc, "cursor", "container_id"), (dkc, "abc", (ety, 1038143070)))),',
      '(qbz, "com.instagram.privacy.activity_center.comments_delete", (ety, 1038143070), (ety, 1038143071)))',
    ].join(' ');
    const json = { layout: { bloks_payload: { tree } } };
    const scan = scanBloks(json, ['comment_id']);
    expect(scan.maps.filter(m => m.comment_id !== undefined)).toHaveLength(1);
    expect(scan.calls).toEqual([{ appId: 'com.instagram.privacy.activity_center.comments_next', params: { cursor: 'abc', container_id: 1038143070 } }]);
    expect(findIdsAfter(json, 'com.instagram.privacy.activity_center.comments_delete')).toEqual([1038143070, 1038143071]);
    expect(scanBloks({ x: '(oops, "comment_id"' }, ['comment_id']).unreadable).toBe(1);
  });
});

describe('Your activity rows', () => {
  const now = Date.UTC(2026, 11, 1);

  it('reads relative ages', () => {
    expect(parseRelativeAge('3w', now)).toBe(now - 3 * 7 * 86_400_000);
    expect(parseRelativeAge('5 h', now)).toBe(now - 5 * 3_600_000);
    expect(parseRelativeAge('2026-01-02', now)).toBe(Date.parse('2026-01-02'));
    expect(parseRelativeAge('hier', now)).toBeNull();
  });

  it('keeps only the comments you can delete', () => {
    const rows = parseCommentRows([
      { comment_id: '111', comment_text: 'nice', comment_time: '2d', post_id: '999_5', post_author_username: 'lea', post_media_code: 'C0ffee12345', user_created_this_comment: true },
      { comment_id: '222', comment_text: 'not mine', post_id: '999', user_created_this_comment: false },
      { comment_id: 'x', post_id: '999' },
    ], now);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ key: '111', mediaId: '999', owner: 'lea', text: 'nice', url: 'https://www.instagram.com/p/C0ffee12345/', approxTime: true });
    expect(rows[0].timestamp).toBe(now - 2 * 86_400_000);
  });

  it('reads likes, their author and the post date', () => {
    const [row] = parseLikeRows([{
      media_id: '3456789012345678901_42', media_code: 'C0ffee12345', media_type: 1, media_product_type: 'clips',
      accessibility_label: 'Reel, by @nasa, shared November 12, 2026', media_image_url: 'javascript:alert(1)',
    }]);
    expect(row).toMatchObject({ key: '3456789012345678901_42', mediaId: '3456789012345678901', owner: 'nasa', kind: 'reel', thumb: null });
    expect(row.url).toBe('https://www.instagram.com/reel/C0ffee12345/');
    expect(new Date(row.timestamp!).getMonth()).toBe(10);
    const [fromCode] = parseLikeRows([{ media_code: 'C0ffee12345' }]);
    expect(fromCode.key).toBe(`${shortcodeToPk('C0ffee12345')}_0`);
  });

  it('sends the sort & filter state like the Apply button', () => {
    expect(activityState({ oldestFirst: true, start: 10, end: -1 })).toMatchObject({
      main_order_state_value: false, main_attribute_order_state_value: 'oldest_to_newest', main_date_start_state_value: 10, main_date_end_state_value: -1,
    });
  });
});

describe('error classification', () => {
  it('tells checkpoints, logouts, blocks and limits apart', () => {
    expect(classifyFailure(400, { message: 'challenge_required', challenge: {} })).toBe('checkpoint');
    expect(classifyFailure(400, { message: 'checkpoint_required' })).toBe('checkpoint');
    expect(classifyFailure(401, {})).toBe('login');
    expect(classifyFailure(403, { message: 'login_required', require_login: true })).toBe('login');
    expect(classifyFailure(400, { message: 'feedback_required', spam: true })).toBe('blocked');
    expect(classifyFailure(400, { message: 'Please wait a few minutes before you try again.' })).toBe('blocked');
    // Comes with a 401 while you are still logged in: a limit, not a logout.
    expect(classifyFailure(401, { message: 'Please wait a few minutes before you try again.', require_login: true })).toBe('blocked');
    expect(classifyFailure(429, {})).toBe('rate');
    expect(classifyFailure(404, { message: 'Media not found or unavailable' })).toBe('notfound');
    expect(classifyFailure(403, { message: 'nope' })).toBe('forbidden');
    expect(classifyFailure(502, {})).toBe('server');
    expect(classifyFailure(400, { message: 'invalid' })).toBe('fail');
  });
});

const item = (over: Partial<Item> = {}): Item => ({
  key: '1', category: 'comments', text: 'Trop bien ce café', owner: 'lea.photo', timestamp: Date.parse('2026-06-01T12:00'), url: null, thumb: null, kind: null, ...over,
});
const match = (f: Partial<ItemFilter>, it: Item, serverDates = false) => createMatcher({ ...defaultFilter(), ...f }, { serverDates })(it);

describe('filters', () => {
  it('matches text without accents or case and compiles regexes', () => {
    expect(match({ content: 'CAFE' }, item())).toBeNull();
    expect(match({ content: 'thé' }, item())).toBe('content');
    expect(match({ pattern: '/^trop/i' }, item())).toBeNull();
    expect(match({ pattern: '^bien' }, item())).toBe('pattern');
    expect(compileRegex('(').error).toBeTruthy();
  });

  it('keeps protected accounts and restricts to chosen ones', () => {
    expect(match({ keepAccounts: ['LEA.photo'] }, item())).toBe('kept');
    expect(match({ onlyAccounts: ['tom'] }, item())).toBe('account');
    expect(match({ onlyAccounts: ['lea.photo'] }, item())).toBeNull();
    expect(parseAccounts('@Lea.Photo, https://www.instagram.com/tom_travel/ ; nasa')).toEqual(['lea.photo', 'tom_travel', 'nasa']);
  });

  it('reads profile links, and says what it could not read', () => {
    for (const link of ['@Lea.Photo', 'lea.photo', 'https://www.instagram.com/lea.photo/?hl=fr', 'https://www.instagram.com/lea.photo?igsh=MWxyZGVmZw==',
      'https://www.instagram.com/lea.photo/reels/', 'instagram.com/lea.photo/#', 'https://www.instagram.com/_u/lea.photo/']) {
      expect(readAccounts(link)).toEqual({ names: ['lea.photo'], unreadable: [] });
    }
    for (const bad of ['https://www.instagram.com/p/DabC123/', 'https://www.instagram.com/stories/highlights/1/', 'https://example.com/lea', '@', 'léa!']) {
      expect(readAccounts(`ami, ${bad}`)).toEqual({ names: ['ami'], unreadable: [bad] });
    }
  });

  it('leaves alone what it can not tell from the accounts to spare', () => {
    const it0 = { key: '1', category: 'comments' as const, text: 'x', owner: '', timestamp: 1, url: null, thumb: null, kind: null };
    const match = createMatcher({ ...defaultFilter(), keepAccounts: ['lea'] }, { serverDates: true });
    expect(match(it0)).toBe('unverifiable');
    // A group message has no single partner.
    expect(match({ ...it0, category: 'dms' })).toBeNull();
    expect(createMatcher(defaultFilter(), { serverDates: true })(it0)).toBeNull();
  });

  it('only looks at the type of publication where there is one', () => {
    const match = createMatcher({ ...defaultFilter(), kinds: ['photo'] }, { serverDates: true });
    const it0 = { key: '1', text: 'x', owner: 'a', timestamp: 1, url: null, thumb: null };
    expect(match({ ...it0, category: 'dms', kind: 'text' })).toBeNull();
    expect(match({ ...it0, category: 'comments', kind: null })).toBeNull();
    expect(match({ ...it0, category: 'likes', kind: 'video' })).toBe('kind');
  });

  it('does not guess who follows you back in an export that does not say', () => {
    const person = { key: 'a', category: 'following' as const, text: '', owner: 'a', timestamp: 1, url: null, thumb: null, kind: null };
    const f = { ...defaultFilter(), notFollowingBack: true };
    expect(createMatcher(f, { serverDates: false, needFlags: true })(person)).toBe('unverifiable');
    expect(createMatcher(f, { serverDates: false, needFlags: true })({ ...person, flags: { followsYou: false } })).toBeNull();
  });

  it('never deletes undated items when a period is set, unless the server filtered', () => {
    const f = { afterDate: '2026-01-01T00:00', beforeDate: '2026-07-01T00:00' };
    expect(match(f, item())).toBeNull();
    expect(match(f, item({ timestamp: Date.parse('2025-12-01') }))).toBe('range');
    expect(match(f, item({ timestamp: null }))).toBe('unverifiable');
    expect(match(f, item({ timestamp: null }), true)).toBeNull();
  });

  it('filters kinds, follow-backs and verified accounts', () => {
    expect(match({ kinds: ['reel'] }, item({ category: 'posts', kind: 'photo' }))).toBe('kind');
    expect(match({ kinds: ['reel'] }, item({ category: 'posts', kind: 'reel' }))).toBeNull();
    expect(match({ kinds: ['reel'] }, item({ category: 'likes', kind: null }))).toBe('unverifiable');
    expect(match({ notFollowingBack: true }, item({ category: 'following', flags: { followsYou: true } }))).toBe('followsBack');
    expect(match({ notFollowingBack: true }, item({ category: 'following', flags: { followsYou: false } }))).toBeNull();
    expect(match({ skipVerified: true }, item({ category: 'followers', flags: { verified: true } }))).toBe('verified');
    // Account names are searched for follows.
    expect(match({ content: 'lea' }, item({ category: 'following', text: '' }))).toBeNull();
  });

  it('turns the period into Your activity seconds', () => {
    const f = { ...defaultFilter(), afterDate: '2026-01-01T00:00' };
    expect(activityWindow(f)).toEqual({ start: Math.floor(Date.parse('2026-01-01T00:00') / 1000), end: -1 });
    expect(activityWindow(defaultFilter())).toEqual({ start: -1, end: -1 });
  });
});

describe('archive export', () => {
  const records: ItemRecord[] = [
    { key: '1', category: 'comments', where: 'Comments', owner: 'lea', text: 'a "quoted", <b>text</b>', timestamp: '2026-01-01T00:00:00.000Z', url: 'https://www.instagram.com/p/C0ffee12345/', thumb: null, kind: null, status: 'done' },
    { key: '2', category: 'likes', where: 'Likes', owner: 'tom', text: '=SUM(A1)', timestamp: '', url: 'javascript:alert(1)', thumb: null, kind: 'reel', status: 'done' },
  ];
  const credit = { text: 'Uninstagram by FroZn', url: 'https://github.com/FroZnito/Uninstagram' };
  const labels = { comments: 'Comments', likes: 'Likes' } as Record<Category, string>;

  it('escapes CSV cells', () => {
    const csv = archiveToCsv(records);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"a ""quoted"", <b>text</b>"');
    expect(csv).toContain(`"'=SUM(A1)"`);
  });

  it('escapes HTML and only links to https', () => {
    const html = archiveToHtml(records, 'Archive', labels, credit);
    expect(html).not.toContain('<b>text</b>');
    expect(html).toContain('&lt;b&gt;');
    expect(html).not.toContain('javascript:');
  });

  it('writes JSON with the credit', () => {
    const data = JSON.parse(archiveToJson(records, credit));
    expect(data.items).toHaveLength(2);
    expect(JSON.stringify(data)).toContain('FroZn');
  });
});
