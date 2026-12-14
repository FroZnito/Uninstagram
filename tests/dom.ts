/**
 * Just enough of a browser page for the conversation of dev/fakeMessenger.ts and the driver that
 * works on it: elements, events, simple selectors, and a layout where each message is as tall as
 * the others. Like in a browser, what is on screen is only looked at when the page is drawn.
 */

import { vi } from 'vitest';

const ROW = 60;
const SCREEN = 600;

type Listener = (e: any) => void;

class FakeNode {
  parentNode: FakeElement | null = null;
  get parentElement() {
    return this.parentNode;
  }
  get nextSibling(): FakeNode | null {
    const list = this.parentNode?.childNodes ?? [];
    return list[list.indexOf(this) + 1] ?? null;
  }
  get isConnected(): boolean {
    for (let n: FakeNode | null = this; n; n = n.parentNode) if (n === page.body) return true;
    return false;
  }
  get textContent() {
    return '';
  }
  remove() {
    const list = this.parentNode?.childNodes;
    if (list) list.splice(list.indexOf(this), 1);
    this.parentNode = null;
  }
}

class FakeText extends FakeNode {
  constructor(readonly data: string) {
    super();
  }
  get textContent() {
    return this.data;
  }
}

/** "div.a[role="x"][href*="/y/"]" → test on one element. */
function simple(selector: string): (el: FakeElement) => boolean {
  const tests: ((el: FakeElement) => boolean)[] = [];
  const rest = selector
    .replace(/\[([\w-]+)(?:(\*?=)"([^"]*)")?\]/g, (_, name: string, op?: string, value = '') => {
      tests.push(el => {
        const v = el.getAttribute(name);
        return v !== null && (!op || (op === '=' ? v === value : v.includes(value)));
      });
      return '';
    })
    .replace(/([.#])([\w-]+)/g, (_, kind: string, name: string) => {
      tests.push(el => (kind === '#' ? el.getAttribute('id') === name : (el.getAttribute('class') ?? '').split(' ').includes(name)));
      return '';
    });
  if (rest && !/^[a-z0-9]+$/.test(rest)) throw new Error(`Selector not supported: ${selector}`);
  if (rest) tests.push(el => el.tagName === rest.toUpperCase());
  return el => tests.every(t => t(el));
}

function matcher(selectors: string): (el: FakeElement) => boolean {
  const any = selectors.split(',').map(s => s.trim().split(/\s+/).map(simple));
  return el => any.some(chain => {
    if (!chain[chain.length - 1](el)) return false;
    let i = chain.length - 2;
    for (let up = el.parentNode; up && i >= 0; up = up.parentNode) if (chain[i](up)) i--;
    return i < 0;
  });
}

class FakeElement extends FakeNode {
  readonly tagName: string;
  childNodes: FakeNode[] = [];
  style: Record<string, string> = {};
  /** Like in a list drawn upside down: 0 at the bottom, negative above. */
  top = 0;
  private attrs = new Map<string, string>();
  private listeners = new Map<string, Listener[]>();

  constructor(tag: string) {
    super();
    this.tagName = tag.toUpperCase();
  }

  getAttribute(name: string) {
    return this.attrs.get(name) ?? null;
  }
  setAttribute(name: string, value: string) {
    this.attrs.set(name, String(value));
    if (name === 'style') for (const [k, v] of value.split(';').map(x => x.split(':'))) this.style[k.trim().replace(/-(.)/g, (_, c) => c.toUpperCase())] = v?.trim();
  }
  removeAttribute(name: string) {
    this.attrs.delete(name);
  }
  get className() {
    return this.getAttribute('class') ?? '';
  }
  set className(v: string) {
    this.setAttribute('class', v);
  }

