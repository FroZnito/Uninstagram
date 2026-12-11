/**
 * Unsending your own messages in the open conversation, through the page itself.
 * Instagram's web messenger is end-to-end encrypted (Lightspeed): there is no
 * REST route left for it, so this does what a person would do: hover a message,
 * open "More", click "Unsend", confirm. Slow on purpose.
 *
 * All selectors live in this file so a DOM change is a one-file fix.
 */

import { IgApiError } from '../core/api';
import type { Driver, Outcome } from '../core/engine';
import type { Item, MediaKind } from '../core/types';
import { sleep, throwIfAborted } from '../core/util';
import { readLocation, readThreadTitle, readThreadUsername } from './igDom';

const ATTR = 'data-uig-id';
const BUSY = 'data-uig-busy';
const DONE = 'data-uig-done';

const UNSEND_WORDS = [
  'unsend', 'annuler l’envoi', "annuler l'envoi", 'retirer', 'annulla invio', 'retirar', 'deshacer', 'deshacer envío',
  'zurücknehmen', 'nachricht zurückrufen', 'cancelar envio', 'ongedaan maken',
];
const MORE_LABELS = [
  '[aria-label^="See more options for message"]',
  '[aria-label^="Voir plus d’options"]',
  '[aria-label^="Plus d’options"]',
  '[aria-label*="more options" i]',
  '[aria-label*="plus d’options" i]',
  '[aria-label*="plus d\'options" i]',
  '[aria-label*="opzioni" i]',
  '[aria-label*="opciones" i]',
  '[aria-label*="Optionen" i]',
  '[aria-label*="options" i]',
  '[aria-label="More"]',
  '[aria-label="Plus"]',
];

/** Placeholder rows left by an unsent message. */
const UNSENT_RE = /you unsent a message|vous avez retiré un message|vous avez annulé l’envoi|hai annullato l'invio|anulaste el envío|du hast eine nachricht zurückgenommen/i;

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

// ---- finding things -------------------------------------------------------------------

const scrolls = (el: HTMLElement) => {
  const oy = getComputedStyle(el).overflowY;
  return oy === 'auto' || oy === 'scroll';
};
const overflows = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 4;

/**
 * The scrolling message list of the open conversation. Prefers an element that actually
 * overflows, but a short conversation (after unsending) still has its scroll container:
 * keep finding it, or older messages would never load.
 */
export function findScroller(): HTMLElement | null {
  const pagelet = document.querySelector<HTMLElement>('[data-pagelet="IGDMessagesList"]')
    ?? document.querySelector<HTMLElement>('[role="main"] [role="grid"]')?.parentElement
    ?? null;
  if (!pagelet) return null;
  let firstScrolling: HTMLElement | null = null;
  const queue: [HTMLElement, number][] = [[pagelet, 0]];
  while (queue.length) {
    const [el, depth] = queue.shift()!;
    if (scrolls(el)) {
      if (overflows(el)) return el;
      firstScrolling ??= el;
    }
    if (depth < 12) for (const c of el.children) queue.push([c as HTMLElement, depth + 1]);
  }
  return firstScrolling ?? pagelet;
}

/** The element whose children are the message rows (the descendant with the most children). */
function findRowsParent(scroller: HTMLElement): HTMLElement {
  let best = scroller;
  let bestCount = scroller.children.length;
  const queue: [HTMLElement, number][] = [[scroller, 0]];
  while (queue.length) {
    const [el, depth] = queue.shift()!;
    if (el.children.length > bestCount) {
      best = el;
      bestCount = el.children.length;
    }
    if (depth < 6) for (const c of el.children) queue.push([c as HTMLElement, depth + 1]);
  }
  return best;
}

/** Own messages are aligned to the right: a descendant laid out with justify-content: flex-end. */
function isOwnRow(row: HTMLElement): boolean {
  if (!row.querySelector('[role="none"], [role="presentation"]')) return false;
  const queue: [Element, number][] = [[row, 0]];
  while (queue.length) {
    const [el, depth] = queue.shift()!;
    if (getComputedStyle(el).justifyContent === 'flex-end') return true;
    if (depth < 8) for (const c of el.children) queue.push([c, depth + 1]);
  }
  return false;
}

