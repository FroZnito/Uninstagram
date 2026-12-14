/**
 * Fallback for direct messages: does what a person would do in the open conversation
 * (options of a message, "Unsend", confirm). Only used when the messenger's own
 * operations (core/dms.ts) don't answer.
 *
 * Messages are never recognised by their text or their position. The page is a React app,
 * and React keeps on each element the data it was drawn from: every row gives the id of its
 * message, its author and its date. Where these can't be read, nothing is touched.
 *
 * All that depends on the page lives in this file, so a change over there is a one-file fix.
 */

import { IgApiError } from '../core/api';
import { DM_PACING, kindOf as kindOfContent, PAGE_KEY, sentBefore, type DmCounts, type PageHooks } from '../core/dms';
import { startLimit, type Driver, type Outcome } from '../core/engine';
import type { Item, MediaKind } from '../core/types';
import { isAbortError, sleep, throwIfAborted } from '../core/util';
import { readLocation, readThreadTitle, readThreadUsername } from './igDom';

const BUSY = 'data-uig-busy';
const ARTICLE = '[role="article"][aria-roledescription]';

/** Lower case, plain apostrophes and spaces: Instagram writes « Annuler l’envoi » in several ways. */
export const fold = (s: string | null | undefined) =>
  (s ?? '').normalize('NFC').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

const UNSEND_WORDS = [
  'unsend', "annuler l'envoi", "annuler l'envoi du message", 'retirer', 'annulla invio', 'retirar', 'deshacer', 'deshacer envío', 'anular envío',
  'zurücknehmen', 'nachricht zurückrufen', 'cancelar envio', 'ongedaan maken',
];
const CANCEL_WORDS = ['cancel', 'annuler', 'annulla', 'cancelar', 'abbrechen', 'annuleren'];
/** "See more options for message from alex". */
const OPTIONS_RE = /options? (for|pour|per|para|für|voor)\b.*?\bmess[a-z]*|options? (du|de|del) (message|mensaje)|opzioni .*?messaggio|opciones .*?mensaje|opções .*?mensagem|optionen .*?nachricht/;

// ---- what React knows ------------------------------------------------------------------------

type Props = Record<string, any>;
interface Fiber {
  type: unknown;
  memoizedProps: Props | null;
  return: Fiber | null;
}

/** The keys end with a random suffix, the same for the whole page. */
const keys: { Fiber?: string; Props?: string } = {};

function react(el: Element, kind: 'Fiber' | 'Props'): any {
  const host = el as any;
  const known = keys[kind];
  if (known && host[known]) return host[known];
  const key = Object.keys(host).find(k => k.startsWith(`__react${kind}$`));
  if (!key) return null;
  keys[kind] = key;
  return host[key];
}

/** Props of the components around an element, innermost first, up to the row of its message. */
function* owners(el: Element): Generator<Props> {
  let from: Element | null = el;
  while (from && !react(from, 'Fiber')) from = from.parentElement;
  let fiber: Fiber | null = from && react(from, 'Fiber');
  for (let n = 0; fiber && n < 500; fiber = fiber.return, n++) {
    const props = fiber.memoizedProps;
    if (!props || typeof props !== 'object') continue;
    yield props;
    if (props.currentMessageRef) return;
  }
}

/** Ids of a message as the page writes them ("SlideMessage:mid.…" and "mid.…" are the same). */
const bare = (v: unknown) => (typeof v === 'string' && v ? v.replace(/^SlideMessage:/, '') : null);
const idsOf = (ref: any) => [ref?.id, ref?.message_id, ref?.__id].map(bare).filter((x): x is string => !!x);

/** Null = the reference says nothing. */
function same(ids: Set<string>, ref: any): boolean | null {
  const own = idsOf(ref);
  return own.length ? own.some(x => ids.has(x)) : null;
}

/** Is this button, menu or dialog about that message? Null = it does not say. */
function about(el: Element, ids: Set<string>): boolean | null {
  let sure: boolean | null = null;
  for (const p of owners(el)) {
    for (const ref of [p.messageRef, p.slideMessageRef, p.currentMessageRef, p.entryPointParams]) {
      const answer = ref ? same(ids, ref) : null;
      if (answer === false) return false;
      if (answer) sure = true;
    }
  }
  return sure;
}

