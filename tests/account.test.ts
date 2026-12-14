import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { viewerScript } from '../dev/fakeInstagram';
import { inner, openPage } from './page';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('account detection', () => {
  it('finds the account when Instagram keeps answering 429 to the profile routes', async () => {
    const { fake, controller, S } = await openPage({ profileRoutes: 'throttled' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(6000);
    expect(S.ig.state.value).toBe('ok');
    expect(S.ig.me.value).toMatchObject({ pk: fake.state.me.pk, username: 'moi.demo' });
  });

  it('is ready with the id of the cookies even when no route gives the name', async () => {
    const { fake, requests, controller, S } = await openPage({ profileRoutes: 'throttled', accountForm: 'throttled' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(6000);
    expect(S.ig.state.value).toBe('ok');
    expect(S.ig.me.value?.pk).toBe(fake.state.me.pk);
    const asked = requests.length;
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(requests.length).toBe(asked);
  });

  it('does not stay stuck when Instagram never answers', async () => {
    const { controller, S } = await openPage({ profileRoutes: 'silent', accountForm: 'silent' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(0);
    expect(S.ig.state.value).toBe('ok');
  });

  it('reports an expired session once, without asking again every few seconds', async () => {
    const { requests, controller, S } = await openPage({ accountForm: 'loggedOut' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(6000);
    expect(S.ig.state.value).toBe('missing');
    const asked = requests.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(S.ig.state.value).toBe('missing');
    expect(requests.length).toBe(asked);
  });

  it('notices a login and a logout in the same tab', async () => {
    const { fake, page, controller, S } = await openPage({}, { cookie: 'csrftoken=x' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(1000);
    expect(S.ig.state.value).toBe('missing');
    page.cookie = `csrftoken=x; ds_user_id=${fake.state.me.pk}`;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(S.ig.me.value?.username).toBe('moi.demo');
    page.cookie = 'csrftoken=x';
    await vi.advanceTimersByTimeAsync(5000);
    expect(S.ig.state.value).toBe('missing');
    expect(S.ig.me.value).toBeNull();
  });
});

describe('account name and picture', () => {
  const picture = 'https://scontent-cdg4-1.cdninstagram.com/v/t51/me_hd.jpg?x=1';
  const me = { pk: '7000000001', username: 'moi.demo', full_name: 'Moi (démo)' };

  it('reads both from the open page, at once and without any request', async () => {
    const { requests, controller, S } = await openPage({}, { scripts: ['{"other":1}', 'not json "PolarisViewer"', inner(viewerScript(me))] });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(0);
    expect(S.ig.me.value).toMatchObject({ ...me, profile_pic_url: picture });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(requests).toEqual([]);
  });

  it('waits a little when the page delivers them late', async () => {
    const scripts: string[] = [];
    const { requests, controller, S } = await openPage({}, { scripts });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(1200);
    expect(S.ig.me.value?.username).toBe('');
    scripts.push(inner(viewerScript(me)));
    await vi.advanceTimersByTimeAsync(1000);
    expect(S.ig.me.value).toMatchObject({ username: 'moi.demo', profile_pic_url: picture });
    expect(requests).toEqual([]);
  });

  it('uses the web app module, and never asks for one that does not exist', async () => {
    const { controller, S } = await openPage({}, { modules: { PolarisViewer: { id: me.pk, data: { ...me, id: me.pk, profile_pic_url: picture } } } });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(0);
    expect(S.ig.me.value).toMatchObject({ username: 'moi.demo', profile_pic_url: picture });
  });

  it('never shows the name or picture of another account', async () => {
    const other = { pk: '42', username: 'quelquun', full_name: 'X' };
    const { controller, S } = await openPage({ accountForm: 'throttled' }, { scripts: [inner(viewerScript(other))], modules: { PolarisViewer: { id: '42', data: { username: 'quelquun' } } } });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(S.ig.me.value).toMatchObject({ pk: me.pk, username: '' });
    expect(S.ig.me.value?.profile_pic_url).toBeUndefined();
  });

  it('ignores the navigation bar of a page loaded for another account', async () => {
    const old = { pk: '42', username: 'ancien.compte', full_name: 'X' };
    const navigation = { username: old.username, picture };
    // The page says who it belongs to, or only the cookie seen first does.
    const told = await openPage({ pageViewer: true }, { scripts: [inner(viewerScript(old))], navigation });
    told.controller.initInstagram();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(told.S.ig.me.value).toMatchObject({ pk: me.pk, username: 'moi.demo' });

    const silent = await openPage({ pageViewer: true }, { cookie: 'csrftoken=x; ds_user_id=42', navigation });
    silent.controller.initInstagram();
    await vi.advanceTimersByTimeAsync(0);
    expect(silent.S.ig.me.value).toMatchObject({ pk: '42', username: 'ancien.compte' });
    silent.page.cookie = `csrftoken=x; ds_user_id=${me.pk}`;
    await vi.advanceTimersByTimeAsync(20_000);
    expect(silent.S.ig.me.value).toMatchObject({ pk: me.pk, username: 'moi.demo' });
  });

  it('uses the navigation bar of the right account', async () => {
    const { requests, controller, S } = await openPage({}, { navigation: { username: 'moi.demo', picture } });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(0);
    expect(S.ig.me.value).toMatchObject({ username: 'moi.demo', profile_pic_url: picture });
    expect(requests).toEqual([]);
  });

  it('still asks for the name when the home page is too slow', async () => {
    const { requests, controller, S } = await openPage({ homePage: 'silent' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(requests).toEqual(['/', '/api/v1/accounts/edit/web_form_data/']);
    expect(S.ig.me.value?.username).toBe('moi.demo');
  });

  it('falls back on a fresh page, asked once', async () => {
    const { requests, controller, S } = await openPage({ pageViewer: true });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(S.ig.me.value).toMatchObject({ username: 'moi.demo', profile_pic_url: picture });
    expect(requests).toEqual(['/']);
  });

  it('only shows pictures hosted by Instagram', async () => {
    const { safeImage } = await import('../src/ui/format');
    expect(safeImage(picture)).toBe(picture);
    expect(safeImage('https://instagram.fdad3-6.fna.fbcdn.net/v/a.jpg')).not.toBeNull();
    for (const bad of ['https://evilfbcdn.net/a', 'https://evil.example?x=.fbcdn.net/a', 'http://scontent.cdninstagram.com/a', 'javascript:alert(1)', '', null]) {
      expect(safeImage(bad)).toBeNull();
    }
  });
});

describe('what the page gives to the messenger requests', () => {
  it('takes the live token, then a fresh one only when Instagram refused it', async () => {
    vi.useRealTimers();
    const { requests } = await openPage({}, { modules: { DTSG: { getToken: () => 'live' }, DTSGInitialData: { token: 'old' }, LSD: { token: 'lsd' } } });
    const { getGraphTokens } = await import('../src/platform/session');
    expect(await getGraphTokens(null)).toMatchObject({ dtsg: 'live', lsd: 'lsd' });
    expect(requests).toEqual([]);
    const page = '/your_activity/interactions/comments/';
    const fresh = 'NAfake-dtsg-token:17:1765400000';
    expect(await getGraphTokens('live')).toMatchObject({ dtsg: fresh, lsd: 'fakeLsd123' });
    expect(requests).toEqual([page]);
    // A refused token is never sent first again, and the fresh one is renewed once it expires too.
    expect(await getGraphTokens(null)).toMatchObject({ dtsg: fresh });
    expect(requests).toEqual([page]);
    await getGraphTokens(fresh);
    expect(requests).toEqual([page, page]);
  });

  it('reads the id and the flags of an operation as the page has them', async () => {
    await openPage({}, { modules: {
      'ListQuery$Parameters': { params: { id: '123', providedVariables: { __relay_a: { get: () => 20 }, __relay_b: { get: () => false } } } },
      UnsendMutation_instagramRelayOperation: '456',
      'Broken.graphql': { params: { id: null } },
    } });
    const { pageDocument } = await import('../src/platform/session');
    expect(pageDocument('ListQuery')).toEqual({ docId: '123', flags: { __relay_a: 20, __relay_b: false } });
    expect(pageDocument('UnsendMutation')).toEqual({ docId: '456', flags: null });
    expect(pageDocument('Broken')).toBeNull();
    expect(pageDocument('Nothing')).toBeNull();
  });
});