function rowKind(row: HTMLElement): MediaKind {
  if (row.querySelector('audio, [aria-label*="audio" i], [aria-label*="vocal" i]')) return 'voice';
  if (row.querySelector('video')) return 'video';
  if (row.querySelector('a[href*="/reel/"], a[href*="/p/"]')) return 'reel';
  if (row.querySelector('img:not([alt=""]):not([draggable="false"])')) return 'photo';
  if (row.querySelector('a[href^="http"]')) return 'link';
  return 'text';
}

let seq = 0;

/** Your messages currently rendered in the conversation, oldest first. */
export function visibleOwnMessages(): HTMLElement[] {
  const scroller = findScroller();
  if (!scroller) return [];
  const parent = findRowsParent(scroller);
  return [...parent.children].filter((r): r is HTMLElement =>
    r instanceof HTMLElement && !r.hasAttribute(DONE) && !UNSENT_RE.test(r.innerText ?? '') && isOwnRow(r));
}

/** `owner` is the other person (username when the header links to it): keep / only filters apply to it. */
function toItem(row: HTMLElement, threadId: string, owner: string): Item {
  let key = row.getAttribute(ATTR);
  if (!key) {
    key = `dm-${threadId}-${++seq}`;
    row.setAttribute(ATTR, key);
  }
  const text = (row.innerText ?? '').replace(/\s+\n/g, '\n').trim().slice(0, 1000);
  return {
    key,
    category: 'dms',
    text,
    owner,
    timestamp: null,
    url: `https://www.instagram.com/direct/t/${threadId}/`,
    thumb: null,
    kind: rowKind(row),
  };
}

// ---- acting ------------------------------------------------------------------------------

/** React only shows the toolbar of a message while it is hovered. */
function hover(row: HTMLElement) {
  const r = row.getBoundingClientRect();
  const init = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
  const queue: [Element, number][] = [[row, 0]];
  while (queue.length) {
    const [el, depth] = queue.shift()!;
    for (const type of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'pointermove', 'mousemove']) {
      const Ctor = type.startsWith('pointer') && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent;
      el.dispatchEvent(new Ctor(type, init));
    }
    if (depth < 8) for (const c of el.children) queue.push([c, depth + 1]);
  }
}

function unhover(row: HTMLElement) {
  for (const type of ['pointerout', 'pointerleave', 'mouseout', 'mouseleave']) row.dispatchEvent(new MouseEvent(type, { bubbles: true }));
}

function findMoreButton(row: HTMLElement): HTMLElement | null {
  for (const sel of MORE_LABELS) {
    const el = row.querySelector<HTMLElement>(sel);
    if (el) return el.closest<HTMLElement>('[role="button"], button') ?? el;
  }
  return row.querySelector<HTMLElement>('[role="button"][aria-haspopup="menu"]');
}

function findUnsendItem(): HTMLElement | null {
  const roots = document.querySelectorAll<HTMLElement>('[role="menu"], [role="dialog"], [role="listbox"]');
  for (const root of roots) {
    for (const el of root.querySelectorAll<HTMLElement>('[role="menuitem"], [role="button"], button, div[tabindex], span')) {
      if (UNSEND_WORDS.includes(norm(el.innerText || el.textContent))) {
        return el.closest<HTMLElement>('[role="menuitem"], [role="button"], button') ?? el;
      }
    }
  }
  return null;
}

function findConfirmButton(): HTMLElement | null {
  const dialogs = [...document.querySelectorAll<HTMLElement>('[role="dialog"]')];
  for (const d of dialogs.reverse()) {
    const buttons = [...d.querySelectorAll<HTMLElement>('button, [role="button"]')];
    const match = buttons.find(b => UNSEND_WORDS.includes(norm(b.innerText || b.textContent)));
    if (match) return match;
  }
  return null;
}

