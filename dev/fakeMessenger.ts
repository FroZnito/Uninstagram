/**
 * The messages of an open conversation, drawn like Instagram's web page draws them.
 * Reproduces what a script sees of it: React's data on each element, rows that stay while
 * their content comes and goes with the scrolling, pages loaded by two invisible triggers,
 * a menu that is a "dialog" whose entries come one by one, a confirmation loaded on demand, and
 * messages removed at once but put back when refused.
 * Used by the playground and by the tests.
 */

import { ME_FBID, type FakeMessage, type FakeThread } from './fakeDirect';

export interface MessengerOptions {
  me: { pk: string; username: string };
  /** Asks the server to unsend. False = refused: the message comes back. */
  unsend: (id: string) => boolean | Promise<boolean>;
  /** Messages loaded at a time. */
  page?: number;
  /** Time to load a page, to fill a menu, to answer an unsend. */
  loadMs?: number;
  menuMs?: number;
  unsendMs?: number;
  /** Opens on an old message (search, pinned message): its index, oldest first. */
  openAt?: number;
  /** Words of the interface. */
  words?: Partial<typeof FRENCH>;
  /** What React knows: all of it, nothing at all, or not which message a menu and a dialog are about. */
  react?: 'full' | 'none' | 'vague';
  /** Opens the confirmation of another message (someone clicked elsewhere at the wrong moment). */
  swap?: (m: FakeMessage) => FakeMessage;
  /** A page that never loads, from the nth one. */
  stuckAfter?: number;
  /** Time to load the confirmation. */
  dialogMs?: number;
  /** Time between the server's answer and the update that really removes the message: meanwhile, it is back on the page. */
  deltaMs?: number;
  /** The menu of older versions, with roles of its own. */
  oldMenu?: boolean;
  /** A menu of two entries only: as many buttons as a confirmation. */
  shortMenu?: boolean;
  /** Time the page takes to redraw without the message (a covered window). */
  leaveMs?: number;
}

const FRENCH = { options: 'Voir plus d’options pour le message de', forward: 'Transférer', copy: 'Copier', report: 'Signaler', unsend: 'Retirer', cancel: 'Annuler' };

interface Fiber {
  type: unknown;
  memoizedProps: Record<string, unknown>;
  return: Fiber | null;
}

interface Row {
  el: HTMLElement;
  fiber: Fiber;
  box: HTMLElement;
  emptying: number;
}

export interface FakeMessenger {
  /** Draws again after the messages of the thread changed (new message, removed elsewhere…). */
  refresh: () => void;
  /** Every message whose removal was confirmed on the page, in order. */
  confirmed: string[];
  /** Presses a quote whose message is not loaded: the list becomes what is around it (place, oldest first). */
  jumpTo: (index: number) => void;
  /** Opens the confirmation of something else. Escape closes it unless `stubborn`. */
  openDeleteChat: (stubborn?: boolean) => void;
  /** Did someone confirm it? */
  chatDeleted: boolean;
  scroller: HTMLElement;
  close: () => void;
}

const plain = (tag: string, attrs: Record<string, string> = {}, ...children: (Node | string)[]) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...children);
  return el;
};
const svg = (tag: string, attrs: Record<string, string>) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