// ---- rows ---------------------------------------------------------------------------------------

/** One message of the list. Its element stays in place even when its content is emptied, out of view. */
interface Row {
  el: HTMLElement;
  id: string;
  ids: Set<string>;
  /** "Alex named the group", calls…: drawn like a message, but nobody can unsend it. */
  notice: boolean;
}

interface Scan {
  /** Oldest first. */
  rows: Row[];
  /** Are there older / newer messages to load? Null = the page does not say. */
  above: boolean | null;
  below: boolean | null;
  /** A page is on its way. */
  loading: boolean;
}

const listRoot = () => document.querySelector<HTMLElement>('[data-pagelet="IGDMessagesList"]') ?? document.querySelector<HTMLElement>('[role="main"]');

function rowAt(el: HTMLElement): Row | null {
  let fiber: Fiber | null = react(el, 'Fiber')?.return ?? null;
  // Up to the next element: what lies between belongs to this one.
  for (let n = 0; fiber && typeof fiber.type !== 'string' && n < 12; fiber = fiber.return, n++) {
    const ref = fiber.memoizedProps?.currentMessageRef;
    if (!ref) continue;
    const ids = idsOf(ref);
    if (!ids.length) return null;
    return { el, id: ids[0], ids: new Set(ids), notice: !!react(el, 'Props')?.children?.props?.children?.props?.slideMessageAdminText };
  }
  return null;
}

/** The list is drawn between two "load more" triggers, which say whether there is more. */
function triggers(el: HTMLElement): { hasMore: boolean; isLoading?: boolean }[] {
  const children = react(el, 'Props')?.children;
  return Array.isArray(children) ? children.flat().map(c => c?.props).filter(p => typeof p?.hasMore === 'boolean') : [];
}

function scan(): Scan {
  const out: Scan = { rows: [], above: null, below: null, loading: false };
  const visit = (el: HTMLElement, depth: number) => {
    const row = rowAt(el);
    if (row) return void out.rows.push(row);
    if (out.above === null) {
      const [above, below] = triggers(el);
      if (above) out.above = above.hasMore || above.isLoading === true;
      if (below) out.below = below.hasMore || below.isLoading === true;
      out.loading = above?.isLoading === true || below?.isLoading === true;
    }
    if (depth < 60) for (const child of el.children) visit(child as HTMLElement, depth + 1);
  };
  const root = listRoot();
  if (root) visit(root, 0);
  return out;
}

const visible = (el: HTMLElement) => el.isConnected && el.getClientRects().length > 0;

interface Message {
  /** Null = not certain. */
  own: boolean | null;
  /** View-once photo or video. */
  fleeting: boolean;
  kind: MediaKind;
  text: string;
  time: number | null;
}

function kindOf(type: string, article: HTMLElement): MediaKind {
  const kind = kindOfContent({ content: { __typename: type } });
  if (kind !== 'other') return kind;
  if (article.querySelector('a[href*="/reel/"]')) return 'reel';
  if (article.querySelector('a[href]')) return 'link';
  if (article.querySelector('video')) return 'video';
  return 'other';
}

