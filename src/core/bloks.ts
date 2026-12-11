/**
 * Reader for Instagram's "Bloks" answers (the format of the Your activity screens).
 *
 * An answer is JSON behind a `for (;;);` guard. Somewhere inside, strings hold
 * nested lisp-like expressions:
 *
 *   (bk.action.map.Make, (bk.action.array.Make, "comment_id", "comment_text"), (bk.action.array.Make, "179…", "nice"))
 *
 * Since late 2026 the function names are short aliases that change between
 * versions (`(f4i, (dkc, …), (dkc, …))`, booleans as `(dqp, true)`, ints as
 * `(ety, 5)`), so nothing here depends on a function name: a "map" is any call
 * whose two arguments are calls of the same function, the first one listing
 * only strings (the keys) and both having the same length.
 */

export type BloksValue = string | number | boolean | null | BloksCall;
export interface BloksCall {
  fn: string;
  args: BloksValue[];
}

export const isCall = (v: unknown): v is BloksCall =>
  !!v && typeof v === 'object' && typeof (v as BloksCall).fn === 'string' && Array.isArray((v as BloksCall).args);

/** Parses one Bloks expression. Throws on unbalanced input. */
export function parseBloksExpr(src: string): BloksValue {
  let i = 0;
  const skip = () => {
    while (i < src.length && (src[i] === ' ' || src[i] === ',' || src[i] === '\n' || src[i] === '\t' || src[i] === '\r')) i++;
  };
  const str = (): string => {
    const start = i++;
    while (i < src.length && src[i] !== '"') {
      if (src[i] === '\\') i++;
      i++;
    }
    i++;
    const raw = src.slice(start, i);
    try {
      return JSON.parse(raw);
    } catch {
      return raw.slice(1, -1);
    }
  };
  const word = (): string | number | boolean | null => {
    const start = i;
    while (i < src.length && !/[\s,()"]/.test(src[i])) i++;
    if (i === start) {
      i++; // stray character
      return null;
    }
    const w = src.slice(start, i);
    if (/^-?\d+(\.\d+)?$/.test(w)) {
      // Keep big integers exact: ids are 64-bit.
      return Number.isSafeInteger(Number(w)) || w.includes('.') ? Number(w) : w;
    }
    if (w === 'true') return true;
    if (w === 'false') return false;
    if (w === 'null') return null;
    return w;
  };
  const expr = (depth: number): BloksValue => {
    if (depth > 400) throw new Error('Bloks expression too deep');
    skip();
    if (src[i] === '(') {
      i++;
      skip();
      const head = word();
      const node: BloksCall = { fn: String(head ?? ''), args: [] };
      for (;;) {
        skip();
        if (i >= src.length) throw new Error('Unclosed Bloks expression');
        if (src[i] === ')') {
          i++;
          return node;
        }
        node.args.push(expr(depth + 1));
      }
    }
    if (src[i] === '"') return str();
    return word();
  };
  return expr(0);
}

/** Unwraps constant wrappers such as `(ety, 5)`, `(dqp, true)` or `(bk.action.i64.Const, 5)`. */
export function unwrapConst(v: BloksValue): BloksValue {
  let cur = v;
  for (let n = 0; n < 4 && isCall(cur) && cur.args.length === 1; n++) cur = cur.args[0];
  // Only a plain value counts as unwrapped: anything else stays as it was.
  return isCall(cur) ? v : cur;
}

/** A Bloks map call → plain object, or null when the call is not a map. */
export function asBloksMap(node: BloksValue): Record<string, BloksValue> | null {
  if (!isCall(node) || node.args.length !== 2) return null;
  const [keys, vals] = node.args;
  if (!isCall(keys) || !isCall(vals) || keys.fn !== vals.fn || keys.fn === node.fn) return null;
  if (!keys.args.length || keys.args.length !== vals.args.length) return null;
  if (!keys.args.every(k => typeof k === 'string')) return null;
  const out: Record<string, BloksValue> = {};
  keys.args.forEach((k, idx) => {
    out[k as string] = unwrapConst(vals.args[idx]);
  });
  return out;
}

export function walkBloks(node: BloksValue, visit: (call: BloksCall) => void, depth = 0) {
  if (!isCall(node) || depth > 400) return;
  visit(node);
  for (const a of node.args) walkBloks(a, visit, depth + 1);
}

/** Every string of a JSON value that looks like a Bloks expression containing one of `needles`. */
export function bloksStrings(value: unknown, needles: string[], out: string[] = [], depth = 0): string[] {
  if (depth > 200) return out;
  if (typeof value === 'string') {
    if (value.charCodeAt(0) === 40 /* ( */ && needles.some(n => value.includes(n))) out.push(value);
  } else if (Array.isArray(value)) {
    for (const v of value) bloksStrings(v, needles, out, depth + 1);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) bloksStrings(v, needles, out, depth + 1);
  }
  return out;
}

export interface BloksAnswer {
  json: unknown;
  error?: { code: number | string; summary: string; login: boolean };
}

/** Strips the `for (;;);` guard and reads the error envelope, if any. */
export function readBloksAnswer(text: string): BloksAnswer {
  let json: any;
  try {
    json = JSON.parse(String(text).replace(/^\s*for\s*\(;;\);/, ''));
  } catch {
    return { json: null, error: { code: 'format', summary: 'Not JSON', login: /<html|accounts\/login/i.test(text) } };
  }
  if (json && typeof json === 'object' && json.error) {
    const summary = String(json.errorSummary || json.errorDescription || `Error ${json.error}`);
    return { json, error: { code: json.error, summary, login: json.error === 1357001 || /log ?in/i.test(summary) } };
  }
  return { json };
}

export interface BloksScan {
  /** Every map found in the answer (rows, params…), in document order. */
  maps: Record<string, BloksValue>[];
  /** Embedded calls to other Bloks apps: `(fn, "com.instagram…app", map)`. */
  calls: { appId: string; params: Record<string, BloksValue> }[];
  /** Expressions that could not be parsed (format drift). */
  unreadable: number;
}

/**
 * Collects maps and embedded app calls from an answer. `needles` narrows the
 * strings worth parsing (e.g. ["comment_id", "comments_next"]).
 */
export function scanBloks(json: unknown, needles: string[]): BloksScan {
  const maps: BloksScan['maps'] = [];
  const calls: BloksScan['calls'] = [];
  let unreadable = 0;
  for (const s of bloksStrings(json, needles)) {
    let tree: BloksValue;
    try {
      tree = parseBloksExpr(s);
    } catch {
      unreadable++;
      continue;
    }
    walkBloks(tree, node => {
      const m = asBloksMap(node);
      if (m) {
        maps.push(m);
        return;
      }
      const [first, second] = node.args;
      if (typeof first === 'string' && /^com\.instagram\.[\w.]+$/.test(first) && second !== undefined) {
        const params = asBloksMap(second);
        if (params) calls.push({ appId: first, params });
      }
    });
  }
  return { maps, calls, unreadable };
}

/** Stringifies a params map the way the web client echoes it back. */
export function stringifyParams(params: Record<string, BloksValue>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) out[k] = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return out;
}

/**
 * Integer constants that follow an app id inside a call, e.g. the container /
 * element / spinner ids of `(…, "com.instagram.privacy.activity_center.comments_delete", (ety, 338448940), …)`.
 */
export function findIdsAfter(json: unknown, appId: string): number[] {
  for (const s of bloksStrings(json, [appId])) {
    const at = s.indexOf(`"${appId}"`);
    if (at < 0) continue;
    const tail = s.slice(at, at + 600);
    const nums = [...tail.matchAll(/\(\s*[\w.]+\s*,\s*(\d{6,12})\s*\)/g)].map(m => Number(m[1]));
    if (nums.length >= 2) return nums;
  }
  return [];
}