export function mountMessenger(main: HTMLElement, thread: FakeThread, opts: MessengerOptions): FakeMessenger {
  const { me, page = 20, loadMs = 500, menuMs = 200, unsendMs = 400, dialogMs = 100, react = 'full' } = opts;
  const words = { ...FRENCH, ...opts.words };
  const suffix = Math.random().toString(36).slice(2, 12);

  // ---- React, as seen from outside -------------------------------------------------------

  const component = (name: string, props: Record<string, unknown>, parent: Fiber | null): Fiber =>
    ({ type: { [name]: () => null }[name], memoizedProps: props, return: parent });

  /** Creates an element, with what React writes on it. */
  function host(tag: string, parent: Fiber | null, attrs: Record<string, string> = {}, props: Record<string, unknown> = {}): { el: HTMLElement; fiber: Fiber } {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    const fiber: Fiber = { type: tag, memoizedProps: { ...attrs, ...props }, return: parent };
    if (react !== 'none') Object.assign(el, { [`__reactFiber$${suffix}`]: fiber, [`__reactProps$${suffix}`]: fiber.memoizedProps });
    return { el, fiber };
  }
  const setProps = (el: HTMLElement, props: Record<string, unknown>) => {
    const own = (el as any)[`__reactProps$${suffix}`];
    if (own) Object.assign(own, props);
  };

  // ---- messages ----------------------------------------------------------------------------

  /** Removed on the page, waiting for the server's answer. */
  const pending = new Set<string>();
  /** The web page draws nothing at all for these. */
  const drawn = (m: FakeMessage) => !m.expires && m.text !== '' && !pending.has(m.id);
  const all = () => [...thread.messages].sort((a, z) => a.time - z.time);
  const isMine = (m: FakeMessage) => m.senderId === me.pk;

  /** Bounds of what is loaded, in time. */
  let from = 0;
  let to = Infinity;
  {
    const list = all();
    const end = opts.openAt === undefined ? list.length : Math.min(list.length, opts.openAt + Math.ceil(page / 2));
    from = list[Math.max(0, end - page)]?.time ?? 0;
    if (end < list.length) to = list[end - 1].time;
  }
  const more = { above: () => all().some(m => m.time < from), below: () => to !== Infinity && all().some(m => m.time > to) };

  const refOf = (m: FakeMessage) => ({ __id: `SlideMessage:${m.id}`, id: m.id, __fragments: {} });
  const dataOf = (m: FakeMessage) => ({
    ...refOf(m), message_id: m.id, sender_fbid: m.senderFbid, timestamp_ms: String(m.time), is_reported: false, tombstone_reason: m.tombstone ?? null,
    content: { __typename: m.typename }, client__send_status: null,
  });
  const threadRef = { __id: `thread:${thread.fbid}`, thread_fbid: thread.fbid, viewer: { interop_messaging_user_fbid: ME_FBID } };
  const nameOf = (m: FakeMessage) => (isMine(m) ? me.username : thread.users.find(u => u.id === m.senderId)?.username ?? thread.users[0].username);

  // ---- skeleton ------------------------------------------------------------------------------

  main.textContent = '';
  const header = plain('div', { 'data-pagelet': 'IGDThreadHeader', class: 'dm-header' },
    plain('a', thread.isGroup ? {} : { href: `/${thread.users[0].username}/` }, plain('h2', {}, plain('span', { dir: 'auto' }, thread.title ?? thread.users[0].username))),
    plain('span', { dir: 'auto' }, 'En ligne'));
  const pagelet = host('div', null, { 'data-pagelet': 'IGDMessagesList', class: 'dm-list' });
  // Drawn upside down, like the real one: the position 0 is the bottom, the rest is negative.
  const scroller = host('div', pagelet.fiber, { class: 'dm-scroll', style: 'display:flex;flex-direction:column-reverse;overflow-y:auto' });
  const box = host('div', scroller.fiber, { class: 'dm-rows' });
  const composer = host('div', null, { class: 'composer', contenteditable: 'true', role: 'textbox' }).el;
  composer.textContent = 'Votre message…';
  scroller.el.append(box.el);
  pagelet.el.append(scroller.el);
  main.append(header, pagelet.el, composer);

  // ---- content of a message ----------------------------------------------------------------

  function content(m: FakeMessage, aware: Fiber): HTMLElement {
    const mine = isMine(m);
    const data = dataOf(m);
    if (m.typename === 'SlideMessageAdminText') {
      const notice = host('div', component('IGDMessageListAdminMessageOffMsys', { slideMessageAdminText: {} }, aware), { role: 'article', class: 'notice' });
      notice.el.textContent = m.text ?? 'Appel vidéo terminé';
      return notice.el;
    }
    const rowComponent = component('IGDUserMessageRowOffMsys', { slideMessageRef: data, viewerThreadRef: threadRef }, aware);
    const body = component('IGDUserMessageRowBodyOffMsys', { outgoing: mine, slideMessageRef: data, threadRef }, rowComponent);
    const line = host('div', body, { class: `dm-line${mine ? ' mine' : ''}` });

    const date = host('div', line.fiber, { class: 'dm-date' });
    date.el.textContent = new Date(m.time).toLocaleString('fr');
    const article = host('div', line.fiber, { role: 'article', 'aria-roledescription': 'message' });
    const match = component('IGDUserMessageContentMatchContainer', { outgoing: mine, slideMessageRef: data, contentRef: data.content, threadRef }, article.fiber);
    const bubble = host('div', match, { role: 'none', class: `bubble${mine ? ' mine' : ''}` });
    article.el.append(bubble.el);
    if (m.typename === 'SlideMessageText') {
      const text = component('IGDMessageListTextMessageOffMsys', { outgoing: mine, slideMessageRef: data, slideMessageText: {}, threadRef }, bubble.fiber);
      const whole = component('IGDMessageText', { text: m.text }, text);
      const span = host('span', whole, { dir: 'auto' });
      // Links, mentions… are drawn apart, with their own piece of the text.
      for (const [i, word] of (m.text ?? '').split(/(?<=\s)/).entries()) {
        if (i === 0 && word.startsWith('@')) {
          const mention = host('b', component('IGDMention', { text: word }, span.fiber));
          mention.el.textContent = word;
          span.el.append(mention.el);
        } else span.el.append(word);
      }
      bubble.el.append(span.el);
    } else {
      const fleeting = m.typename.includes('Raven');
      const inside = component(fleeting ? 'IGDRavenMessageOffMsys' : 'IGDMessageListXMAMessageOffMsys', fleeting ? { slideMessageRavenContent: {} } : { outgoing: mine, slideMessageRef: data }, bubble.fiber);
      const span = host('span', inside);
      span.el.textContent = m.contentType === 'IMAGES' ? '[photo]' : '[reel] nasa';
      bubble.el.append(span.el);
    }

    const actions = host('div', line.fiber, { role: 'group', 'aria-label': 'Message actions', 'data-igd-message-actions-hidden': 'true' });
    const trigger = component('IGDSEntryPointPopoverTrigger', {
      popoverType: 'menu', entryPointParams: { message_id: m.id, sender_id: m.senderId, thread_fbid: thread.fbid },
    }, component('IGDUserMessageRowMoreMenuButtonOffMsys', { messageRef: data, outgoing: mine, threadRef }, actions.fiber));
    const button = host('div', trigger, { role: 'button', tabindex: '0', class: 'dm-more' });
    const icon = svg('svg', { width: '16', height: '16', 'aria-label': `${words.options} ${nameOf(m)}` });
    icon.append(svg('circle', { cx: '8', cy: '8', r: '2', fill: 'currentColor' }));
    button.el.append(icon);
    button.el.addEventListener('click', () => openMenu(m, button.el, trigger));
    actions.el.append(button.el);
    line.el.append(date.el, article.el, actions.el);
    return line.el;
  }

  // ---- rows -----------------------------------------------------------------------------------

  const rows = new Map<string, Row>();

  function makeRow(m: FakeMessage): Row {
    const logger = component('IGDMessageListRowLoggerContext', { messageId: m.id }, box.fiber);
    const row = component('IGDMessageListRowOffMsys', { currentMessageRef: refOf(m), nextMessageRef: null, previousMessageRef: null, viewerThreadRef: threadRef }, logger);
    const notice = m.typename === 'SlideMessageAdminText';
    const shown = { props: notice ? { slideMessageAdminText: {} } : { slideMessageRef: dataOf(m) } };
    const el = host('div', row, { class: 'dm-row' }, { children: { props: { root: scroller.el, children: shown } } });
    const aware = host('div', component('IGDVisibilityAware', { root: scroller.el, children: shown }, el.fiber));
    el.el.append(aware.el);
    const made: Row = { el: el.el, fiber: aware.fiber, box: aware.el, emptying: 0 };
    // Everything is drawn at first, then emptied when out of sight.
    made.box.append(content(m, made.fiber));
    return made;
  }

  const eye = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const found = [...rows].find(([, r]) => r.box === entry.target);
      if (!found) continue;
      const [id, row] = found;
      clearTimeout(row.emptying);
      const inner = row.box.firstElementChild as HTMLElement | null;
      if (entry.isIntersecting) {
        const m = thread.messages.find(x => x.id === id);
        if (inner) inner.style.display = '';
        else if (m) row.box.append(content(m, row.fiber));
        row.box.style.height = '';
      } else if (inner) {
        // Hidden at once, removed a little later; the row keeps its height.
        row.box.style.height = `${row.box.getBoundingClientRect().height}px`;
        inner.style.display = 'none';
        row.emptying = window.setTimeout(() => (row.box.textContent = ''), 1000);
      }
    }
  }, { root: scroller.el });

  function draw() {
    const wanted = all().filter(m => m.time >= from && m.time <= to && drawn(m));
    const ids = new Set(wanted.map(m => m.id));
    for (const [id, row] of rows) {
      if (ids.has(id)) continue;
      eye.unobserve(row.box);
      clearTimeout(row.emptying);
      row.el.remove();
      rows.delete(id);
    }
    let next: ChildNode | null = triggers.below.el.parentNode ? triggers.below.el : null;
    for (const m of wanted.reverse()) {
      let row = rows.get(m.id);
      if (!row) {
        row = makeRow(m);
        rows.set(m.id, row);
        eye.observe(row.box);
      }
      if (row.el.nextSibling !== next || !row.el.parentNode) box.el.insertBefore(row.el, next);
      next = row.el;
    }
  }

  // ---- loading older and newer messages ----------------------------------------------------------

  let loads = 0;
  const triggers = { above: makeTrigger('above'), below: makeTrigger('below') };

  function makeTrigger(way: 'above' | 'below') {
    const el = host('div', box.fiber, { class: 'dm-trigger' }).el;
    return { el, way, loading: false };
  }

  const reach = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) load(entry.target === triggers.above.el ? 'above' : 'below');
  }, { root: scroller.el, rootMargin: '200px' });

  function load(way: 'above' | 'below') {
    const trigger = triggers[way];
    if (trigger.loading || !more[way]()) return;
    trigger.loading = true;
    drawTriggers();
    if (++loads >= (opts.stuckAfter ?? Infinity)) return;
    setTimeout(() => {
      const list = all();
      if (way === 'above') {
        const older = list.filter(m => m.time < from);
        from = older[Math.max(0, older.length - page)]?.time ?? from;
      } else {
        const newer = list.filter(m => m.time > to);
        to = newer.length > page ? newer[page - 1].time : Infinity;
      }
      trigger.loading = false;
      draw();
      drawTriggers();
    }, loadMs);
  }

  function drawTriggers() {
    for (const way of ['above', 'below'] as const) {
      const { el, loading } = triggers[way];
      const wanted = more[way]() || loading;
      if (wanted && !el.parentNode) {
        if (way === 'above') box.el.prepend(el);
        else box.el.append(el);
        reach.observe(el);
      } else if (!wanted && el.parentNode) {
        reach.unobserve(el);
        el.remove();
      }
      el.className = `dm-trigger${loading ? ' progress' : ''}`;
    }
    const props = (way: 'above' | 'below') => ({ props: { hasMore: more[way](), isLoading: triggers[way].loading, onLoadMore: () => load(way), root: scroller.el, rootMargin: 200 } });
    setProps(box.el, { children: [props('above'), [...rows.keys()].map(id => ({ key: id, props: {} })), props('below')] });
  }

  // ---- menu and confirmation -------------------------------------------------------------------------

  const confirmed: string[] = [];
  const popups: HTMLElement[] = [];
  const closePopups = () => popups.splice(0).forEach(el => el.remove());

  function openMenu(m: FakeMessage, button: HTMLElement, trigger: Fiber) {
    closePopups();
    const popover = () => {
      const menu = host('div', react === 'vague' ? null : component('IGDSPopover', {}, trigger), { role: opts.oldMenu ? 'menu' : 'dialog', class: 'dm-menu' });
      document.body.append(menu.el);
      popups.push(menu.el);
      const r = button.getBoundingClientRect();
      Object.assign(menu.el.style, { left: `${Math.max(8, r.left - 140)}px`, top: `${r.bottom + 4}px` });
      return menu;
    };
    const waiting = popover();
    waiting.el.append(plain('div', { role: 'progressbar' }, '…'));
    // The menu comes from the network, then each entry in turn.
    setTimeout(() => {
      if (!waiting.el.isConnected) return;
      closePopups();
      const menu = popover();
      const add = (label: string, destructive: boolean, onClick: () => void, ms: number) => {
        const draw = (text: string, ready: boolean) => {
          const item = component('IGDMessageContextMenuItem', { label: text, labelProps: ready && destructive ? { color: 'errorOrDestructive' } : {}, onClick }, menu.fiber);
          const entry = host('div', item, { role: opts.oldMenu ? 'menuitem' : 'button', tabindex: '0', class: 'dm-entry' });
          const span = host('span', entry.fiber);
          span.el.textContent = text;
          entry.el.append(span.el);
          if (ready) entry.el.addEventListener('click', onClick);
          else entry.el.style.pointerEvents = 'none';
          return entry.el;
        };
        const place = draw('Chargement…', false);
        menu.el.append(place);
        setTimeout(() => {
          if (!place.parentNode) return;
          menu.el.insertBefore(draw(label, true), place);
          place.remove();
        }, ms);
      };
      add(words.forward, false, closePopups, 0);
      if (!opts.shortMenu) add(words.copy, false, closePopups, 0);
      if (isMine(m)) add(words.unsend, true, () => void setTimeout(() => openDialog(opts.swap?.(m) ?? m), dialogMs), menuMs / 2);
      else add(words.report, true, closePopups, menuMs / 2);
    }, menuMs / 2);
  }

  /** The menu stays open underneath. */
  function openDialog(m: FakeMessage) {
    const onClose = closePopups;
    const dialog = component('IGDMessageUnsendDialogOffMsys', react === 'vague' ? { onClose } : { messageRef: dataOf(m), threadRef, onClose }, null);
    const wrap = host('div', dialog, { class: 'dm-dialog-wrap' });
    const card = host('div', wrap.fiber, { role: 'dialog', class: 'dm-dialog' });
    card.el.append(plain('h3', {}, 'Retirer le message ?'), plain('p', {}, 'Il disparaîtra pour tout le monde.'));
    const add = (label: string, props: Record<string, unknown>, onClick: () => void) => {
      const button = host('button', component('IGDSDialogItem', { ...props, onClick }, card.fiber), { type: 'button', ...(props.color ? { 'data-confirm': '' } : {}) });
      button.el.textContent = label;
      button.el.addEventListener('click', onClick);
      card.el.append(button.el);
    };
    add(words.unsend, { color: 'errorOrDestructive' }, () => {
      closePopups();
      void confirm(m);
    });
    add(words.cancel, {}, onClose);
    wrap.el.append(card.el);
    document.body.append(wrap.el);
    popups.push(wrap.el);
  }

  /** The page does not wait: the message leaves at once, and comes back if the server says no. */
  async function confirm(m: FakeMessage) {
    confirmed.push(m.id);
    if (opts.leaveMs) await new Promise(r => setTimeout(r, opts.leaveMs));
    pending.add(m.id);
    refresh();
    await new Promise(r => setTimeout(r, unsendMs));
    const accepted = await opts.unsend(m.id);
    const remove = () => (thread.messages = thread.messages.filter(x => x.id !== m.id));
    if (accepted && opts.deltaMs === undefined) remove();
    pending.delete(m.id);
    refresh();
    if (!accepted || opts.deltaMs === undefined) return;
    await new Promise(r => setTimeout(r, opts.deltaMs));
    remove();
    refresh();
  }

  function jumpTo(index: number) {
    const list = all();
    from = list[Math.max(0, index - page)].time;
    const end = Math.min(list.length, index + page);
    to = end < list.length ? list[end - 1].time : Infinity;
    refresh();
  }

  function openDeleteChat(stubborn = false) {
    const wrap = host('div', component('IGDThreadDeleteDialog', {}, null), { class: 'dm-dialog-wrap' });
    const card = host('div', wrap.fiber, { role: 'dialog', class: 'dm-dialog' });
    card.el.append(plain('h3', {}, 'Supprimer la discussion ?'));
    const add = (label: string, color: string | undefined, onClick: () => void) => {
      const button = host('button', component('IGDSDialogItem', color ? { color } : {}, card.fiber), { type: 'button' });
      button.el.textContent = label;
      button.el.addEventListener('click', () => {
        wrap.el.remove();
        onClick();
      });
      card.el.append(button.el);
    };
    add('Supprimer', 'errorOrDestructive', () => (messenger.chatDeleted = true));
    add(words.cancel, undefined, () => {});
    wrap.el.append(card.el);
    document.body.append(wrap.el);
    if (!stubborn) popups.push(wrap.el);
  }

  /** Closes what is on top. */
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') popups.pop()?.remove();
  };
  const onClick = (e: Event) => {
    if (!(e.target as Element).closest('.dm-menu, .dm-more, .dm-dialog, #uninstagram')) closePopups();
  };
  document.addEventListener('keydown', onKey);
  document.addEventListener('click', onClick);

  function refresh() {
    draw();
    drawTriggers();
  }
  refresh();

  const messenger: FakeMessenger = {
    refresh,
    confirmed,
    jumpTo,
    openDeleteChat,
    chatDeleted: false,
    scroller: scroller.el,
    close() {
      eye.disconnect();
      reach.disconnect();
      closePopups();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      main.textContent = '';
    },
  };
  return messenger;
}