/** Reads a message from its row. Null = its content is not drawn (yet). */
function read(row: Row): Message | null {
  const article = [...row.el.querySelectorAll<HTMLElement>(ARTICLE)].find(visible);
  if (!article) return null;
  let leaf: Element = article;
  while (leaf.firstElementChild) leaf = leaf.firstElementChild;
  let own: boolean | null = null;
  let doubt = false;
  let time: number | null = null;
  let type = '';
  let said: string | null = null;
  let inside = true;
  for (const p of owners(leaf)) {
    if (p.slideMessageText) inside = false;
    // The whole text is the outermost one: inside, it is cut into links, mentions, emojis…
    if (inside && typeof p.text === 'string') said = p.text;
    if (typeof p.outgoing === 'boolean') {
      if (own !== null && own !== p.outgoing) doubt = true;
      own = p.outgoing;
    }
    const ref = p.slideMessageRef ?? p.messageRef;
    if (!ref) continue;
    if (same(row.ids, ref) === false) doubt = true;
    time ??= Number(ref.timestamp_ms) || null;
    type ||= String(ref.content?.__typename ?? '');
    // Not sent yet, or removed by Instagram.
    if (ref.tombstone_reason || /ERROR|OPTIMISTIC/.test(String(ref.client__send_status ?? ''))) doubt = true;
    const viewer = p.threadRef?.viewer?.interop_messaging_user_fbid;
    if (viewer && ref.sender_fbid && typeof p.outgoing === 'boolean' && (String(viewer) === String(ref.sender_fbid)) !== p.outgoing) doubt = true;
  }
  const kind = kindOf(type, article);
  const text = (kind === 'text' ? said : null) ?? article.innerText ?? '';
  return { own: doubt ? null : own, fleeting: /Raven/.test(type), kind, text: text.replace(/\s+\n/g, '\n').trim().slice(0, 1000), time };
}

/** The scrolling box around a row. */
function scrollerOf(row: Row): HTMLElement | null {
  for (let el = row.el.parentElement; el; el = el.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
  }
  return null;
}

// ---- buttons and menus ------------------------------------------------------------------------------

async function waitFor<T>(find: () => T | null, timeout: number, signal: AbortSignal, step = 60): Promise<T | null> {
  const end = Date.now() + timeout;
  for (;;) {
    throwIfAborted(signal);
    const found = find();
    if (found) return found;
    if (Date.now() > end) return null;
    await sleep(step, signal);
  }
}

/** Lets the page draw itself. It reacts to what is on screen, and a covered window is only drawn about once a second. */
async function painted(signal: AbortSignal) {
  await Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), sleep(3000, signal)]);
}

function optionsButton(row: Row): HTMLElement | null {
  for (const el of row.el.querySelectorAll<HTMLElement>('[aria-label]')) {
    if (OPTIONS_RE.test(fold(el.getAttribute('aria-label')))) return el.closest<HTMLElement>('[role="button"], button') ?? el;
  }
  // Another language: the button is also the one that opens the menu of this message.
  for (const el of row.el.querySelectorAll<HTMLElement>('[role="button"], button')) {
    for (const p of owners(el)) if (p.popoverType === 'menu' && p.entryPointParams?.message_id) return el;
  }
  return null;
}

/** The options button is usually there, only transparent; some versions add it while hovering. */
async function reachOptions(row: Row, signal: AbortSignal): Promise<HTMLElement | null> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const button = optionsButton(row);
    if (button) return button;
    const message = row.el.querySelector<HTMLElement>(ARTICLE);
    if (!message) return null;
    const r = message.getBoundingClientRect();
    const init = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerType: 'mouse' };
    for (let el: HTMLElement | null = message; el && row.el.contains(el); el = el.parentElement) {
      for (const type of ['pointerover', 'pointerenter', 'pointermove']) el.dispatchEvent(new PointerEvent(type, { ...init, bubbles: type !== 'pointerenter' }));
      for (const type of ['mouseover', 'mouseenter', 'mousemove']) el.dispatchEvent(new MouseEvent(type, { ...init, bubbles: type !== 'mouseenter' }));
    }
    await sleep(120, signal);
  }
  return optionsButton(row);
}

/** The options of a message open in a "dialog" without any role of menu; older versions used a real menu. */
const overlays = () => [...document.querySelectorAll<HTMLElement>('[role="menu"], [role="dialog"], [role="alertdialog"]')].filter(visible);

/** Instagram draws what removes something in red. */
const isRed = (el: HTMLElement) => {
  for (const p of owners(el)) if (p.labelProps?.color === 'errorOrDestructive' || p.color === 'errorOrDestructive') return true;
  return false;
};

/** What can be pressed in a menu. Each entry is loaded apart: until then, a grey line that doesn't react holds its place. */
function entriesOf(menu: HTMLElement) {
  const all = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"], [role="button"], button')].filter(visible);
  const entries = all.filter(el => getComputedStyle(el).pointerEvents !== 'none');
  return { entries, complete: entries.length > 0 && entries.length === all.length };
}

