/** Everything that touches Instagram's own page (outside direct messages) lives here. */

export interface IgLocation {
  /** Open conversation id (/direct/t/<id>/), if any. */
  threadId: string | null;
  path: string;
}

export function readLocation(): IgLocation {
  const m = /^\/direct\/t\/([^/?#]+)/.exec(location.pathname);
  return { threadId: m ? m[1] : null, path: location.pathname };
}

/** Instagram is a SPA: poll the path instead of patching history. Cheap and robust. */
export function watchLocation(cb: (loc: IgLocation) => void): () => void {
  let last = '';
  const tick = () => {
    if (location.pathname !== last) {
      last = location.pathname;
      cb(readLocation());
    }
  };
  tick();
  const timer = setInterval(tick, 700);
  return () => clearInterval(timer);
}

const threadHeader = () => document.querySelector<HTMLElement>('[data-pagelet="IGDThreadHeader"], [role="main"] header');

/** Title of the open conversation, read from the thread header. */
export function readThreadTitle(): string | null {
  const text = threadHeader()?.querySelector<HTMLElement>('h1, h2, span[dir="auto"]')?.innerText?.trim();
  return text ? text.split('\n')[0].slice(0, 80) : null;
}

/** Username of the person in a one-to-one conversation: the header links to their profile. */
export function readThreadUsername(): string | null {
  for (const a of threadHeader()?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? []) {
    const m = /^\/([A-Za-z0-9._]{1,30})\/?$/.exec(a.getAttribute('href') ?? '');
    if (m && !['direct', 'explore', 'reels', 'accounts', 'stories'].includes(m[1])) return m[1].toLowerCase();
  }
  return null;
}

function luminance(color: string): number | null {
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(color);
  if (!m || (m[4] !== undefined && Number(m[4]) === 0)) return null;
  return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255;
}

export function instagramPrefersLight(): boolean {
  const root = document.documentElement;
  if (root.classList.contains('__fb-dark-mode')) return false;
  if (root.classList.contains('__fb-light-mode')) return true;
  const lum = document.body ? luminance(getComputedStyle(document.body).backgroundColor) : null;
  if (lum !== null) return lum > 0.5;
  return !matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Follows Instagram's theme (html class, or the page background) so our window matches it. */
export function watchInstagramTheme(cb: (light: boolean) => void): () => void {
  let last: boolean | null = null;
  const check = () => {
    const light = instagramPrefersLight();
    if (light !== last) {
      last = light;
      cb(light);
    }
  };
  const obs = new MutationObserver(check);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
  const timer = setInterval(check, 3000);
  check();
  return () => {
    obs.disconnect();
    clearInterval(timer);
  };
}

// ---- global styles (outside our shadow root) ---------------------------------------

let globalStyle: HTMLStyleElement | null = null;

export function injectGlobalStyle(css: string) {
  if (!globalStyle) {
    globalStyle = document.createElement('style');
    globalStyle.id = 'uninstagram-global';
    (document.head ?? document.documentElement).appendChild(globalStyle);
  }
  globalStyle.textContent = css;
}

// ---- event shielding -----------------------------------------------------------------

/**
 * Instagram listens globally for keys (shortcuts), pasting and file drops.
 * Events coming from our UI must never reach those handlers. Registered at
 * document-start, so these capture listeners run before any of Instagram's.
 */
export function shieldEventsFrom(isOurs: (e: Event) => boolean) {
  const swallow = (e: Event) => {
    if (!isOurs(e)) return;
    e.stopImmediatePropagation();
  };
  const blockDrop = (e: Event) => {
    if (!isOurs(e)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  for (const type of ['paste', 'copy', 'cut']) window.addEventListener(type, swallow, true);
  for (const type of ['dragenter', 'dragover', 'drop']) window.addEventListener(type, blockDrop, true);
}

/** Bubble-phase guard on our host: our own handlers have already run by then. */
export function stopBubblingFrom(host: HTMLElement) {
  for (const type of ['keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'contextmenu', 'wheel']) {
    host.addEventListener(type, e => e.stopPropagation());
  }
}

/** Highlight of the message being unsent (lives in Instagram's DOM). */
export const DM_CSS = `
[data-uig-busy] { outline: 2px solid #ed4956 !important; outline-offset: 2px; border-radius: 18px; transition: outline-color .2s; }
[data-uig-done] { opacity: .35 !important; }
`;
