/** One browser with several Instagram tabs: shared cookies, storage, web locks and account. */

import { vi } from 'vitest';
import { createFakeInstagram, type FakeOptions } from '../dev/fakeInstagram';

type Listener = (e: { key: string; newValue: string }) => void;
interface Sent { method: string; path: string }

/** `known`: the page itself says whose account it is, so nothing is asked to Instagram before the first cleanup. */
export function browser({ known, ...opts }: Partial<FakeOptions> & { known?: boolean } = {}) {
  const fake = createFakeInstagram({ latency: 0, rateLimitEvery: 0, flakyEvery: 0, ...opts });
  const data = new Map<string, string>();
  const shared = { cookie: `csrftoken=x; ds_user_id=${fake.state.me.pk}`, quota: Infinity };
  const tabs: Listener[][] = [];
  const held = new Set<string>();
  const locks = {
    request: async (name: string, _options: unknown, work: (lock: object | null) => unknown) => {
      if (held.has(name)) return work(null);
      held.add(name);
      try {
        return await work({ name });
      } finally {
        held.delete(name);
      }
    },
    query: async () => ({ held: [...held].map(name => ({ name })) }),
  };

  async function open() {
    const listeners: Listener[] = [];
    tabs.push(listeners);
    const sent: Sent[] = [];
    const localStorage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (data.get(key) === value) return;
        const used = [...data].reduce((n, [k, v]) => (k === key ? n : n + k.length + v.length), 0);
        if (used + value.length > shared.quota) throw new Error('QuotaExceededError');
        data.set(key, value);
        for (const other of tabs) if (other !== listeners) for (const l of other) setTimeout(() => l({ key, newValue: value }), 0);
      },
      removeItem: (key: string) => void data.delete(key),
    };
    const fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      sent.push({ method: init?.method ?? 'GET', path: new URL(String(input), 'https://www.instagram.com').pathname });
      return fake.fetch(input, init);
    };
    const header = { innerText: '' };
    vi.stubGlobal('window', Object.assign(Object.create(globalThis), {
      fetch, innerWidth: 1200, innerHeight: 800, localStorage,
      addEventListener: (type: string, l: Listener) => type === 'storage' && listeners.push(l),
    }));
    const bar = { querySelector: (sel: string) => (sel.startsWith('a[') ? {} : null), parentElement: null };
    const profile = {
      getAttribute: () => `/${fake.state.me.username}/`, closest: () => null, parentElement: bar,
      querySelectorAll: () => [{ alt: `Photo de profil de ${fake.state.me.username}`, src: 'https://scontent.cdninstagram.com/me.jpg' }],
    };
    vi.stubGlobal('document', {
      get cookie() {
        return shared.cookie;
      },
      documentElement: { lang: 'fr' },
      // The header of the conversation, which links to nobody.
      querySelector: (sel: string) => (/IGDThreadHeader/.test(sel) ? { querySelector: () => header, querySelectorAll: () => [] } : null),
      querySelectorAll: (sel: string) => (known && sel === 'a[href]' ? [profile] : []),
    });
    const location = { pathname: '/', origin: 'https://www.instagram.com', href: 'https://www.instagram.com/' };
    vi.stubGlobal('location', location);
    vi.stubGlobal('navigator', { language: 'fr', locks });
    vi.resetModules();
    const storage = await import('../src/platform/storage');
    storage.initStorage();
    const controller = await import('../src/ui/controller');
    const S = await import('../src/ui/state');
    const auto = await import('../src/ui/auto');
    const { t } = await import('../src/i18n');
    S.initState();
    S.updateSettings({ confirm: false, speed: 'custom', listDelay: 20, actionDelay: 200, cooldownEvery: 0, maxPasses: 1 });
    controller.initInstagram();
    await vi.advanceTimersByTimeAsync(0);
    const toasts = () => S.toasts.value.map(x => x.text);
    return { controller, S, auto, storage, t, sent, location, header, toasts };
  }
  return { fake, shared, data, held, open };
}

export type Tab = Awaited<ReturnType<ReturnType<typeof browser>['open']>>;

/** Lets time go by until the run is over (true), or until `until`. */
export async function finish(run: Promise<unknown>, until?: () => boolean) {
  let over = false;
  void run.finally(() => (over = true));
  for (let i = 0; i < 200_000 && !over && !until?.(); i++) await vi.advanceTimersByTimeAsync(5);
  return over;
}