function menuEntry(menu: HTMLElement): HTMLElement | null {
  const { entries } = entriesOf(menu);
  const named = entries.find(el => UNSEND_WORDS.includes(fold(el.innerText)));
  if (named) return named;
  // Another language. The confirmation that follows is checked in any case.
  const red = entries.filter(isRed);
  return red.length === 1 ? red[0] : null;
}

/** The button of a confirmation: "Unsend" next to "Cancel", or the red one of two. */
function confirmIn(dialog: HTMLElement): HTMLElement | null {
  const buttons = [...dialog.querySelectorAll<HTMLElement>('button, [role="button"]')].filter(visible);
  const has = (words: string[]) => buttons.find(b => words.includes(fold(b.innerText)));
  const confirm = has(UNSEND_WORDS);
  if (confirm && has(CANCEL_WORDS)) return confirm;
  const red = buttons.filter(isRed);
  return buttons.length === 2 && red.length === 1 ? red[0] : null;
}

/** Menus, confirmations, and whatever is about a message: what this file opens, or what could be mistaken for it. */
function closable(el: HTMLElement) {
  if (el.getAttribute('role') === 'menu' || confirmIn(el)) return true;
  for (const p of owners(el)) if (idsOf(p.messageRef).length || p.entryPointParams?.message_id) return true;
  return false;
}

async function closeOverlays(signal: AbortSignal) {
  for (let i = 0; i < 3 && overlays().some(closable); i++) {
    for (const type of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(type, { key: 'Escape', code: 'Escape', bubbles: true }));
    await sleep(150, signal);
  }
}

/** `check` throws when the conversation is no longer the one being cleaned. */
async function unsend(row: Row, check: () => void, signal: AbortSignal): Promise<Outcome> {
  await closeOverlays(signal);
  row.el.setAttribute(BUSY, '');
  // Past the last click, the answer must be read whatever happens: a run stopped there would lose count of it.
  const unstoppable = new AbortController().signal;
  try {
    const before = new Set(overlays());
    const more = await reachOptions(row, signal);
    if (!more) return 'failed';
    // The button is inside the row: the id it carries is another name of this message.
    for (const p of owners(more)) {
      const id = bare(p.entryPointParams?.message_id);
      if (id) row.ids.add(id);
    }
    check();
    more.click();
    // The menu first shows a spinner, then its entries, once loaded from the network.
    // It must say it is about this message: any other window may have opened meanwhile.
    const opened = () => overlays().filter(m => !before.has(m) && about(m, row.ids) === true);
    if (!(await waitFor(() => opened()[0] ?? null, 2500, signal))) {
      if (overlays().some(m => !before.has(m) && about(m, row.ids) === null)) throw new IgApiError('drift', 0, 'The menu does not say which message it is about');
      return 'failed';
    }
    let filledAt = 0;
    const entry = await waitFor<HTMLElement | 'none'>(() => {
      for (const menu of opened()) {
        const found = menuEntry(menu);
        if (found) return found;
        if (!entriesOf(menu).complete) filledAt = 0;
        else filledAt ||= Date.now();
      }
      return filledAt && Date.now() - filledAt > 800 ? 'none' : null;
    }, 8000, signal);
    if (!entry) return 'failed';
    if (entry === 'none') return 'forbidden';
    if (about(entry, row.ids) === false) return 'failed';
    check();
    const old = new Set(overlays());
    entry.click();
    // Last look before the point of no return: the confirmation, loaded on demand, must name this very message.
    // Another one ("Delete chat"…) may be on screen: it is left alone.
    let mute = false;
    const confirm = await waitFor(() => {
      for (const dialog of overlays()) {
        const button = old.has(dialog) ? null : confirmIn(dialog);
        const sure = button && about(button, row.ids);
        if (sure) return button;
        if (button && sure === null) mute = true;
      }
      return null;
    }, 6000, signal);
    if (!confirm) {
      if (mute) throw new IgApiError('drift', 0, 'The confirmation does not say which message it removes');
      return 'failed';
    }
    check();
    confirm.click();

    const look = () => {
      try {
        check();
      } catch {
        return 'away';
      }
      return scan().rows.some(r => r.id === row.id) ? null : 'left';
    };
    // Instagram removes the message at once. Between the server's answer and its own update, the page
    // may show it again for a moment: only a message that stays was refused.
    const first = await waitFor(look, 6000, unstoppable);
    if (!first) return 'failed';
    if (first === 'away') return 'uncertain';
    await sleep(1200, unstoppable);
    return (await waitFor(look, 5000, unstoppable)) ? 'done' : 'failed';
  } finally {
    if (row.el.isConnected) row.el.removeAttribute(BUSY);
    await closeOverlays(unstoppable).catch(() => {});
  }
}

