import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeInstagram, type FakeOptions } from '../dev/fakeInstagram';

/** Loads the real controller on a minimal fake page, with the fake Instagram behind window.fetch. */
async function openPage(opts: Partial<FakeOptions> = {}, cookie?: string) {
  const fake = createFakeInstagram({ latency: 0, rateLimitEvery: 0, flakyEvery: 0, ...opts });
  const page = { cookie: cookie ?? `csrftoken=x; ds_user_id=${fake.state.me.pk}` };
  const requests: string[] = [];
  const fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push(new URL(String(input), 'https://www.instagram.com').pathname);
    return fake.fetch(input, init);
  };
  vi.stubGlobal('window', Object.assign(Object.create(globalThis), { fetch, innerWidth: 1200, innerHeight: 800 }));
  vi.stubGlobal('document', Object.assign(page, { documentElement: { lang: 'fr' }, querySelector: () => null }));
  vi.stubGlobal('location', { pathname: '/', origin: 'https://www.instagram.com', href: 'https://www.instagram.com/' });
  vi.resetModules();
  const controller = await import('../src/ui/controller');
  const S = await import('../src/ui/state');
  return { fake, page, requests, controller, S };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('account detection', () => {
  it('finds the account when Instagram keeps answering 429 to the profile routes', async () => {
    const { fake, controller, S } = await openPage({ profileRoutes: 'throttled' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(3000);
    expect(S.ig.state.value).toBe('ok');
    expect(S.ig.me.value).toMatchObject({ pk: fake.state.me.pk, username: 'moi.demo' });
  });

  it('is ready with the id of the cookies even when no route gives the name', async () => {
    const { fake, requests, controller, S } = await openPage({ profileRoutes: 'throttled', accountForm: 'throttled' });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(3000);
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
    await vi.advanceTimersByTimeAsync(3000);
    expect(S.ig.state.value).toBe('missing');
    const asked = requests.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(S.ig.state.value).toBe('missing');
    expect(requests.length).toBe(asked);
  });

  it('notices a login and a logout in the same tab', async () => {
    const { fake, page, controller, S } = await openPage({}, 'csrftoken=x');
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(1000);
    expect(S.ig.state.value).toBe('missing');
    page.cookie = `csrftoken=x; ds_user_id=${fake.state.me.pk}`;
    await vi.advanceTimersByTimeAsync(5000);
    expect(S.ig.me.value?.username).toBe('moi.demo');
    page.cookie = 'csrftoken=x';
    await vi.advanceTimersByTimeAsync(5000);
    expect(S.ig.state.value).toBe('missing');
    expect(S.ig.me.value).toBeNull();
  });
});
