/** Loads the real controller on a minimal fake page (no DOM library needed). */

import { vi } from 'vitest';
import { createFakeInstagram, type FakeOptions } from '../dev/fakeInstagram';

interface Page {
  cookie?: string;
  /** Inline JSON blocks of the open page (may grow later). */
  scripts?: string[];
  /** The web app's modules. */
  modules?: Record<string, unknown>;
  /** Username and picture shown in the navigation bar. */
  navigation?: { username: string; picture: string };
}

export const inner = (html: string) => html.replace(/^<script[^>]*>|<\/script>$/g, '');

/** Loads the real controller on a minimal fake page, with the fake Instagram behind window.fetch. */
export async function openPage(opts: Partial<FakeOptions> = {}, { cookie, scripts = [], modules, navigation }: Page = {}) {
  const fake = createFakeInstagram({ latency: 0, rateLimitEvery: 0, flakyEvery: 0, ...opts });
  const page = { cookie: cookie ?? `csrftoken=x; ds_user_id=${fake.state.me.pk}` };
  const requests: string[] = [];
  const fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push(new URL(String(input), 'https://www.instagram.com').pathname);
    return fake.fetch(input, init);
  };
  const require = modules && ((name: string) => {
    if (name === '__debug') return { modulesMap: modules };
    if (!(name in modules)) throw new Error(`Requiring unknown module "${name}"`);
    return modules[name];
  });
  const bar = { querySelector: (sel: string) => (sel.startsWith('a[') ? {} : null), parentElement: null };
  const links = navigation ? [{
    getAttribute: () => `/${navigation.username}/`,
    querySelectorAll: () => [{ alt: `Photo de profil de ${navigation.username}`, src: navigation.picture }],
    closest: () => null,
    parentElement: bar,
  }] : [];
  vi.stubGlobal('window', Object.assign(Object.create(globalThis), { fetch, innerWidth: 1200, innerHeight: 800, require }));
  vi.stubGlobal('document', Object.assign(page, {
    documentElement: { lang: 'fr' },
    querySelector: () => null,
    querySelectorAll: (sel: string) => (sel.startsWith('script') ? scripts.map(textContent => ({ textContent })) : sel === 'a[href]' ? links : []),
  }));
  vi.stubGlobal('navigator', { language: 'fr' });
  vi.stubGlobal('location', { pathname: '/', origin: 'https://www.instagram.com', href: 'https://www.instagram.com/' });
  vi.resetModules();
  const controller = await import('../src/ui/controller');
  const S = await import('../src/ui/state');
  return { fake, page, requests, controller, S };
}