// ---- driver -------------------------------------------------------------------------------------------

/** Refusals among the last actions that end the job: fewer when nothing ever worked. */
const WINDOW = 8;
/** A message the server refuses to remove is back on the page within this time. */
const LATE_REFUSAL = 5000;
/** One that was really removed may be seen again for a moment, never that long. */
const PASSING = 4000;

export function createPageDmDriver(ctx: PageHooks): Driver {
  let counts: DmCounts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
  /** Rows already read, whatever they were. */
  let seen = new Set<string>();
  /** Looks in a row that gave nothing, because the list changed under our eyes. */
  let missed = 0;
  let oldest: number | null = null;
  let readable = false;
  let incomplete = false;
  let settled = false;
  /** The page says there are newer messages, and never gives them: not worth asking before each message. */
  let bottomless = false;
  /** Messages unsent: a refused one comes back by itself, sometimes seconds later. */
  const unsent = new Map<string, Item>();
  /** Those seen in the list again, and since when. */
  const seenAgain = new Map<string, number>();
  let confirmedAt = 0;
  /** What was right above the oldest message unsent: while it is in the list, so is the place of all of them. */
  let above: { time: number; ids: string[] } | null = null;
  /** The last checks, which go on after "Stop". */
  let closing = false;
  let returned: string[] = [];
  let last: { id: string; ok: boolean }[] = [];

  /** The address changes as soon as the user opens something else: checked before each look and each click. */
  const stillOpen = (threadId: string | undefined) => {
    if (!threadId || readLocation().threadId !== threadId) throw new IgApiError('refused', 0, 'The conversation is no longer open');
    return threadId;
  };

  const gate = async () => {
    try {
      await ctx.gate?.();
    } catch (err) {
      if (!closing || !isAbortError(err)) throw err;
    }
  };

  /** Between two steps. In a hidden tab the page stops drawing and loading: wait rather than read a frozen list. */
  async function ready(threadId: string, signal: AbortSignal) {
    await gate();
    for (let told = false; document.hidden; told = true) {
      if (!told) ctx.log('warn', 'log.dmHidden');
      await sleep(1000, signal);
      await gate();
    }
    stillOpen(threadId);
  }

  /** Reads a message, scrolling to it if needed. 'left' = it is no longer in the list. */
  async function draw(threadId: string, row: Row, block: ScrollLogicalPosition, signal: AbortSignal): Promise<Message | 'left' | null> {
    const look = () => (row.el.isConnected ? read(row) : 'left');
    for (let attempt = 0; attempt < 2; attempt++) {
      await ready(threadId, signal);
      const shown = look();
      if (shown) return shown;
      // Twice: the list may move under it (a message loaded or removed above), and it is then out of sight again.
      row.el.scrollIntoView({ block });
      const found = await waitFor(look, 2500, signal);
      if (found) return found;
      if (document.hidden) attempt--;
    }
    return null;
  }

  /** Loads a page of older or newer messages by scrolling to the end of the list. */
  async function load(threadId: string, way: 'above' | 'below', signal: AbortSignal): Promise<'more' | 'end' | 'stuck'> {
    const edge = (rows: Row[]) => rows[way === 'above' ? 0 : rows.length - 1];
    for (let attempt = 0; attempt < 4; attempt++) {
      await ready(threadId, signal);
      const before = scan();
      const row = edge(before.rows);
      if (!row) return before[way] === false ? 'end' : 'stuck';
      const known = new Set(before.rows.map(r => r.id));
      const scroller = scrollerOf(row);
      const sign = way === 'above' ? -1 : 1;
      if (attempt || way === 'below') {
        // Step back first: the page only reacts when its trigger comes into view, and down there it already is.
        scroller?.scrollBy({ top: -sign * Math.max(400, scroller.clientHeight) });
        await painted(signal);
        await sleep(200, signal);
      }
      row.el.scrollIntoView({ block: way === 'above' ? 'start' : 'end' });
      scroller?.scrollBy({ top: sign * 1e7 });
      await painted(signal);
      let quietSince = 0;
      let idleSince = Date.now();
      const answer = await waitFor<'more' | 'end' | 'again'>(() => {
        const now = scan();
        const reached = edge(now.rows);
        if (reached && !known.has(reached.id)) return 'more';
        if (now[way] !== false) quietSince = 0;
        else if (Date.now() - (quietSince ||= Date.now()) >= 600) return 'end';
        if (now.loading) idleSince = Date.now();
        return Date.now() - idleSince > 2500 ? 'again' : null;
      }, 15_000, signal);
      if (answer && answer !== 'again') return answer;
      if (document.hidden) attempt--;
    }
    return 'stuck';
  }

  /** Waits for the list to be there, whole at the bottom, and to belong to this conversation. */
  async function settle(threadId: string, signal: AbortSignal) {
    if (settled) return;
    if (!(await waitFor(() => scan().rows.length || null, 8000, signal))) {
      if (scan().above !== false) throw new IgApiError('drift', 0, 'No message recognised on the page');
    }
    // The address changes a little before the messages do.
    const mark = () => scan().rows.map(r => r.id).slice(-3).join();
    for (let i = 0, before = mark(); i < 10; i++) {
      await sleep(700, signal);
      stillOpen(threadId);
      const now = mark();
      if (now === before) break;
      before = now;
    }
    // Opened on an old message (search, pinned message): what is under it is not loaded yet.
    while (scan().below === true) {
      const answer = await load(threadId, 'below', signal);
      if (answer === 'stuck') incomplete = bottomless = true;
      if (answer !== 'more') break;
    }
    settled = true;
  }

  /** Back to the last message if the list jumped to an old one: what is refused comes back down there, out of sight. */
  async function backDown(threadId: string, signal: AbortSignal) {
    if (!bottomless && scan().below === true) settled = false;
    await settle(threadId, signal);
  }

  /** The list no longer shows where the reading stopped: it jumped to an old message (a quote was pressed…). */
  const jumped = () => {
    const { rows, below } = scan();
    return seen.size ? !rows.some(r => seen.has(r.id)) : below === true;
  };

  /** Gets what is right above the messages already read. */
  async function older(threadId: string, signal: AbortSignal): Promise<'more' | 'end' | 'stuck'> {
    for (let attempt = 0; ; attempt++) {
      if (jumped()) {
        // Back down to the last message, which loads everything in between.
        settled = false;
        await settle(threadId, signal);
        // Nothing of what was read is left there: all that is shown is still to be read.
        if (jumped() && scan().rows.length) return 'more';
      }
      if (missed > 5) return 'stuck';
      // The very first one was removed just before it was read: the others are still to be read.
      if (!seen.size && scan().rows.length) return 'more';
      // Reading scrolls, and that alone may have loaded the next page already.
      const ahead = scan().rows.findIndex(r => seen.has(r.id)) > 0;
      const answer = ahead ? 'more' : await load(threadId, 'above', signal);
      // It may also jump while loading: what is above is then not what comes next.
      if (attempt >= 3 || !jumped()) return answer;
    }
  }

  async function readRows(threadId: string, signal: AbortSignal): Promise<Item[]> {
    const { rows } = scan();
    // Only above what was already read: what arrives at the bottom meanwhile was not there when you started.
    const limit = rows.findIndex(r => seen.has(r.id));
    const owner = readThreadUsername() ?? readThreadTitle() ?? '';
    const items: Item[] = [];
    const since = ctx.since?.() ?? null;
    for (const row of (limit < 0 ? rows : rows.slice(0, limit)).reverse()) {
      // Before the period: nothing above is of interest, however much is loaded.
      if (since !== null && oldest !== null && oldest <= since) break;
      if (row.notice) {
        seen.add(row.id);
        continue;
      }
      const m = await draw(threadId, row, 'end', signal);
      // Removed meanwhile, or the whole list was replaced: the next look starts from what is there now.
      if (m === 'left') {
        missed++;
        break;
      }
      missed = 0;
      seen.add(row.id);
      counts.read++;
      if (m) readable = true;
      if (m?.time) oldest = oldest === null ? m.time : Math.min(oldest, m.time);
      if (!m || m.own === null) {
        counts.unclear++;
        if (!readable && counts.read >= 3) throw new IgApiError('drift', 0, 'The messages can’t be read on the page');
      } else if (m.own && m.fleeting) counts.hidden++;
      else if (m.own) {
        counts.mine++;
        items.push({
          key: PAGE_KEY + row.id, category: 'dms', threadId, owner, text: m.text, timestamp: m.time,
          url: `https://www.instagram.com/direct/t/${threadId}/`, thumb: null, kind: m.kind,
        });
      }
    }
    return items;
  }

  /** Messages unsent that are in the list again, and stay there: they were refused after all. */
  function cameBack(now = false): Item[] {
    if (!unsent.size) return [];
    const back = scan().rows.filter(r => unsent.has(r.id));
    for (const id of [...seenAgain.keys()]) if (!back.some(r => r.id === id)) seenAgain.delete(id);
    return back.flatMap(row => {
      const it = unsent.get(row.id)!;
      const since = seenAgain.get(row.id) ?? Date.now();
      seenAgain.set(row.id, since);
      if (!now && Date.now() - since < PASSING) return [];
      unsent.delete(row.id);
      seenAgain.delete(row.id);
      const entry = last.find(x => x.id === row.id);
      if (entry) entry.ok = false;
      return [it];
    });
  }

  function lookBack(now = false) {
    for (const it of cameBack(now)) {
      returned.push(it.key);
      ctx.log('warn', 'log.dmCameBack');
    }
  }

  const outOfSight = () => {
    const list = scan();
    return list.above === true && !!above?.ids.length && !list.rows.some(r => above!.ids.includes(r.id));
  };

  /** Gives the last refusals time to show, and the last removals time to be final. */
  async function settleLast(threadId: string, signal: AbortSignal) {
    await backDown(threadId, signal);
    await sleep(Math.max(0, confirmedAt + LATE_REFUSAL - Date.now()), signal);
    // It may jump again during the wait, and during that last look.
    for (let i = 0; i < 4; i++) {
      await backDown(threadId, signal);
      // It may also have jumped to a more recent place: load what is above, or give up on it.
      for (let pages = 0; outOfSight(); pages++) {
        if (pages >= 40 || (await load(threadId, 'above', signal)) !== 'more') above = null;
      }
      await waitFor(() => !scan().rows.some(r => unsent.has(r.id)) || null, PASSING, signal);
      if ((bottomless || scan().below !== true) && !outOfSight()) break;
    }
  }

  function checkRefusals() {
    const refused = last.filter(x => !x.ok).length;
    if (refused < (last.some(x => x.ok) ? 5 : 3)) return;
    ctx.log('error', 'log.dmStopped', { n: refused });
    throw new IgApiError('refused', 0, `${refused} refusals among the last ${last.length} messages`);
  }

  async function unsendItem(threadId: string, it: Item, signal: AbortSignal): Promise<Outcome> {
    const id = it.key.slice(PAGE_KEY.length);
    if (it.threadId !== threadId || !it.key.startsWith(PAGE_KEY)) return 'failed';
    const find = () => scan().rows.find(r => r.id === id) ?? null;
    let row = find();
    let again = false;
    while (!row) {
      const answer = await load(threadId, 'above', signal);
      row = find();
      if (row || answer === 'more') continue;
      if (answer === 'stuck') {
        // True for all the messages that are left, not only for this one.
        ctx.log('error', 'log.dmNotFound');
        throw new IgApiError('refused', 0, 'The page no longer loads older messages');
      }
      // Everything is loaded and it is not there: removed since.
      if (scan().below === false) return 'gone';
      // A page that no longer gives its newer messages won't give them for the next one either.
      if (again || bottomless) return 'failed';
      // The list jumped to an old message (a quote was pressed…): what is under it must be loaded again.
      again = true;
      settled = false;
      await settle(threadId, signal);
      row = find();
    }
    // Last check on the message itself, right before clicking.
    const m = await draw(threadId, row, 'center', signal);
    if (m === 'left' || !m?.own) {
      ctx.log('warn', 'log.dmNotProven');
      return 'failed';
    }
    const { rows } = scan();
    const place = rows.findIndex(r => r.id === id);
    const outcome = await unsend(row, () => void stillOpen(threadId), signal);
    if (outcome === 'done') {
      unsent.set(id, it);
      const time = it.timestamp ?? above?.time ?? Infinity;
      if (!above || time <= above.time) above = { time, ids: rows.slice(Math.max(0, place - 5), place).map(r => r.id) };
      confirmedAt = Date.now();
    }
    last = [...last, { id, ok: outcome === 'done' }].slice(-WINDOW);
    return outcome;
  }

  return {
    batchSize: 1,
    pace: 1,
    // Opening a menu, confirming and checking already take a few seconds, counted in the interval.
    pacing: { ...DM_PACING, interval: delay => Math.max(2000, delay * 0.7), floor: 2000 },
    listPace: 0.2,
    serverDates: false,
    collectFirst: 'clean',
    rescan: true,

    async list(job, cursor, signal) {
      const threadId = stillOpen(job.target.threadId);
      await ready(threadId, signal);
      if ((job.pass ?? 1) > 1) {
        await settleLast(threadId, signal);
        return { items: cameBack(true), cursor: null };
      }
      const report = (complete: boolean) => ctx.onListing?.({ ...counts, complete, source: 'page' });
      const finish = (items: Item[]) => {
        report(!incomplete);
        if (incomplete) ctx.log('warn', 'log.dmIncomplete', { n: counts.read });
        ctx.log('info', 'log.dmRead', { ...counts });
        return { items, cursor: null };
      };
      if (cursor === '') {
        counts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
        seen = new Set();
        oldest = null;
        missed = 0;
        incomplete = readable = settled = bottomless = false;
        await settle(threadId, signal);
      } else {
        const answer = await older(threadId, signal);
        if (answer === 'stuck') incomplete = true;
        if (answer !== 'more') return finish([]);
      }
      const items = sentBefore(await readRows(threadId, signal), startLimit(job, ctx.clockGap?.() ?? 0));
      // Newest first: past the start of the period, there is nothing left to see.
      const since = ctx.since?.() ?? null;
      if (since !== null && oldest !== null && oldest <= since) return finish(items);
      report(false);
      return { items, cursor: String(Number(cursor || 0) + 1) };
    },

    async act(job, items, signal) {
      const threadId = stillOpen(job.target.threadId);
      const out: Outcome[] = [];
      for (const it of items) {
        await ready(threadId, signal);
        await backDown(threadId, signal);
        lookBack();
        checkRefusals();
        out.push(await unsendItem(threadId, it, signal));
      }
      return out;
    },

    async finish(signal) {
      const [first] = unsent.values();
      if (!first) return;
      closing = true;
      try {
        await settleLast(first.threadId!, signal);
      } catch (err) {
        // Out of time, conversation closed, or the page no longer answers: count what can be seen.
        ctx.log('warn', 'log.dmUnchecked');
        if (isAbortError(err)) throw err;
      } finally {
        closing = false;
        lookBack(true);
      }
    },

    returned() {
      lookBack();
      const back = returned;
      returned = [];
      return back;
    },
  };
}