  get children() {
    return this.childNodes.filter((n): n is FakeElement => n instanceof FakeElement);
  }
  get firstElementChild() {
    return this.children[0] ?? null;
  }
  insertBefore(node: FakeNode, before: FakeNode | null) {
    node.remove();
    const at = before ? this.childNodes.indexOf(before) : this.childNodes.length;
    if (at < 0) throw new Error('Not a child');
    this.childNodes.splice(at, 0, node);
    node.parentNode = this;
  }
  append(...nodes: (FakeNode | string)[]) {
    for (const n of nodes) this.insertBefore(typeof n === 'string' ? new FakeText(n) : n, null);
  }
  prepend(...nodes: (FakeNode | string)[]) {
    for (const n of nodes.reverse()) this.insertBefore(typeof n === 'string' ? new FakeText(n) : n, this.childNodes[0] ?? null);
  }
  get textContent(): string {
    return this.childNodes.map(n => n.textContent).join('');
  }
  set textContent(v: string) {
    for (const n of [...this.childNodes]) n.remove();
    if (v) this.append(v);
  }
  get innerText() {
    return this.textContent;
  }

  *descendants(): Generator<FakeElement> {
    for (const child of this.children) {
      yield child;
      yield* child.descendants();
    }
  }
  matches(selectors: string) {
    return matcher(selectors)(this);
  }
  querySelectorAll(selectors: string) {
    const test = matcher(selectors);
    return [...this.descendants()].filter(test);
  }
  querySelector(selectors: string) {
    return this.querySelectorAll(selectors)[0] ?? null;
  }
  closest(selectors: string) {
    const test = matcher(selectors);
    for (let el: FakeElement | null = this; el; el = el.parentNode) if (test(el)) return el;
    return null;
  }
  contains(other: FakeNode | null) {
    for (let n = other; n; n = n.parentNode) if (n === this) return true;
    return false;
  }

  addEventListener(type: string, fn: Listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  removeEventListener(type: string, fn: Listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter(x => x !== fn));
  }
  dispatchEvent(e: any) {
    e.target ??= this;
    for (const fn of this.listeners.get(e.type) ?? []) fn(e);
    if (!e.bubbles) return true;
    if (this.parentNode) this.parentNode.dispatchEvent(e);
    else if (this === page.body) for (const fn of page.listeners.get(e.type) ?? []) fn(e);
    return true;
  }
  click() {
    this.dispatchEvent(new FakeEvent('click', { bubbles: true }));
  }

  // ---- layout ----------------------------------------------------------------------------

  get clientHeight() {
    return SCREEN;
  }
  get scrollHeight() {
    return Math.max(SCREEN, (this.firstElementChild?.children ?? []).reduce((sum, el) => sum + heightOf(el), 0));
  }
  get scrollTop() {
    // Messages may have left since: never further than the top.
    return (this.top = Math.max(SCREEN - this.scrollHeight, Math.min(0, this.top)));
  }
  set scrollTop(v: number) {
    this.top = v;
  }
  scrollBy({ top }: { top: number }) {
    this.scrollTop = this.scrollTop + top;
  }
  scrollIntoView({ block }: { block: string }) {
    const scroller = this.closest('.dm-scroll');
    if (!scroller) return;
    const at = positionOf(this, scroller);
    scroller.scrollBy({ top: block === 'start' ? at.top : block === 'end' ? at.top + at.height - SCREEN : at.top + (at.height - SCREEN) / 2 });
  }
  getBoundingClientRect() {
    const scroller = this.closest('.dm-scroll');
    const { top, height } = scroller && scroller !== this ? positionOf(this, scroller) : { top: 0, height: SCREEN };
    return { left: 0, right: 500, width: 500, top, height, bottom: top + height };
  }
  getClientRects() {
    for (let el: FakeElement | null = this; el; el = el.parentNode) if (el.style.display === 'none') return [];
    return this.isConnected ? [this.getBoundingClientRect()] : [];
  }
}

const heightOf = (el: FakeElement) => (el.className.includes('dm-row') ? ROW : 1);

/** Where an element of the list is, from the top of the visible part. */
function positionOf(el: FakeElement, scroller: FakeElement) {
  const box = scroller.firstElementChild!;
  let line = el;
  while (line.parentNode && line.parentNode !== box) line = line.parentNode;
  let top = SCREEN - scroller.scrollHeight - scroller.scrollTop;
  for (const other of box.children) {
    if (other === line) break;
    top += heightOf(other);
  }
  return { top, height: heightOf(line) };
}