function click(el: HTMLElement) {
  el.scrollIntoView?.({ block: 'nearest' });
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
  el.click();
}

async function waitFor<T>(find: () => T | null, timeout: number, signal: AbortSignal, step = 120): Promise<T | null> {
  const end = Date.now() + timeout;
  for (;;) {
    throwIfAborted(signal);
    const found = find();
    if (found) return found;
    if (Date.now() > end) return null;
    await sleep(step, signal);
  }
}

const jitter = (min: number, max: number) => min + Math.random() * (max - min);

function closeMenus() {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
}

async function unsend(row: HTMLElement, signal: AbortSignal): Promise<Outcome> {
  if (!row.isConnected) return 'gone';
  row.setAttribute(BUSY, '');
  try {
    row.scrollIntoView?.({ block: 'center' });
    await sleep(jitter(150, 300), signal);
    hover(row);
    const more = await waitFor(() => findMoreButton(row), 2500, signal);
    if (!more) return 'failed';
    click(more);
    const item = await waitFor(findUnsendItem, 2500, signal);
    if (!item) {
      closeMenus();
      // No "Unsend" in the menu: an old message, or one Instagram doesn't let you take back.
      return 'forbidden';
    }
    click(item);
    const confirm = await waitFor(findConfirmButton, 2500, signal);
    if (confirm) click(confirm);
    // Done once the dialog is gone and the row has disappeared or changed.
    const settled = await waitFor(() => (!findConfirmButton() ? true : null), 6000, signal);
    if (!settled) {
      closeMenus();
      return 'failed';
    }
    row.setAttribute(DONE, '');
    return 'done';
  } finally {
    row.removeAttribute(BUSY);
    unhover(row);
  }
}

/** Scrolls to the oldest loaded messages so Instagram loads more. Resolves false when nothing new came. */
async function loadOlder(signal: AbortSignal): Promise<boolean> {
  const scroller = findScroller();
  if (!scroller) return false;
  const before = scroller.scrollHeight;
  const reversed = getComputedStyle(scroller).flexDirection === 'column-reverse';
  scroller.scrollTop = reversed ? -scroller.scrollHeight : 0;
  scroller.dispatchEvent(new Event('scroll', { bubbles: true }));
  await sleep(400, signal);
  await waitFor(() => (scroller.querySelector('[role="progressbar"]') ? null : true), 8000, signal, 200);
  await sleep(jitter(500, 900), signal);
  return scroller.scrollHeight > before + 10;
}

// ---- driver -------------------------------------------------------------------------------

export function createDmDriver(): Driver {
  let stale = 0;
  return {
    batchSize: 1,
    pace: 0.6,
    serverDates: false,
    async list(job, cursor, signal) {
      const threadId = job.target.threadId;
      if (!threadId || readLocation().threadId !== threadId) {
        throw new IgApiError('fail', 0, 'The conversation is no longer open');
      }
      const page = Number(cursor || 0);
      if (page > 0) {
        const more = await loadOlder(signal);
        stale = more ? 0 : stale + 1;
      }
      const rows = visibleOwnMessages().reverse(); // newest first
      const fresh = rows.filter(r => !r.hasAttribute(ATTR));
      const owner = readThreadUsername() ?? readThreadTitle() ?? '';
      const items = rows.map(r => toItem(r, threadId, owner));
      // Stop after a few scrolls that bring nothing new.
      const done = page > 0 && !fresh.length && stale >= 2;
      return { items, cursor: done ? null : String(page + 1) };
    },
    async act(job, items, signal) {
      if (readLocation().threadId !== job.target.threadId) throw new IgApiError('fail', 0, 'The conversation is no longer open');
      const out: Outcome[] = [];
      for (const it of items) {
        const row = document.querySelector<HTMLElement>(`[${ATTR}="${CSS.escape(it.key)}"]`);
        out.push(row ? await unsend(row, signal) : 'gone');
        await sleep(jitter(1000, 2000), signal);
      }
      return out;
    },
  };
}
