/**
 * Settings live in the page's localStorage under our own prefix. We grab the
 * reference at document-start (falling back to a hidden iframe's storage,
 * then to memory) so a page that blocks or replaces storage cannot break us.
 */

const PREFIX = 'uninstagram:';
let store: Storage | null = null;
const memory = new Map<string, string>();
/** What no longer fits in the storage: newer than what is stored, for this tab at least. */
const unsaved = new Map<string, string>();

export function initStorage() {
  if (store) return;
  try {
    store = window.localStorage;
    store.getItem(`${PREFIX}probe`);
    return;
  } catch {
    store = null;
  }
  try {
    const frame = document.createElement('iframe');
    frame.style.display = 'none';
    frame.setAttribute('aria-hidden', 'true');
    (document.body ?? document.documentElement).appendChild(frame);
    store = frame.contentWindow?.localStorage ?? null;
  } catch {
    store = null;
  }
}

/** Raw read without our prefix (used to look at Instagram's own keys). */
export function readStorageRaw(key: string): string | null {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = unsaved.get(key) ?? (store ? store.getItem(PREFIX + key) : memory.get(key) ?? null);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    // Merge objects so new settings get their defaults after an update.
    if (fallback && typeof fallback === 'object' && !Array.isArray(fallback) && parsed && typeof parsed === 'object') {
      return { ...fallback, ...parsed };
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

/**
 * False when it could not be kept: no room left, or storage gone. This tab still goes by it (a rule
 * switched off must not come back on), unless `forget` is set: then nothing changes at all.
 */
export function save(key: string, value: unknown, forget = false): boolean {
  let raw = '';
  try {
    raw = JSON.stringify(value);
    if (store) store.setItem(PREFIX + key, raw);
    else memory.set(key, raw);
    unsaved.delete(key);
    return true;
  } catch {
    if (raw && !forget) unsaved.set(key, raw);
    return false;
  }
}

/** Calls back when another tab changes this key. */
export function onStored(key: string, changed: () => void) {
  window.addEventListener?.('storage', e => {
    if (e.key !== PREFIX + key || e.newValue === null) return;
    unsaved.delete(key);
    changed();
  });
}

export function remove(key: string) {
  unsaved.delete(key);
  try {
    if (store) store.removeItem(PREFIX + key);
    else memory.delete(key);
  } catch { /* ignore */ }
}