class FakeEvent {
  target: FakeElement | null = null;
  bubbles = false;
  constructor(readonly type: string, init: Record<string, unknown> = {}) {
    Object.assign(this, init);
  }
}

class FakeObserver {
  private seen = new Map<FakeElement, boolean | null>();
  private root: FakeElement;
  private margin: number;
  constructor(private cb: (entries: { target: FakeElement; isIntersecting: boolean }[]) => void, opts: { root: FakeElement; rootMargin?: string }) {
    this.root = opts.root;
    this.margin = parseInt(opts.rootMargin ?? '0', 10);
    page.observers.add(this);
  }
  observe(el: FakeElement) {
    this.seen.set(el, null);
  }
  unobserve(el: FakeElement) {
    this.seen.delete(el);
  }
  disconnect() {
    this.seen.clear();
  }
  look() {
    const entries = [...this.seen].flatMap(([target, before]) => {
      const { top, height } = target.isConnected ? positionOf(target, this.root) : { top: -1e9, height: 0 };
      const isIntersecting = top + height > -this.margin && top < SCREEN + this.margin;
      if (isIntersecting === before) return [];
      this.seen.set(target, isIntersecting);
      return [{ target, isIntersecting }];
    });
    if (entries.length) this.cb(entries);
  }
}

const page = {
  body: new FakeElement('body'),
  listeners: new Map<string, Listener[]>(),
  observers: new Set<FakeObserver>(),
};

/** Puts the fake page in place. Call with fake timers on; `frame`: time between two drawings. */
export function openDom({ frame = 50, path = '/' } = {}) {
  page.body = new FakeElement('body');
  page.listeners.clear();
  page.observers.clear();
  const main = new FakeElement('main');
  main.setAttribute('role', 'main');
  page.body.append(main);

  const doc = {
    hidden: false,
    body: page.body,
    documentElement: new FakeElement('html'),
    createElement: (tag: string) => new FakeElement(tag),
    createElementNS: (_: string, tag: string) => new FakeElement(tag),
    querySelector: (s: string) => page.body.querySelector(s),
    querySelectorAll: (s: string) => page.body.querySelectorAll(s),
    addEventListener: (type: string, fn: Listener) => page.listeners.set(type, [...(page.listeners.get(type) ?? []), fn]),
    removeEventListener: (type: string, fn: Listener) => page.listeners.set(type, (page.listeners.get(type) ?? []).filter(x => x !== fn)),
  };
  const location = { pathname: path, origin: 'https://www.instagram.com', href: `https://www.instagram.com${path}` };
  const waiting: (() => void)[] = [];
  // A hidden tab is not drawn at all.
  const timer = setInterval(() => {
    if (doc.hidden) return;
    for (const fn of waiting.splice(0)) fn();
    for (const o of page.observers) o.look();
  }, frame);

  vi.stubGlobal('document', doc);
  vi.stubGlobal('location', location);
  vi.stubGlobal('window', Object.assign(Object.create(globalThis), { setTimeout: (...a: Parameters<typeof setTimeout>) => setTimeout(...a) }));
  vi.stubGlobal('requestAnimationFrame', (fn: () => void) => waiting.push(fn));
  vi.stubGlobal('getComputedStyle', (el: FakeElement) => {
    let pointerEvents = 'auto';
    for (let up: FakeElement | null = el; up; up = up.parentNode) {
      if (!up.style.pointerEvents) continue;
      pointerEvents = up.style.pointerEvents;
      break;
    }
    return { overflowY: el.style.overflowY ?? 'visible', pointerEvents };
  });
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  for (const name of ['MouseEvent', 'PointerEvent', 'KeyboardEvent']) vi.stubGlobal(name, FakeEvent);
  return { doc, location, main: main as unknown as HTMLElement, close: () => clearInterval(timer) };
}
