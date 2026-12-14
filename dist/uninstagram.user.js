// ==UserScript==
// @name           Uninstagram
// @namespace      https://github.com/FroZnito/Uninstagram
// @version        1.1.0
// @description    Nettoie en masse ton compte Instagram : commentaires, j'aime, messages privés, publications, abonnements, enregistrements — Uninstagram by FroZn.
// @description:en Bulk clean your Instagram account: comments, likes, DMs, posts, follows, saved posts — Uninstagram by FroZn.
// @author         FroZn
// @copyright      2026, FroZn
// @license        MIT
// @homepageURL    https://github.com/FroZnito/Uninstagram
// @supportURL     https://github.com/FroZnito/Uninstagram/issues
// @icon           data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCIgeTE9IjEiIHgyPSIxIiB5Mj0iMCI+CjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZlZGE3NSIvPjxzdG9wIG9mZnNldD0iLjMiIHN0b3AtY29sb3I9IiNmYTdlMWUiLz48c3RvcCBvZmZzZXQ9Ii42IiBzdG9wLWNvbG9yPSIjZDYyOTc2Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNGY1YmQ1Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+CjxyZWN0IHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgcng9IjE2IiBmaWxsPSJ1cmwoI2cpIi8+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjQuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KPHBhdGggZD0iTTE2IDIyaDMyTTI2IDIydi01aDEydjVNNDQgMjJsLTIuNSAyNmgtMTlMMjAgMjJNMjkgMzB2MTFNMzUgMzB2MTEiLz48L2c+PC9zdmc+
// @match          https://www.instagram.com/*
// @run-at         document-start
// @grant          none
// @inject-into    page
// @noframes
// @downloadURL    https://raw.githubusercontent.com/FroZnito/Uninstagram/main/dist/uninstagram.user.js
// @updateURL      https://raw.githubusercontent.com/FroZnito/Uninstagram/main/dist/uninstagram.user.js
// ==/UserScript==

// Uninstagram by FroZn — https://github.com/FroZnito/Uninstagram
// MIT License — Copyright (c) 2026 FroZn

"use strict";
(() => {
  // node_modules/preact/dist/preact.mjs
  var n;
  var t;
  var r;
  var i;
  var f;
  var u;
  var o;
  var e;
  var l;
  var c;
  var a;
  var s;
  var h = /* @__PURE__ */ Symbol.for("pv");
  var p = {};
  var y = [];
  var v = /^m(i|n|o|s|text|space)$/;
  var w = Array.isArray;
  var d = y.slice;
  var _ = Object.assign;
  function g(n3) {
    n3 && n3.parentNode && n3.remove();
  }
  function k(n3, t5, r4) {
    var i5, f5, u4, o5 = {}, e4 = arguments.length;
    for (u4 in t5) "key" == u4 ? i5 = t5[u4] : "ref" == u4 && "function" != typeof n3 ? f5 = t5[u4] : o5[u4] = t5[u4];
    return e4 > 2 && (o5.children = e4 > 3 ? d.call(arguments, 2) : r4), m(n3, o5, i5, f5, null);
  }
  function m(r4, i5, f5, u4, o5) {
    var e4 = { type: r4, props: i5, key: f5, ref: u4, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: h, __v: o5 || ++t, __i: -1, __u: 0 };
    return !o5 && n.vnode && n.vnode(e4), e4;
  }
  function $(n3) {
    return n3.children;
  }
  function x(n3, t5) {
    this.props = n3, this.context = t5, this.__g = 0;
  }
  function S(n3, t5) {
    if (null != t5) {
      for (var r4; t5 < n3.__k.length; t5++) if ((r4 = n3.__k[t5]) && r4.__e) return r4.__e;
      if ("function" != typeof n3.type || n3.props.__P) return null;
    }
    return n3.__ && S(n3.__, n3.__i + 1);
  }
  function C(t5) {
    (8 & t5.__g || (t5.__g |= 8, i.push(t5), u++)) && f == n.debounceRendering || ((f = n.debounceRendering) || queueMicrotask)(j);
  }
  function j() {
    try {
      for (var t5, r4, e4, l4, c4, a5, s5, p5 = 1; i.length; ) if (n.__k && n.__k(), i.length > p5 && i.sort(o), t5 = i.shift(), p5 = i.length, t5 && 8 & t5.__g && (c4 = t5.__P) && (l4 = (r4 = t5.__v).__e, a5 = [], s5 = [], (e4 = _({ constructor: h }, r4)).__v = r4.__v + 1, n.vnode && n.vnode(e4), N(c4, e4, r4, t5.__n, c4.namespaceURI, 32 & r4.__u ? [l4] : null, a5, l4 || S(r4), 32 & r4.__u, s5), e4.__v = r4.__v, e4.__.__k[e4.__i] = e4, B(a5, e4, s5), r4.__ = r4.__e = null, e4.__e != l4)) for (; (e4 = e4.__) && e4.__c && !e4.props.__P; ) e4.__e = null, e4.__k.some(function(n3) {
        return n3 && (e4.__e = n3.__e);
      });
    } finally {
      (u = i.length) && (f || queueMicrotask)(j);
    }
  }
  function L(n3, t5, r4, i5, f5, u4, o5, e4, l4, c4, a5) {
    var s5, h5, v4, d4, _4, g5, k4, b3 = i5.__k || y;
    for (w(t5) || (t5 = [t5]), l4 = H(r4, t5, b3, l4, g5 = t5.length), s5 = 0; s5 < g5; s5++) null != (v4 = r4.__k[s5]) && (h5 = ~v4.__i && b3[v4.__i] || p, v4.__i = s5, k4 = N(n3, v4, h5, f5, u4, o5, e4, l4, c4, a5), d4 = v4.__e, (h5.ref != v4.ref || 8 & h5.__u) && (h5.ref && E(h5.ref, null, v4, h5), v4.ref && a5.push(v4.ref, v4.__c || d4, v4)), _4 = _4 || d4, !(4 & v4.__u) || v4.__v && l4 && l4 == h5.__e && "function" == typeof v4.type ? "function" == typeof v4.type && void 0 !== k4 ? l4 = k4 : d4 && (l4 = d4.nextSibling) : l4 = I(v4, l4, n3, !h5.__v), h5.__ && (h5.__ = h5.__e = null), v4.__u &= -21);
    return r4.__e = _4, l4;
  }
  function H(n3, t5, r4, i5, f5) {
    var u4, o5, e4, l4, c4, a5, s5, p5, y5, v4 = r4.length, d4 = v4, _4 = 0, g5 = 0, k4 = n3.__k = Array(f5);
    for (u4 = 0; u4 < f5; u4++) null != (o5 = t5[u4]) && "boolean" != typeof o5 && "function" != typeof o5 ? ("object" != typeof o5 || o5.constructor === String ? o5 = k4[u4] = m(null, o5) : w(o5) ? o5 = k4[u4] = m($, { children: o5 }) : o5.constructor === h && o5.__b ? o5 = k4[u4] = m(o5.type, o5.props, o5.key, o5.ref, o5.__v) : k4[u4] = o5, l4 = u4 + _4, o5.__ = n3, o5.__b = n3.__b + 1, e4 = null, ~(c4 = o5.__i = A(o5, r4, l4, d4)) && (d4--, (e4 = r4[c4]) && (e4.__u |= 2)), e4 && e4.__v ? (o5.__u |= 16, c4 == l4 - 1 ? _4-- : c4 == l4 + 1 ? _4++ : c4 != l4 && (c4 > l4 ? _4-- : _4++, g5 = 1)) : (~c4 || (f5 > v4 ? _4-- : f5 < v4 && _4++), "function" != typeof o5.type && (o5.__u |= 4))) : k4[u4] = null;
    if (g5) {
      for (a5 = [], s5 = [], u4 = 0; u4 < f5; u4++) if ((o5 = k4[u4]) && 16 & o5.__u) {
        for (_4 = 0, p5 = a5.length; _4 < p5; ) a5[y5 = _4 + p5 >> 1] < o5.__i ? _4 = y5 + 1 : p5 = y5;
        a5[_4] = o5.__i, s5[u4] = _4 + 1;
      }
      for (_4 = a5.length; u4--; ) s5[u4] && (s5[u4] == _4 ? _4-- : k4[u4].__u |= 4);
    }
    if (d4) for (u4 = 0; u4 < v4; u4++) !(e4 = r4[u4]) || 2 & e4.__u || (e4.__e == i5 && (i5 = S(e4)), F(e4, e4));
    return i5;
  }
  function I(n3, t5, r4, i5) {
    var f5, u4, o5, e4, l4;
    if ("function" == typeof n3.type) {
      if (n3.props.__P) return t5;
      if (f5 = n3.__k) for (u4 = 0; u4 < f5.length; u4++) (o5 = f5[u4]) && (o5.__ = n3, t5 = I(o5, t5, r4, false));
      return t5;
    }
    for (t5 && !t5.parentNode && (t5 = S(n3)) && !t5.parentNode && (t5 = null), e4 = n3.__e, l4 = t5; l4 && 8 == l4.nodeType; ) l4 = l4.nextSibling;
    for (e4 != l4 && (!i5 && r4.moveBefore && e4.parentNode ? r4.moveBefore(e4, t5) : r4.insertBefore(e4, t5 || null)), t5 = e4; (t5 = t5 && t5.nextSibling) && 8 == t5.nodeType && !t5.data.startsWith("$s"); ) ;
    return t5;
  }
  function A(n3, t5, r4, i5) {
    var f5, u4 = n3.key, o5 = n3.type, e4 = t5[r4], l4 = e4 && !(2 & e4.__u);
    if (null === e4 && null == u4 || l4 && u4 == e4.key && o5 == e4.type) return r4;
    if (i5 > (l4 ? 1 : 0)) {
      for (f5 = r4 - 1; f5 >= 0; f5--) if ((e4 = t5[f5]) && !(2 & e4.__u) && u4 == e4.key && o5 == e4.type) return f5;
      for (f5 = r4 + 1; f5 < t5.length; f5++) if ((e4 = t5[f5]) && !(2 & e4.__u) && u4 == e4.key && o5 == e4.type) return f5;
    }
    return -1;
  }
  function O(n3, t5, r4) {
    null == r4 && (r4 = ""), "-" == t5[0] ? n3.setProperty(t5, r4) : n3[t5] = r4;
  }
  function P(n3, t5, r4, i5, f5) {
    var u4, o5;
    if ("style" == t5) if ("string" == typeof r4) n3.style.cssText = r4;
    else {
      if ("string" == typeof i5 && (n3.style.cssText = i5 = ""), i5) for (t5 in i5) r4 && t5 in r4 || O(n3.style, t5);
      if (r4) for (t5 in r4) i5 && r4[t5] === i5[t5] || O(n3.style, t5, r4[t5]);
    }
    else if ("o" == t5[0] && "n" == t5[1]) "function" != typeof r4 && (r4 = null), (n3.__e || (n3.__e = {}))[t5] = r4, r4 && "function" == typeof i5 || (o5 = a[t5] || (a[t5] = T(t5)), (n3.__a || (n3.__a = {}))[t5] = c, u4 = t5 != (t5 = t5.replace(l, "$1")), (t5 = t5.slice(2))[0] < "a" && (t5 = t5.toLowerCase()), r4 ? n3.addEventListener(t5, o5, u4) : n3.removeEventListener(t5, o5, u4));
    else {
      if ("http://www.w3.org/2000/svg" == f5) t5 = t5.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != t5 && "height" != t5 && "href" != t5 && "list" != t5 && "form" != t5 && "tabIndex" != t5 && "download" != t5 && "rowSpan" != t5 && "colSpan" != t5 && "role" != t5 && "popover" != t5 && t5 in n3) try {
        return void (n3[t5] = null == r4 ? "" : r4);
      } catch (n4) {
      }
      if ("function" == typeof r4) return;
      null == r4 || false === r4 && "-" != t5[4] ? n3.removeAttribute(t5) : n3.setAttribute(t5, "popover" == t5 && 1 == r4 ? "" : r4);
    }
  }
  function T(t5) {
    return function(r4) {
      var i5 = this.__e;
      if (i5) {
        if (i5 = i5[t5], null == r4[e]) r4[e] = c++;
        else if (r4[e] < this.__a[t5]) return;
        return i5(n.event ? n.event(r4) : r4);
      }
    };
  }
  function N(t5, r4, i5, f5, u4, o5, e4, l4, c4, a5) {
    var s5, p5, v4, w4, d4, k4, b3, m5, M2, C3, j3, H2, I2, q, A4, O4, P3, T3, N2 = r4.type;
    if (r4.constructor !== h) return null;
    128 & i5.__u && (c4 = 32 & i5.__u, s5 = i5.__c.__z) && (r4.__u |= c4, p5 = o5 = [], 8 == s5.nodeType ? l4 = V(s5, o5) : o5.push(s5), l4 = o5[0] || l4), (s5 = n.__b) && s5(r4);
    n: if ("function" == typeof N2) {
      v4 = e4.length;
      try {
        if (m5 = r4.props, M2 = (s5 = N2.prototype) && s5.render, C3 = (s5 = N2.contextType) && f5[s5.__c], j3 = s5 ? C3 ? C3.props.value : s5.__ : f5, (w4 = i5.__c) ? (r4.__c = w4, 2 & w4.__g && (w4.__g |= 1)) : (M2 ? r4.__c = w4 = new N2(m5, j3) : (r4.__c = w4 = new x(m5, j3), w4.constructor = N2, w4.render = G), C3 && C3.sub(w4), w4.state || (w4.state = {}), w4.__n = f5, w4.__g |= 8, w4.__h = [], w4.__k = []), M2 && (w4.__s || (w4.__s = w4.state), N2.getDerivedStateFromProps && (w4.__s == w4.state && (w4.__s = _({}, w4.__s)), _(w4.__s, N2.getDerivedStateFromProps(m5, w4.__s)))), d4 = w4.props, k4 = w4.state, w4.__v = r4, i5.__c) {
          if (m5 !== d4 && M2 && !N2.getDerivedStateFromProps && w4.componentWillReceiveProps && w4.componentWillReceiveProps(m5, j3), r4.__v == i5.__v && !(8 & w4.__g) || !(4 & w4.__g) && w4.shouldComponentUpdate && false === w4.shouldComponentUpdate(m5, w4.__s, j3)) {
            r4.__v != i5.__v && (w4.props = m5, w4.state = w4.__s, w4.__g &= -9), r4.__e = i5.__e, r4.__k = i5.__k, r4.__k.some(function(n3) {
              n3 && (n3.__ = r4);
            }), y.push.apply(w4.__h, w4.__k), w4.__k = [], w4.__h.length && e4.push(w4), l4 = S(i5);
            break n;
          }
          w4.componentWillUpdate && w4.componentWillUpdate(m5, w4.__s, j3), M2 && w4.componentDidUpdate && w4.__h.push(function() {
            w4.componentDidUpdate(d4, k4, b3);
          });
        } else M2 && !N2.getDerivedStateFromProps && w4.componentWillMount && w4.componentWillMount(), M2 && w4.componentDidMount && w4.__h.push(w4.componentDidMount);
        w4.context = j3, w4.props = m5, w4.__P = t5, w4.__g &= -5, H2 = n.__r, I2 = M2 ? 1 : 25;
        do {
          w4.__g &= -9, H2 && H2(r4), s5 = w4.render(w4.props, w4.state = w4.__s, w4.context);
        } while (8 & w4.__g && --I2);
        M2 && (y.push.apply(w4.__h, w4.__k), w4.__k = []), w4.state = w4.__s, w4.getChildContext && (f5 = _({}, f5, w4.getChildContext())), M2 && i5.__c && w4.getSnapshotBeforeUpdate && (b3 = w4.getSnapshotBeforeUpdate(d4, k4)), q = s5 && s5.type === $ && null == s5.key ? s5.props.children : s5, m5.__P && (s5 = l4, u4 = (t5 = m5.__P).namespaceURI, c4 = o5 = null, i5.props && i5.props.__P != t5 && (i5.__k.some(function(n3) {
          n3 && F(n3, n3);
        }), i5.__k = null), l4 = i5.__k && S(i5, 0)), l4 = L(t5, q, r4, i5, f5, u4, o5, e4, l4, c4, a5), m5.__P && (r4.__e = null, l4 = s5), r4.__u &= -161, p5 && p5.some(g), w4.__h.length && e4.push(w4), 1 & w4.__g && (w4.__g &= -4);
      } catch (t6) {
        if (e4.length = v4, r4.__v = null, c4 || o5) if (t6 && t6.then) {
          if (r4.__u |= 128 | c4, o5) {
            for (~(P3 = o5.indexOf(l4 || void 0)) || (P3 = o5.length); (T3 = o5[P3 - 1]) && 8 == T3.nodeType; ) P3--;
            for (; P3 < o5.length; P3++) if (T3 = o5[P3]) if (o5[P3] = null, A4) {
              if (T3 == O4) break;
            } else {
              if (8 != T3.nodeType) break;
              T3.data.startsWith("$s") && (O4 = V(A4 = T3));
            }
          }
          if (!A4) {
            for (; l4 && 8 == l4.nodeType && l4.nextSibling; ) l4 = l4.nextSibling;
            A4 = l4;
          }
          (s5 = V(A4 = r4.__c.__z || (r4.__c.__z = A4))) ? (r4.__e = A4, l4 = s5) : r4.__e = l4, l4 = l4 && l4.nextSibling;
        } else o5 && o5.some(g);
        else r4.__e = i5.__e;
        r4.__k || (r4.__k = i5.__k || []), r4.__k.some(function(n3) {
          n3 && (n3.__ = r4);
        }), t6 && t6.then || z(r4), (s5 = i5.__c) && s5.__v != r4 && ((r4.__c = s5).__v = r4), n.__e(t6, r4, i5);
      }
    } else l4 = r4.__e = D(i5.__e, r4, i5, f5, u4, o5, e4, c4, a5, t5);
    return (s5 = n.diffed) && s5(r4), l4;
  }
  function V(n3, t5) {
    if (n3 && 8 == n3.nodeType && n3.data.startsWith("$s")) for (var r4 = 1; n3 = n3.nextSibling; ) {
      if (8 == n3.nodeType) {
        if (n3.data.startsWith("$s")) r4++;
        else if (n3.data.startsWith("/$s") && !--r4) return n3;
      }
      t5 && t5.push(n3);
    }
  }
  function z(n3) {
    n3 && (n3.__c && (n3.__c.__g |= 4), n3.__k && n3.__k.some(z));
  }
  function B(t5, r4, i5) {
    for (var f5 = 0; f5 < i5.length; ) E(i5[f5++], i5[f5++], i5[f5++]);
    n.__c && n.__c(r4, t5), t5.some(function(r5) {
      try {
        t5 = r5.__h, r5.__h = [], t5.some(function(n3) {
          n3.call(r5);
        });
      } catch (t6) {
        n.__e(t6, r5.__v);
      }
    });
  }
  function D(t5, r4, i5, f5, u4, o5, e4, l4, c4, a5) {
    var s5, h5, y5, w4, _4, k4, b3, m5, M2 = i5.props || p, $2 = r4.props, x5 = r4.type;
    if ("svg" == x5 ? u4 = "http://www.w3.org/2000/svg" : "math" == x5 ? u4 = "http://www.w3.org/1998/Math/MathML" : u4 || (u4 = "http://www.w3.org/1999/xhtml"), o5) {
      for (s5 = 0; s5 < o5.length; s5++) if ((_4 = o5[s5]) && (x5 ? _4.localName == x5 : 3 == _4.nodeType)) {
        t5 = _4, o5[s5] = null;
        break;
      }
    }
    if (!t5) {
      if (m5 = a5.ownerDocument || document, !x5) return m5.createTextNode($2);
      t5 = m5.createElementNS(u4, x5, $2.is ? $2 : a5), l4 && (n.__m && n.__m(r4, o5), l4 = false), o5 = null;
    }
    if (x5) {
      if (a5 = "template" == x5 && t5.content || t5, o5 = "textarea" == x5 && null != $2.defaultValue ? null : o5 && d.call(a5.childNodes), !l4 && o5) for (M2 = {}, s5 = 0; s5 < t5.attributes.length; s5++) M2[(_4 = t5.attributes[s5]).name] = _4.value;
      for (s5 in M2) _4 = M2[s5], "dangerouslySetInnerHTML" == s5 ? y5 = _4 : "children" == s5 || s5 in $2 || "value" == s5 && "defaultValue" in $2 || "checked" == s5 && "defaultChecked" in $2 || P(t5, s5, null, _4, u4);
      for (s5 in $2) _4 = $2[s5], "children" == s5 ? w4 = _4 : "dangerouslySetInnerHTML" == s5 ? h5 = _4 : "value" == s5 ? k4 = _4 : "checked" == s5 ? b3 = _4 : l4 && "function" != typeof _4 || M2[s5] === _4 || P(t5, s5, _4, M2[s5], u4);
      h5 ? (l4 || y5 && (h5.__html == y5.__html || h5.__html == t5.innerHTML) || (t5.innerHTML = h5.__html), r4.__k = []) : (y5 && (t5.textContent = ""), ("foreignObject" == x5 || "http://www.w3.org/1998/Math/MathML" == u4 && v.test(x5)) && (u4 = "http://www.w3.org/1999/xhtml"), L(a5, w4, r4, i5, f5, u4, o5, e4, o5 ? o5[0] : i5.__k && S(i5, 0), l4, c4), o5 && o5.some(g)), l4 && "textarea" != x5 || (s5 = "value", "progress" == x5 && null == k4 ? t5.removeAttribute(s5) : null == k4 || k4 === t5[s5] && ("progress" != x5 || k4) || P(t5, s5, k4, M2[s5], u4), s5 = "checked", null != b3 && b3 != t5[s5] && P(t5, s5, b3, M2[s5], u4));
    } else M2 === $2 || l4 && t5.data == $2 || (t5.data = $2);
    return t5;
  }
  function E(t5, r4, i5, f5) {
    try {
      "function" == typeof t5 ? r4 ? r4.__x = t5(r4) || 1 : f5 && (f5 = f5.__c || f5.__e) && (r4 = f5.__x) && (f5.__x = null, "function" == typeof r4 ? r4() : t5(null)) : t5.current = r4;
    } catch (t6) {
      n.__e(t6, i5);
    }
  }
  function F(t5, r4, i5) {
    var f5, u4, o5, e4;
    if (n.unmount && n.unmount(t5), !(f5 = t5.ref) || f5.current && f5.current != t5.__e || E(f5, null, r4, t5), f5 = t5.__c) {
      if (f5.componentWillUnmount) try {
        f5.componentWillUnmount();
      } catch (t6) {
        n.__e(t6, r4);
      }
      f5.__P = f5.__n = null;
    }
    if (f5 = t5.__k) for (e4 = 0; e4 < f5.length; e4++) f5[e4] && F(f5[e4], r4, "function" != typeof t5.type || i5 && !t5.props.__P);
    i5 || ((f5 = t5.__c) && (f5 = f5.__z) && (u4 = V(f5, o5 = [])) && (f5 == t5.__e && o5.some(g), g(u4), g(f5)), g(t5.__e)), t5.__e = t5.__c = t5.__ = null;
  }
  function G(n3, t5, r4) {
    return this.constructor(n3, r4);
  }
  function J(t5, r4) {
    var i5, f5, u4, o5;
    n.__ && n.__(t5, r4), 9 == r4.nodeType && (r4 = r4.documentElement), f5 = (i5 = t5 && 32 & t5.__u) ? null : r4.__k, r4.__k = m($, { children: [t5] }), u4 = [], o5 = [], N(r4, r4.__k, f5 || p, p, r4.namespaceURI, f5 ? null : r4.firstChild ? d.call(r4.childNodes) : null, u4, f5 ? f5.__e : r4.firstChild, i5, o5), B(u4, r4.__k, o5), r4.__k.props.children = null;
  }
  n = { __e: function(n3, t5, r4, i5) {
    for (var f5, o5, e4; t5 = t5.__; ) if ((f5 = t5.__c) && (t5 = f5.__v) && !(1 & f5.__g)) {
      f5.__g |= 4;
      try {
        if ((e4 = (o5 = f5.constructor) && o5.getDerivedStateFromError) && f5.setState(o5.getDerivedStateFromError(n3)), f5.componentDidCatch && (f5.componentDidCatch(n3, i5 || {}), e4 = 1), e4 && 8 & f5.__g) return void (f5.__g |= 2);
      } catch (t6) {
        n3 = t6;
      }
    }
    throw u = 0, n3;
  } }, t = 0, r = function(n3) {
    return null != n3 && n3.constructor === h;
  }, x.prototype.setState = function(n3, t5) {
    var r4 = this.__s;
    r4 && r4 != this.state || (r4 = this.__s = _({}, this.state)), "function" == typeof n3 && (n3 = n3(_({}, r4), this.props)), n3 && (_(r4, n3), this.__v && (t5 && this.__k.push(t5), C(this)));
  }, x.prototype.forceUpdate = function(n3) {
    this.__v && (this.__g |= 4, n3 && this.__h.push(n3), C(this));
  }, x.prototype.render = $, i = [], u = 0, o = function(n3, t5) {
    return n3.__v.__b - t5.__v.__b;
  }, e = /* @__PURE__ */ Symbol(), l = /(PointerCapture)$|Capture$/i, c = 0, a = {}, s = 0;

  // src/platform/igDom.ts
  function readLocation() {
    const m5 = /^\/direct\/t\/([^/?#]+)/.exec(location.pathname);
    return { threadId: m5 ? m5[1] : null, path: location.pathname };
  }
  var threadHeader = () => document.querySelector('[data-pagelet="IGDThreadHeader"], [role="main"] header');
  function readThreadTitle() {
    const text2 = threadHeader()?.querySelector('h1, h2, span[dir="auto"]')?.innerText?.trim();
    return text2 ? text2.split("\n")[0].slice(0, 80) : null;
  }
  function readThreadUsername() {
    for (const a5 of threadHeader()?.querySelectorAll("a[href]") ?? []) {
      const m5 = /^\/([A-Za-z0-9._]{1,30})\/?$/.exec(a5.getAttribute("href") ?? "");
      if (m5 && !["direct", "explore", "reels", "accounts", "stories"].includes(m5[1])) return m5[1].toLowerCase();
    }
    return null;
  }
  function luminance(color) {
    const m5 = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(color);
    if (!m5 || m5[4] !== void 0 && Number(m5[4]) === 0) return null;
    return (0.2126 * Number(m5[1]) + 0.7152 * Number(m5[2]) + 0.0722 * Number(m5[3])) / 255;
  }
  function instagramPrefersLight() {
    const root = document.documentElement;
    if (root.classList.contains("__fb-dark-mode")) return false;
    if (root.classList.contains("__fb-light-mode")) return true;
    const lum = document.body ? luminance(getComputedStyle(document.body).backgroundColor) : null;
    if (lum !== null) return lum > 0.5;
    return !matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function watchInstagramTheme(cb) {
    let last = null;
    const check = () => {
      const light = instagramPrefersLight();
      if (light !== last) {
        last = light;
        cb(light);
      }
    };
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    const timer = setInterval(check, 3e3);
    check();
    return () => {
      obs.disconnect();
      clearInterval(timer);
    };
  }
  var globalStyle = null;
  function injectGlobalStyle(css) {
    if (!globalStyle) {
      globalStyle = document.createElement("style");
      globalStyle.id = "uninstagram-global";
      (document.head ?? document.documentElement).appendChild(globalStyle);
    }
    globalStyle.textContent = css;
  }
  function shieldEventsFrom(isOurs) {
    const swallow = (e4) => {
      if (!isOurs(e4)) return;
      e4.stopImmediatePropagation();
    };
    const blockDrop = (e4) => {
      if (!isOurs(e4)) return;
      e4.preventDefault();
      e4.stopImmediatePropagation();
    };
    for (const type of ["paste", "copy", "cut"]) window.addEventListener(type, swallow, true);
    for (const type of ["dragenter", "dragover", "drop"]) window.addEventListener(type, blockDrop, true);
  }
  function stopBubblingFrom(host) {
    for (const type of ["keydown", "keyup", "keypress", "beforeinput", "input", "contextmenu", "wheel"]) {
      host.addEventListener(type, (e4) => e4.stopPropagation());
    }
  }
  var DM_CSS = `
[data-uig-busy] { outline: 2px solid #ed4956 !important; outline-offset: 2px; border-radius: 18px; transition: outline-color .2s; }
[data-uig-done] { opacity: .35 !important; }
`;

  // src/platform/storage.ts
  var PREFIX = "uninstagram:";
  var store = null;
  var memory = /* @__PURE__ */ new Map();
  var unsaved = /* @__PURE__ */ new Map();
  function initStorage() {
    if (store) return;
    try {
      store = window.localStorage;
      store.getItem(`${PREFIX}probe`);
      return;
    } catch {
      store = null;
    }
    try {
      const frame = document.createElement("iframe");
      frame.style.display = "none";
      frame.setAttribute("aria-hidden", "true");
      (document.body ?? document.documentElement).appendChild(frame);
      store = frame.contentWindow?.localStorage ?? null;
    } catch {
      store = null;
    }
  }
  function load(key, fallback) {
    try {
      const raw = unsaved.get(key) ?? (store ? store.getItem(PREFIX + key) : memory.get(key) ?? null);
      if (raw == null) return fallback;
      const parsed = JSON.parse(raw);
      if (fallback && typeof fallback === "object" && !Array.isArray(fallback) && parsed && typeof parsed === "object") {
        return { ...fallback, ...parsed };
      }
      return parsed;
    } catch {
      return fallback;
    }
  }
  function save(key, value, forget = false) {
    let raw = "";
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
  function onStored(key, changed) {
    window.addEventListener?.("storage", (e4) => {
      if (e4.key !== PREFIX + key || e4.newValue === null) return;
      unsaved.delete(key);
      changed();
    });
  }
  function remove(key) {
    unsaved.delete(key);
    try {
      if (store) store.removeItem(PREFIX + key);
      else memory.delete(key);
    } catch {
    }
  }

  // node_modules/preact/hooks/dist/hooks.mjs
  var t2;
  var r2;
  var u2;
  var o2 = Object.is;
  var i2 = 0;
  var f2 = [];
  var c2 = [];
  var e2 = n;
  var a2 = e2.__r;
  var v2 = e2.diffed;
  var l2 = e2.__c;
  var h2 = e2.unmount;
  function m2(n3) {
    var u4 = t2++;
    e2.__h && e2.__h(r2, u4, i2 || n3), i2 = 0;
    var o5 = r2.__H || (r2.__H = { __: [], __h: [] });
    return o5.__[u4] || (o5.__[u4] = {});
  }
  function s2(n3) {
    return i2 = 1, p2(D2, n3);
  }
  function p2(n3, t5, u4) {
    var i5, f5 = m2(2);
    return f5.t = n3, f5.__c || (f5.__ = [u4 ? u4(t5) : D2(void 0, t5), function(n4) {
      var t6 = (f5.__N || f5.__)[0], r4 = f5.t(t6, n4);
      o2(t6, r4) || (f5.__N = [r4, f5.__[1]], f5.__c.setState({}));
    }], f5.__c = r2, r2.__f || (r2.__f = true, r2.shouldComponentUpdate = (i5 = r2.shouldComponentUpdate, function(n4, t6, r4) {
      var u5 = this.__H;
      if (!u5) return true;
      var f6 = false, c4 = this.props != n4;
      if (u5.__.some(function(n5) {
        n5.__N && (f6 = true, o2(n5.__[0], n5.__N[0]) || (c4 = true));
      }), i5) {
        var e4 = i5.call(this, n4, t6, r4);
        return f6 ? e4 || c4 : e4;
      }
      return !f6 || c4;
    }))), f5.__;
  }
  function y2(n3, t5) {
    var u4 = m2(3);
    !e2.__s && C2(u4.__H, t5) && (u4.__P = true, u4.__ = n3, u4.u = t5, r2.__H.__h.push(u4));
  }
  function _2(n3) {
    return i2 = 5, A2(function() {
      return { current: n3 };
    }, []);
  }
  function A2(n3, t5) {
    var r4 = m2(7);
    return C2(r4.__H, t5) && (r4.__ = n3(), r4.__H = t5), r4.__;
  }
  function x2(n3) {
    for (var t5, r4 = [], u4 = function() {
      try {
        z2(t5);
      } catch (u5) {
        n3 ? e2.__e(u5, { __: (t5 = t5.__P) && t5.__v }) : (t5.__c = function() {
          throw u5;
        }, r4.push(t5));
      }
    }; t5 = c2.shift(); ) u4();
    c2 = r4;
  }
  function O2() {
    var n3;
    do {
      for (x2(1); n3 = f2.shift(); ) {
        var t5 = n3.__H;
        if (n3.__P && t5) try {
          t5.__h.some(z2), t5.__h.some(B2), t5.__h = [];
        } catch (r4) {
          t5.__h = [], e2.__e(r4, n3.__v);
        }
      }
    } while (c2.length);
  }
  e2.__k = x2, e2.__r = function(n3) {
    a2 && a2(n3);
    var u4 = n3.__c, o5 = u4.__H;
    o5 && (r2 == u4 ? u4.__h = [] : (o5.__h.some(z2), o5.__h.some(B2)), o5.__h = [], o5.__.some(function(n4) {
      n4.__N && (n4.__ = n4.__N), n4.u = n4.__N = void 0;
    })), r2 = u4, t2 = 0;
  }, e2.diffed = function(n3) {
    v2 && v2(n3);
    var t5 = n3.__c;
    t5 && t5.__H && (t5.__H.__h.length && k2(f2.push(t5)), t5.__H.__.some(function(n4) {
      n4.u && (n4.__H = n4.u);
    })), r2 = null;
  }, e2.__c = function(n3, t5) {
    t5.some(function(n4) {
      try {
        n4.__h.some(z2), n4.__h = n4.__h.filter(function(n5) {
          return !n5.__ || B2(n5);
        });
      } catch (t6) {
        n4.__h = [function() {
          throw t6;
        }];
      }
    }), l2 && l2(n3, t5);
  }, e2.unmount = function(n3) {
    h2 && h2(n3);
    var t5, r4, u4 = n3.__c;
    u4 && u4.__H && (u4.__H.__.some(function(u5) {
      try {
        if (u5.__P && u5.__c) {
          if (void 0 === r4) {
            for (r4 = n3.__; r4 && (!r4.__c || !r4.__c.__P); ) r4 = r4.__;
            r4 = r4 && r4.__c;
          }
          u5.__P = r4, k2(c2.push(u5));
        } else z2(u5);
      } catch (n4) {
        t5 = n4;
      }
    }), u4.__H = void 0, t5 && e2.__e(t5, u4.__v));
  };
  var P2 = "function" == typeof requestAnimationFrame;
  function g2(n3) {
    var t5 = function() {
      clearTimeout(r4), P2 && cancelAnimationFrame(u4), setTimeout(n3);
    }, r4 = setTimeout(t5, 35), u4 = P2 && requestAnimationFrame(t5);
  }
  function k2(n3) {
    1 != n3 && u2 == e2.requestAnimationFrame || ((u2 = e2.requestAnimationFrame) || g2)(O2);
  }
  function z2(n3) {
    var t5 = n3.__c;
    "function" == typeof t5 && (n3.__c = void 0, t5());
  }
  function B2(n3) {
    n3.__c = n3.__();
  }
  function C2(n3, t5) {
    return !n3 || n3.length != t5.length || t5.some(function(t6, r4) {
      return !o2(t6, n3[r4]);
    });
  }
  function D2(n3, t5) {
    return "function" == typeof t5 ? t5(n3) : t5;
  }

  // src/core/util.ts
  var AbortedError = class extends Error {
    constructor() {
      super("Aborted");
      this.name = "AbortError";
    }
  };
  var isAbortError = (err2) => err2 instanceof Error && (err2.name === "AbortError" || err2 instanceof AbortedError);
  function throwIfAborted(signal) {
    if (signal?.aborted) throw new AbortedError();
  }
  function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(new AbortedError());
      if (ms <= 0) return resolve();
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        clearTimeout(timer);
        reject(new AbortedError());
      };
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  var clamp = (v4, min, max2) => Math.min(max2, Math.max(min, v4));
  function formatDuration(ms) {
    if (!Number.isFinite(ms) || ms < 0) return "—";
    const s5 = Math.round(ms / 1e3);
    const h5 = Math.floor(s5 / 3600);
    const m5 = Math.floor(s5 % 3600 / 60);
    const sec = s5 % 60;
    if (h5) return `${h5}h ${String(m5).padStart(2, "0")}m`;
    if (m5) return `${m5}m ${String(sec).padStart(2, "0")}s`;
    return `${sec}s`;
  }
  var escapeHtml = (s5) => s5.replace(/[&<>"']/g, (c4) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c4]);
  var csvCell = (v4) => {
    let s5 = String(v4 ?? "");
    if (/^[=+\-@\t\r]/.test(s5)) s5 = `'${s5}`;
    return /[",\n\r;']/.test(s5) ? `"${s5.replace(/"/g, '""')}"` : s5;
  };
  function downloadFile(content, filename, type = "application/octet-stream") {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a5 = document.createElement("a");
    a5.href = url;
    a5.download = filename;
    a5.style.display = "none";
    document.body.appendChild(a5);
    a5.click();
    a5.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e4);
  }
  var timestampForFile = (d4 = /* @__PURE__ */ new Date()) => d4.toISOString().slice(0, 19).replace(/[:T]/g, "-");

  // node_modules/@preact/signals-core/dist/signals-core.module.js
  var i3 = /* @__PURE__ */ Symbol.for("preact-signals");
  function t3() {
    if (!(v3 > 1)) {
      var i5, t5 = false;
      !(function() {
        var i6 = c3;
        c3 = void 0;
        while (void 0 !== i6) {
          var t6 = i6.S;
          if (t6.v === i6.v) {
            for (var r5 = t6.t; void 0 !== r5; r5 = r5.x) if (r5.i === i6.i) r5.i = t6.i;
          }
          i6 = i6.o;
        }
      })();
      while (void 0 !== h3) {
        var r4 = h3;
        h3 = void 0;
        s3++;
        while (void 0 !== r4) {
          var n3 = r4.u;
          r4.u = void 0;
          r4.f &= -3;
          if (!(8 & r4.f) && w2(r4)) try {
            r4.c();
          } catch (r5) {
            if (!t5) {
              i5 = r5;
              t5 = true;
            }
          }
          r4 = n3;
        }
      }
      s3 = 0;
      v3--;
      if (t5) throw i5;
    } else v3--;
  }
  function r3(i5) {
    if (v3 > 0) return i5();
    u3 = ++e3;
    v3++;
    try {
      return i5();
    } finally {
      t3();
    }
  }
  var n2;
  var o3 = void 0;
  function f3(i5) {
    var t5 = o3, r4 = n2;
    o3 = void 0;
    n2 = void 0;
    try {
      return i5();
    } finally {
      o3 = t5;
      n2 = r4;
    }
  }
  var h3 = void 0;
  var v3 = 0;
  var s3 = 0;
  var e3 = 0;
  var u3 = 0;
  var c3 = void 0;
  var a3 = 0;
  function d2(i5) {
    if (void 0 !== o3) {
      var t5 = i5.n;
      if (void 0 === t5 || t5.t !== o3) {
        t5 = { i: 0, S: i5, p: o3.s, n: void 0, t: o3, e: void 0, x: void 0, r: t5 };
        if (void 0 !== o3.s) o3.s.n = t5;
        o3.s = t5;
        i5.n = t5;
        if (32 & o3.f) i5.S(t5);
        return t5;
      } else if (-1 === t5.i) {
        t5.i = 0;
        if (void 0 !== t5.n) {
          t5.n.p = t5.p;
          if (void 0 !== t5.p) t5.p.n = t5.n;
          t5.p = o3.s;
          t5.n = void 0;
          o3.s.n = t5;
          o3.s = t5;
        }
        return t5;
      }
    }
  }
  function l3(i5, t5) {
    this.v = i5;
    this.i = 0;
    this.n = void 0;
    this.t = void 0;
    this.l = 0;
    this.W = null == t5 ? void 0 : t5.watched;
    this.Z = null == t5 ? void 0 : t5.unwatched;
    this.name = null == t5 ? void 0 : t5.name;
  }
  l3.prototype.brand = i3;
  l3.prototype.h = function() {
    return true;
  };
  l3.prototype.S = function(i5) {
    var t5 = this, r4 = this.t;
    if (r4 !== i5 && void 0 === i5.e) {
      i5.x = r4;
      this.t = i5;
      if (void 0 !== r4) r4.e = i5;
      else f3(function() {
        var i6;
        null == (i6 = t5.W) || i6.call(t5);
      });
    }
  };
  l3.prototype.U = function(i5) {
    var t5 = this;
    if (void 0 !== this.t) {
      var r4 = i5.e, n3 = i5.x;
      if (void 0 !== r4) {
        r4.x = n3;
        i5.e = void 0;
      }
      if (void 0 !== n3) {
        n3.e = r4;
        i5.x = void 0;
      }
      if (i5 === this.t) {
        this.t = n3;
        if (void 0 === n3) f3(function() {
          var i6;
          null == (i6 = t5.Z) || i6.call(t5);
        });
      }
    }
  };
  l3.prototype.subscribe = function(i5) {
    var t5 = this;
    return x3(function() {
      var r4 = t5.value;
      f3(function() {
        return i5(r4);
      });
    }, { name: "sub" });
  };
  l3.prototype.valueOf = function() {
    return this.value;
  };
  l3.prototype.toString = function() {
    return this.value + "";
  };
  l3.prototype.toJSON = function() {
    return this.value;
  };
  l3.prototype.peek = function() {
    var i5 = this;
    return f3(function() {
      return i5.value;
    });
  };
  Object.defineProperty(l3.prototype, "value", { get: function() {
    var i5 = d2(this);
    if (void 0 !== i5) i5.i = this.i;
    return this.v;
  }, set: function(i5) {
    if (i5 !== this.v) {
      if (s3 > 100) throw new Error("Cycle detected");
      !(function(i6) {
        if (0 !== v3 && 0 === s3) {
          if (i6.l !== u3) {
            i6.l = u3;
            c3 = { S: i6, v: i6.v, i: i6.i, o: c3 };
          }
        }
      })(this);
      this.v = i5;
      this.i++;
      a3++;
      v3++;
      try {
        for (var r4 = this.t; void 0 !== r4; r4 = r4.x) r4.t.N();
      } finally {
        t3();
      }
    }
  } });
  function y3(i5, t5) {
    return new l3(i5, t5);
  }
  function w2(i5) {
    for (var t5 = i5.s; void 0 !== t5; t5 = t5.n) if (t5.S.i !== t5.i || !t5.S.h() || t5.S.i !== t5.i) return true;
    return false;
  }
  function b(i5) {
    for (var t5 = i5.s; void 0 !== t5; t5 = t5.n) {
      var r4 = t5.S.n;
      if (void 0 !== r4) t5.r = r4;
      t5.S.n = t5;
      t5.i = -1;
      if (void 0 === t5.n) {
        i5.s = t5;
        break;
      }
    }
  }
  function _3(i5) {
    var t5 = i5.s, r4 = void 0;
    while (void 0 !== t5) {
      var n3 = t5.p;
      if (-1 === t5.i) {
        t5.S.U(t5);
        if (void 0 !== n3) n3.n = t5.n;
        if (void 0 !== t5.n) t5.n.p = n3;
      } else r4 = t5;
      t5.S.n = t5.r;
      if (void 0 !== t5.r) t5.r = void 0;
      t5 = n3;
    }
    i5.s = r4;
  }
  function j2(i5, t5) {
    l3.call(this, void 0, t5);
    this.x = i5;
    this.s = void 0;
    this.g = a3 - 1;
    this.f = 4;
  }
  j2.prototype = new l3();
  j2.prototype.h = function() {
    this.f &= -3;
    if (1 & this.f) return false;
    if (32 == (36 & this.f)) return true;
    this.f &= -5;
    if (this.g === a3) return true;
    this.g = a3;
    this.f |= 1;
    if (this.i > 0 && !w2(this)) {
      this.f &= -2;
      return true;
    }
    var i5 = o3;
    try {
      b(this);
      o3 = this;
      var t5 = this.x();
      if (16 & this.f || this.v !== t5 || 0 === this.i) {
        this.v = t5;
        this.f &= -17;
        this.i++;
      }
    } catch (i6) {
      this.v = i6;
      this.f |= 16;
      this.i++;
    }
    o3 = i5;
    _3(this);
    this.f &= -2;
    return true;
  };
  j2.prototype.S = function(i5) {
    if (void 0 === this.t) {
      this.f |= 36;
      for (var t5 = this.s; void 0 !== t5; t5 = t5.n) t5.S.S(t5);
    }
    l3.prototype.S.call(this, i5);
  };
  j2.prototype.U = function(i5) {
    if (void 0 !== this.t) {
      l3.prototype.U.call(this, i5);
      if (void 0 === this.t) {
        this.f &= -33;
        for (var t5 = this.s; void 0 !== t5; t5 = t5.n) t5.S.U(t5);
      }
    }
  };
  j2.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var i5 = this.t; void 0 !== i5; i5 = i5.x) i5.t.N();
    }
  };
  Object.defineProperty(j2.prototype, "value", { get: function() {
    if (1 & this.f) throw new Error("Cycle detected");
    var i5 = d2(this);
    this.h();
    if (void 0 !== i5) i5.i = this.i;
    if (16 & this.f) throw this.v;
    return this.v;
  } });
  function O3(i5, t5) {
    return new j2(i5, t5);
  }
  function p3(i5) {
    var r4 = i5.j;
    i5.j = void 0;
    if ("function" == typeof r4) {
      v3++;
      var n3 = o3;
      o3 = void 0;
      try {
        r4();
      } catch (t5) {
        i5.f &= -2;
        i5.f |= 8;
        g3(i5);
        throw t5;
      } finally {
        o3 = n3;
        t3();
      }
    }
  }
  function g3(i5) {
    for (var t5 = i5.s; void 0 !== t5; t5 = t5.n) t5.S.U(t5);
    i5.x = void 0;
    i5.s = void 0;
    p3(i5);
  }
  function S2(i5) {
    if (o3 !== this) throw new Error("Out-of-order effect");
    _3(this);
    o3 = i5;
    this.f &= -2;
    try {
      if (8 & this.f) g3(this);
    } finally {
      t3();
    }
  }
  function m3(i5, t5) {
    this.x = i5;
    this.j = void 0;
    this.s = void 0;
    this.u = void 0;
    this.f = 32;
    this.name = null == t5 ? void 0 : t5.name;
    if (n2) n2.push(this);
  }
  m3.prototype.c = function() {
    var i5 = this.S();
    try {
      if (8 & this.f) return;
      if (void 0 === this.x) return;
      var t5 = this.x();
      if ("function" == typeof t5) this.j = t5;
    } finally {
      i5();
    }
  };
  m3.prototype.S = function() {
    if (1 & this.f) throw new Error("Cycle detected");
    this.f |= 1;
    this.f &= -9;
    p3(this);
    b(this);
    v3++;
    var i5 = o3;
    o3 = this;
    return S2.bind(this, i5);
  };
  m3.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 2;
      this.u = h3;
      h3 = this;
    }
  };
  m3.prototype.d = function() {
    this.f |= 8;
    if (!(1 & this.f)) g3(this);
  };
  m3.prototype.dispose = function() {
    this.d();
  };
  function x3(i5, t5) {
    var r4 = new m3(i5, t5);
    try {
      r4.c();
    } catch (i6) {
      r4.d();
      throw i6;
    }
    var n3 = r4.d.bind(r4);
    n3[Symbol.dispose] = n3;
    return n3;
  }

  // node_modules/@preact/signals/dist/signals.module.js
  var h4;
  var d3;
  var p4;
  var m4 = "undefined" != typeof window && !!window.__PREACT_SIGNALS_DEVTOOLS__;
  var g4 = [];
  x3(function() {
    h4 = this.N;
  })();
  function b2(i5, n3) {
    n[i5] = n3.bind(null, n[i5] || function() {
    });
  }
  function y4(i5) {
    if (p4) {
      var n3 = p4;
      p4 = void 0;
      n3();
    }
    p4 = i5 && i5.S();
  }
  function w3(i5) {
    var n3 = this, r4 = i5.data, t5 = useSignal(r4);
    t5.name = "ReactiveDom";
    t5.value = r4;
    var e4 = A2(function() {
      var i6 = n3, r5 = n3.__v;
      while (r5 = r5.__) if (r5.__c) {
        r5.__c.__$f |= 4;
        break;
      }
      var o5 = O3(function() {
        var i7 = t5.value.value;
        return 0 === i7 ? 0 : true === i7 ? "" : i7 || "";
      }), e5 = O3(function() {
        return !Array.isArray(o5.value) && !r(o5.value);
      }), u5 = x3(function() {
        this.N = M;
        if (e5.value) {
          var n4 = o5.value;
          if (i6.__v && i6.__v.__e && 3 === i6.__v.__e.nodeType) i6.__v.__e.data = n4;
        }
      }), c5 = n3.__$u.d;
      n3.__$u.d = function() {
        u5();
        c5.call(this);
      };
      return [e5, o5];
    }, []), u4 = e4[0], c4 = e4[1];
    return u4.value ? c4.peek() : c4.value;
  }
  w3.displayName = "ReactiveTextNode";
  Object.defineProperties(l3.prototype, { constructor: { configurable: true, value: k($, null).constructor }, type: { configurable: true, value: w3 }, props: { configurable: true, get: function() {
    var i5 = this;
    return { data: { get value() {
      return i5.value;
    } } };
  } }, __b: { configurable: true, value: 1 } });
  b2("__b", function(i5, n3) {
    y4();
    d3 = void 0;
    if ("string" == typeof n3.type) {
      var r4, t5 = n3.props;
      for (var f5 in t5) if ("children" !== f5) {
        var o5 = t5[f5];
        if (o5 instanceof l3) {
          if (!r4) n3.__np = r4 = {};
          r4[f5] = o5;
          t5[f5] = o5.peek();
        }
      }
    }
    i5(n3);
  });
  b2("__r", function(i5, r4) {
    i5(r4);
    if (r4.type !== $) {
      y4();
      var t5, f5 = r4.__c;
      if (f5) {
        f5.__$f &= -2;
        if (void 0 === (t5 = f5.__$u)) f5.__$u = t5 = (function(i6, n3) {
          var r5;
          x3(function() {
            r5 = this;
          }, { name: n3 });
          r5.c = i6;
          return r5;
        })(/* @__PURE__ */ (function(i6) {
          return function() {
            var n3;
            if (m4) null == (n3 = this.y) || n3.call(this);
            i6.__$f |= 1;
            i6.setState({});
          };
        })(f5), "function" == typeof r4.type ? r4.type.displayName || r4.type.name : "");
      }
      d3 = f5;
      y4(t5);
    }
  });
  b2("__e", function(i5, n3, r4, t5) {
    y4();
    d3 = void 0;
    i5(n3, r4, t5);
  });
  b2("diffed", function(i5, n3) {
    y4();
    d3 = void 0;
    var r4;
    if ("string" == typeof n3.type && (r4 = n3.__e)) {
      var t5 = n3.__np, f5 = n3.props, o5 = r4.U;
      if (o5) for (var e4 in o5) {
        var u4 = o5[e4];
        if (!(void 0 === u4 || t5 && e4 in t5)) {
          u4.d();
          o5[e4] = void 0;
        }
      }
      if (t5) {
        if (!o5) {
          o5 = {};
          r4.U = o5;
        }
        for (var a5 in t5) {
          var c4 = o5[a5], v4 = t5[a5];
          if (void 0 === c4) {
            c4 = k3(r4, a5, v4, f5);
            o5[a5] = c4;
          } else c4.o(v4, f5);
        }
      }
    }
    i5(n3);
  });
  function k3(i5, n3, r4, t5) {
    var f5 = n3 in i5 && void 0 === i5.ownerSVGElement, o5 = y3(r4);
    return { o: function(i6, n4) {
      o5.value = i6;
      t5 = n4;
    }, d: x3(function() {
      this.N = M;
      var r5 = o5.value.value;
      if (t5[n3] !== r5) {
        t5[n3] = r5;
        if (f5) i5[n3] = r5;
        else if (null != r5 && (false !== r5 || "-" === n3[4])) i5.setAttribute(n3, r5);
        else i5.removeAttribute(n3);
      }
    }) };
  }
  b2("unmount", function(i5, n3) {
    if ("string" == typeof n3.type) {
      var r4 = n3.__e;
      if (r4) {
        var t5 = r4.U;
        if (t5) {
          r4.U = void 0;
          for (var f5 in t5) {
            var o5 = t5[f5];
            if (o5) o5.d();
          }
        }
      }
      var e4 = n3.__np;
      if (e4) {
        var u4 = n3.props;
        for (var a5 in e4) u4[a5] = e4[a5];
      }
      n3.__np = void 0;
    } else {
      var c4 = n3.__c;
      if (c4) {
        c4.__$f |= 8;
        var v4 = c4.__$u;
        if (v4) {
          c4.__$u = void 0;
          v4.d();
        }
      }
    }
    i5(n3);
  });
  b2("__h", function(i5, n3, r4, t5) {
    if (t5 < 3) n3.__$f |= 2;
    i5(n3, r4, t5);
  });
  x.prototype.shouldComponentUpdate = function(i5, n3) {
    if (this.__R) return true;
    var r4 = this.__$u, t5 = r4 && void 0 !== r4.s;
    for (var f5 in n3) return true;
    if (this.__f || "boolean" == typeof this.u && true === this.u) {
      var o5 = 2 & this.__$f;
      if (!(t5 || o5 || 4 & this.__$f)) return true;
      if (1 & this.__$f) return true;
    } else {
      if (!(t5 || 4 & this.__$f)) return true;
      if (3 & this.__$f) return true;
    }
    for (var e4 in i5) if ("__source" !== e4 && i5[e4] !== this.props[e4]) return true;
    for (var u4 in this.props) if (!(u4 in i5)) return true;
    return false;
  };
  function useSignal(i5, n3) {
    return A2(function() {
      return y3(i5, n3);
    }, []);
  }
  var A3 = function(i5) {
    queueMicrotask(function() {
      queueMicrotask(i5);
    });
  };
  function F2() {
    r3(function() {
      var i5;
      while (i5 = g4.shift()) h4.call(i5);
    });
  }
  function M() {
    if (1 === g4.push(this)) (n.requestAnimationFrame || A3)(F2);
  }

  // src/i18n/en.ts
  var en = {
    "app.tagline": "Account cleanup",
    "nav.wipe": "Cleanup",
    "nav.auto": "Automatic",
    "nav.package": "Data",
    "nav.stats": "Statistics",
    "nav.archive": "Archive",
    "nav.logs": "Log",
    "nav.settings": "Settings",
    "status.idle": "Ready",
    "status.running": "Running",
    "status.paused": "Paused",
    "status.stopping": "Stopping…",
    "status.finished": "Finished",
    "status.stopped": "Stopped",
    "status.incomplete": "Incomplete",
    "account.detecting": "Looking for your account…",
    "account.ok": "Logged in",
    "account.missing": "No account logged in",
    "account.missingHint": "Log in to Instagram in this tab: Uninstagram uses your session and never sees your password.",
    "account.as": "Logged in: {name}",
    "account.counts": "{followers} followers · {following} following",
    "cat.comments": "Comments",
    "cat.commentsDesc": "Comments you wrote, on every post and reel.",
    "cat.likes": "Likes",
    "cat.likesDesc": "Remove your likes from posts and reels.",
    "cat.dms": "Direct messages",
    "cat.dmsDesc": "Unsends your messages in the chosen conversation.",
    "cat.posts": "My posts",
    "cat.postsDesc": "Your posts and reels: archive them (hidden) or delete them.",
    "cat.postsArchive": "Archive my posts",
    "cat.saved": "Saved",
    "cat.savedDesc": "Empty your saved posts (and every collection).",
    "cat.following": "Following",
    "cat.followingDesc": "Unfollow accounts.",
    "cat.followers": "Followers",
    "cat.followersDesc": "Remove people from your followers.",
    "kind.photo": "Photo",
    "kind.video": "Video",
    "kind.carousel": "Carousel",
    "kind.reel": "Reel",
    "kind.text": "Text",
    "kind.link": "Link",
    "kind.media": "Media",
    "kind.voice": "Voice",
    "kind.other": "Other",
    "target.title": "What to clean",
    "target.beta": "beta",
    "target.all": "All",
    "target.dmWith": "Conversation with {name}",
    "target.dmOpen": "Open conversation",
    "target.dmClosed": "Open a conversation in Instagram (Messages) to target it.",
    "target.dmHowTitle": "How it works",
    "target.dmHow": "Uninstagram reads the whole conversation, keeps only the messages you sent, then unsends them one by one for everyone. Start with a preview. Once started you can browse Instagram, unless Uninstagram asks you to keep the conversation open. Keep the tab open.",
    "target.postAction": "For my posts",
    "target.postArchive": "Archive",
    "target.postDelete": "Delete",
    "target.postArchiveHint": "Archived posts disappear from your profile but can be restored (Profile → Archive).",
    "target.postDeleteHint": "Deleted posts go to “Recently deleted” for 30 days, then they are gone for good.",
    "target.followWarning": "Instagram strongly limits unfollowing: speed is lowered automatically and regular breaks are taken. Expect several days for thousands of accounts.",
    "presets.title": "Presets",
    "presets.saveCurrent": "Save",
    "presets.namePh": "Preset name",
    "presets.save": "OK",
    "presets.empty": "Save the current setup to reuse it in one click.",
    "presets.saved": "Preset “{name}” saved.",
    "presets.applied": "Preset “{name}” applied.",
    "presets.delete": "Delete this preset",
    "filters.title": "Filters",
    "filters.active": "{n} active",
    "filters.reset": "Reset",
    "filters.content": "Contains text",
    "filters.contentHint": "Comment, caption, message, or account name.",
    "filters.contentPh": "e.g. lol",
    "filters.pattern": "Regular expression",
    "filters.patternHint": "Advanced: /pattern/i",
    "filters.patternPh": "/^(ok|lol)$/i",
    "filters.patternInvalid": "Invalid expression: {error}",
    "filters.keep": "Accounts to keep",
    "filters.keepHint": "Never touched: their posts, your conversations with them, your follow.",
    "filters.only": "Only these accounts",
    "filters.onlyHint": "Leave empty for every account.",
    "filters.accountsPh": "@friend, @family…",
    "filters.accountsN": "{n} account(s)",
    "filters.unreadable": "Can’t be read: {list}. Type the name (@friend) or paste the profile link.",
    "filters.keepN": "{n} account(s) kept",
    "filters.onlyN": "only {n} account(s)",
    "filters.kinds": "Post type",
    "filters.kindsHint": "None = every type.",
    "filters.period": "Period",
    "filters.periodHint": "Post date (posts), save or follow date (data export).",
    "filters.periodActivity": "For comments and likes, Instagram applies the period itself: comment date, like date.",
    "filters.after": "After",
    "filters.before": "Before",
    "filters.olderThan": "Older than",
    "filters.nDays": "{n} days",
    "filters.relativeHint": "Recomputed at every run: ideal for automatic rules.",
    "filters.oldestFirst": "Start with the oldest",
    "filters.oldestFirstDesc": "Comments and likes: process your oldest activity first.",
    "filters.notFollowingBack": "Only those who don’t follow me",
    "filters.notFollowingBackDesc": "Loads your followers first to know who follows you back.",
    "filters.skipVerified": "Skip verified accounts",
    "preset.1d": "1 day",
    "preset.7d": "7 days",
    "preset.30d": "30 days",
    "preset.1y": "1 year",
    "preset.2y": "2 years",
    "action.preview": "Preview",
    "action.clean": "Clean",
    "action.cleanN": "Clean ({n})",
    "action.cleanSelection": "Clean selection ({n})",
    "action.pause": "Pause",
    "action.resume": "Resume",
    "action.stop": "Stop",
    "action.back": "Back",
    "action.newRun": "New cleanup",
    "action.details": "Details",
    "action.export": "Export",
    "action.copy": "Copy",
    "action.clear": "Clear",
    "action.cancel": "Cancel",
    "action.close": "Close",
    "action.ok": "Got it",
    "run.of": "{done} of {total}",
    "run.unknownTotal": "Total unknown for now",
    "run.eta": "left",
    "run.elapsed": "Elapsed",
    "run.done": "Cleaned",
    "run.matched": "Found",
    "run.failed": "Failed",
    "run.skipped": "Skipped",
    "run.speed": "Speed",
    "run.perMin": "{n}/min",
    "run.delay": "Delay",
    "run.rateLimits": "Limits",
    "run.jobs": "Tasks",
    "run.scanned": "{n} scanned",
    "run.reappeared": "{n} came back",
    "run.pass": "pass {n}",
    "run.recent": "Recently cleaned",
    "run.recentPreview": "Recently found",
    "run.waiting": "Waiting for the first items…",
    "run.cooldown": "Safety break until {time}",
    "run.cooldownHint": "Uninstagram takes regular breaks so Instagram’s protections don’t kick in. It resumes on its own.",
    "run.limited": "Instagram asks to slow down: resuming at {time}",
    "run.limitedHint": "Too many actions too fast, says Instagram. Leave the tab open: it goes on by itself, more slowly.",
    "run.limitedShort": "paused",
    "error.network": "Connection failed",
    "error.server": "Instagram is not answering properly",
    "error.drift": "Instagram has changed something",
    "error.refused": "Stopped: unable to go on",
    "why.closed": "the conversation is no longer open",
    "why.refusals": "Instagram refused {n} messages",
    "why.stuck": "the page no longer loads older messages",
    "why.noThread": "no conversation selected",
    "why.followsFirst": "your follows could not all be cleaned; your followers are kept, as they tell who follows you back",
    "error.rate": "Instagram asks to slow down",
    "error.forbidden": "Instagram refuses this action",
    "error.notfound": "Not found on Instagram",
    "error.fail": "Instagram answered with an error",
    "run.finishedTitle": "Cleanup finished",
    "run.incompleteTitle": "Cleanup incomplete",
    "run.stoppedTitle": "Cleanup stopped",
    "run.finishedBody": "{done} item(s) cleaned, {failed} failed.",
    "run.partial": "Instagram did not give everything: part of it was not read. Run it again to try to get the rest.",
    "run.nothingDone": "Nothing could be cleaned this time: {n} failed. The Log says why.",
    "run.previewTitle": "Preview ready",
    "run.previewBody": "{n} item(s) found.",
    "run.previewFailed": "The preview failed: nothing could be read",
    "run.previewIncomplete": "Preview incomplete",
    "run.previewStopped": "Preview stopped",
    "run.mine": "Your cleanup",
    "run.onScreen": "Keep the conversation open and visible",
    "run.onScreenHint": "Instagram does not answer the direct reading: Uninstagram goes through the page, more slowly. Don’t open another conversation, and keep this tab in front.",
    "job.pending": "Pending",
    "job.running": "Running",
    "job.done": "Done",
    "job.skipped": "Skipped",
    "job.failed": "Failed",
    "job.stopped": "Stopped",
    "halt.login": "Instagram session expired",
    "halt.loginHint": "Log back in to Instagram, then resume from the Cleanup tab.",
    "halt.checkpoint": "Instagram wants to verify it’s you",
    "halt.checkpointHint": "Open Instagram, confirm it’s you, then wait a few hours before resuming.",
    "halt.blocked": "Instagram temporarily blocked the action",
    "halt.blockedHint": "“Action blocked”: stop for today, then resume later with the “Careful” speed. Insisting makes the block last longer.",
    "halt.account": "Another account is logged in",
    "halt.accountHint": "You switched account, maybe in another tab. Nothing was touched on the new account. Reload the page before going on.",
    "results.title": "Preview",
    "results.hint": "Nothing was changed. Untick what you want to keep, then clean the selection.",
    "results.running": "Searching… you can already untick items.",
    "results.selected": "{n} of {total} selected",
    "results.empty": "Nothing matches.",
    "results.nothingRead": "Nothing could be read.",
    "results.stopped": "Preview stopped: the list is partial",
    "results.stoppedHint": "You only see what was found before it stopped.",
    "results.failed": "Failed: {label}",
    "results.more": "… and {n} more (export to see everything)",
    "results.open": "Open",
    "results.dmRead": "{mine} message(s) of yours out of {read} read.",
    "results.dmExact": "Exact preview",
    "results.dmPartial": "Incomplete preview: Instagram did not give the whole conversation",
    "results.dmStopped": "Preview stopped: only the most recent messages were read",
    "results.dmHidden": "{n} disappearing or view-once message(s) left alone.",
    "results.dmUnclear": "{n} message(s) of uncertain author left alone.",
    "session.found": "A cleanup was interrupted ({n} task(s) left).",
    "session.foundHint": "{what} · started on {date}. What you posted or liked since then won’t be touched.",
    "session.relisted": "Careful, {what}: the list will be read again in full, with what you added since then.",
    "session.resume": "Resume",
    "session.discard": "Forget",
    "session.dropped": "The selection was too large to be kept whole: {n} item(s) will not be resumed. Run a new preview to find them.",
    "session.gone": "Nothing left to resume: this cleanup was finished or forgotten in another tab.",
    "session.forgotten": "The interrupted cleanup is forgotten: this one takes its place.",
    "session.notSaved": "The browser’s storage is full: this cleanup can’t be resumed later.",
    "confirm.title": "Confirm cleanup",
    "confirm.count": "{count} item(s) will be cleaned.",
    "confirm.countUnknown": "Everything matching your filters will be cleaned.",
    "confirm.irreversible": "This can’t be undone: a deleted comment, a removed like or an unfollow can’t be restored.",
    "confirm.irreversibleDms": "This can’t be undone: an unsent message disappears for everyone and can’t be restored.",
    "confirm.irreversiblePosts": "This can’t be undone: deleted posts only stay 30 days in “Recently deleted”.",
    "confirm.archivedPosts": "Archived posts can be restored from Profile → Archive.",
    "confirm.archive": "Keep a copy in the local archive",
    "confirm.typeToConfirm": "Type the word below to confirm:",
    "confirm.word": "CLEAN",
    "confirm.otherExport": "Export of another account",
    "confirm.otherExportHint": "This export comes from @{owner}, but you are logged in as @{me}. This cleanup will apply to @{me}.",
    "confirm.unsureExport": "Check this export",
    "confirm.unsureExportHint": "This export comes from @{owner}. Instagram did not give the name of the account you are logged in to ({me}), so there is no way to check it is the same. This cleanup will apply to the account you are logged in to.",
    "confirm.relists": "{what}: Instagram does not say when you added them. The list will be read again in full, and what you added since the interruption will go too.",
    "confirm.forgets": "An interrupted cleanup is still waiting ({n} job(s) left). This one will take its place: resume the other one first if you want to finish it.",
    "toast.busy": "A cleanup is already running.",
    "toast.busyElsewhere": "A cleanup is already running in another Instagram tab.",
    "toast.noAccount": "Log in to Instagram first.",
    "toast.accountChanged": "The logged-in account has changed: check, then try again.",
    "toast.otherPreview": "This preview belongs to another account: run it again.",
    "toast.noTarget": "Pick at least one thing to clean.",
    "toast.openConversation": "Open the conversation to clean in Instagram.",
    "toast.badRegex": "The regular expression is invalid.",
    "toast.badAccounts": "One of the accounts in your filters can’t be read: fix it first.",
    "toast.nothingSelected": "Nothing to clean in the selection.",
    "toast.copied": "Copied.",
    "toast.resetDone": "Settings reset.",
    "auto.intro": "Automatic rules run a cleanup at regular intervals, as long as an Instagram tab is open. Perfect to keep only recent activity.",
    "auto.master": "Automatic rules enabled",
    "auto.masterDesc": "Switched off automatically if Instagram blocks an action.",
    "auto.rules": "My rules",
    "auto.empty": "No rules yet.",
    "auto.new": "New rule",
    "auto.fromCleanup": "Uses the setup of the Cleanup tab",
    "auto.editInCleanup": "Edit",
    "auto.target": "What",
    "auto.filters": "Filters",
    "auto.noFilter": "No filter",
    "auto.noDms": "Direct messages can’t be cleaned automatically (a conversation has to be chosen).",
    "auto.tipOlderThan": "Tip: use “Older than” in the filters to keep your recent activity.",
    "auto.name": "Name",
    "auto.namePh": "e.g. Monthly cleanup",
    "auto.defaultName": "Rule",
    "auto.frequency": "Frequency",
    "auto.hours": "every {n} h",
    "auto.days": "every {n} days",
    "auto.nTargets": "{n} categories",
    "auto.ack": "I understand this rule will clean, {every} and without asking again, everything that matches.",
    "auto.create": "Create rule",
    "auto.created": "Rule “{name}” created.",
    "auto.runNow": "Run",
    "auto.delete": "Delete rule",
    "auto.last": "Last run",
    "auto.never": "never",
    "auto.next": "Next",
    "auto.soon": "soon",
    "auto.paused": "Paused",
    "auto.switchedOff": "Instagram pushed back: automatic rules are off, turn them back on later yourself.",
    "auto.needsAccount": "Paused: switch it on again to link it to the logged-in account.",
    "auto.otherAccount": "Made for another account: it does not run on this one.",
    "auto.pausedByUpdate": "Your automatic rules have been paused since the update",
    "auto.pausedByUpdateHint": "A rule now belongs to a single account. Switch yours on again in the Automatic tab, logged in to the right account.",
    "auto.see": "See the rules",
    "auto.result": "{n} cleaned",
    "auto.resultFailed": "{n} cleaned, {f} failed",
    "auto.resultStopped": "stopped, {n} cleaned",
    "auto.running": "Rule “{name}”",
    "auto.done": "“{name}”: {n} item(s) cleaned.",
    "pkg.intro": "Import your Instagram data export to find likes, saved posts and follows the app no longer lists, and to see your statistics. Everything is read here, in your browser.",
    "pkg.howTo": "Get the export",
    "pkg.step1": "Accounts Center → Your information and permissions → Download your information.",
    "pkg.step2": "Pick “Some of your information”: Activity (likes, comments, saved, messages) and Connections.",
    "pkg.step3": "Format JSON, date range “All time”, low media quality (lighter).",
    "pkg.step4": "When the email arrives, download the .zip (or .zip parts) and pick it below.",
    "pkg.openAccountsCenter": "Open Accounts Center",
    "pkg.chooseZip": "Choose the .zip",
    "pkg.chooseFolder": "or an already extracted folder",
    "pkg.local": "The file never leaves your computer.",
    "pkg.parsing": "Reading the export…",
    "pkg.error": "Can’t read it: {error}",
    "pkg.nothingFound": "no Instagram file recognised (pick the JSON format export).",
    "pkg.loaded": "Export loaded · {files} files read",
    "pkg.change": "Change",
    "pkg.followers": "Followers",
    "pkg.messages": "Messages sent",
    "pkg.filtersNote": "The Cleanup tab filters apply here too (period, accounts to keep, “doesn’t follow me”…).",
    "pkg.noFollowers": "This export does not include your followers, so there is no telling who follows you. With “Only those who don’t follow me”, no account is listed.",
    "pkg.unlike": "Remove likes",
    "pkg.likesDesc": "Every liked post of the export, even those “Your activity” no longer shows.",
    "pkg.unsave": "Remove from saved",
    "pkg.savedDesc": "Every saved post of the export.",
    "pkg.unfollow": "Unfollow",
    "pkg.followingDesc": "Accounts you follow in the export (each name is looked up on Instagram before unfollowing).",
    "pkg.statsOnly": "Comments and messages of the export carry no usable id: they feed the statistics.",
    "pkg.selectedN": "{n} item(s) selected",
    "pkg.fromExport": "export",
    "stats.intro": "Computed locally from your export: nothing is sent anywhere.",
    "stats.noPackage": "Import your Instagram export in the Data tab to see your statistics.",
    "stats.load": "Import an export",
    "stats.messages": "Messages sent",
    "stats.conversations": "Conversations",
    "stats.since": "Since",
    "stats.record": "Record day",
    "stats.activeDays": "{n} active days",
    "stats.byMonth": "Activity per month",
    "stats.byHour": "By hour",
    "stats.byWeekday": "By day",
    "stats.weekdays": "M,T,W,T,F,S,S",
    "stats.weekdaysLong": "Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday",
    "stats.actionCount": "{n} action(s)",
    "stats.msgCount": "{n} message(s)",
    "stats.topConversations": "Your most active conversations",
    "stats.dmHint": "To clean a conversation, open it in Instagram and pick “Direct messages”.",
    "stats.topLiked": "Accounts you like the most",
    "stats.topCommented": "Where you comment the most",
    "stats.topEmojis": "Your emojis",
    "stats.topWords": "Your words",
    "stats.facts": "In short",
    "stats.avgLength": "{n} characters per message on average",
    "stats.nightOwl": "{p}% of your activity between midnight and 5 am",
    "stats.sharedSuffix": "shared: reels, posts, links",
    "stats.savedN": "{n} saved posts",
    "stats.follows": "{following} following · {followers} followers",
    "stats.notFollowingBack": "{n} don’t follow you back",
    "archive.desc": "Local copy of everything cleaned during this browsing session. Export it before closing the tab.",
    "archive.disabled": "The archive is turned off in the settings.",
    "archive.search": "Search…",
    "archive.count": "{n} item(s)",
    "archive.empty": "Nothing archived yet.",
    "archive.showMore": "Show more",
    "logs.autoscroll": "Auto-scroll",
    "logs.empty": "The log is empty.",
    "level.debug": "Details",
    "level.info": "Info",
    "level.success": "Success",
    "level.warn": "Warnings",
    "level.error": "Errors",
    "settings.account": "Account",
    "settings.accountDesc": "Uninstagram uses the session already open in this tab. It never reads your password and only talks to instagram.com.",
    "settings.redetect": "Refresh",
    "settings.speed": "Speed",
    "settings.listDelay": "Delay between pages",
    "settings.actionDelay": "Delay between actions",
    "settings.speedWarning": "Too fast: Instagram may temporarily block your account’s actions.",
    "settings.adaptive": "Adaptive speed",
    "settings.adaptiveDesc": "Slows down on its own when Instagram pushes back, then speeds up again.",
    "settings.maxAttempts": "Attempts per action",
    "settings.maxPasses": "Verification passes",
    "settings.maxPassesDesc": "Comments, likes and direct messages: how many tries for what comes back. Everything is read again after each try, and once more at the end.",
    "settings.cooldown": "Safety breaks",
    "settings.cooldownDesc": "A regular break avoids the “Action blocked” message. Recommended: every 100 to 200 actions. Direct messages have their own, shorter breaks: 30 s every 50 messages and 3 min every 250.",
    "settings.cooldownEvery": "Break every N actions",
    "settings.cooldownMinutes": "Break length",
    "settings.cooldownOff": "Without breaks, long cleanups are likely to get blocked.",
    "settings.safety": "Safety",
    "settings.confirm": "Ask for confirmation before cleaning",
    "settings.privacy": "Privacy mode",
    "settings.privacyDesc": "Blurs texts, names and pictures (handy when sharing your screen).",
    "settings.archive": "Local archive",
    "settings.archiveDesc": "Keeps a copy of what gets cleaned, exportable as HTML, JSON or CSV.",
    "settings.end": "When finished",
    "settings.notify": "Notification",
    "settings.notifyDesc": "A browser notification when it’s done.",
    "settings.sound": "Sound",
    "settings.general": "General",
    "settings.lang": "Language",
    "settings.theme": "Theme",
    "settings.fab": "Floating button",
    "settings.fabDesc": "The button at the bottom right of Instagram. The keyboard shortcut always works.",
    "settings.shortcutDesc": "Open / close Uninstagram",
    "settings.about": "About",
    "settings.madeBy": "Made by {author}",
    "settings.aboutDesc": "Open source, serverless, no tracking. The code is readable in the installed script.",
    "settings.tos": "Automating actions goes against Instagram’s terms. Use reasonable speeds: you remain responsible for your account.",
    "settings.reset": "Reset settings",
    "speed.safe": "Careful",
    "speed.balanced": "Balanced",
    "speed.fast": "Fast",
    "speed.custom": "Custom",
    "lang.auto": "Auto",
    "theme.auto": "Instagram",
    "theme.dark": "Dark",
    "theme.light": "Light",
    "log.ready": "{brand} v{version} ready — {shortcut} to open.",
    "log.loggedIn": "Logged in as {name}.",
    "log.noAccountName": "Account recognised by its id, Instagram did not give its name ({reason}).",
    "log.noAccountPicture": "Profile picture not found ({reason}).",
    "log.item": "{what} {who}: {text}",
    "log.paused": "Paused.",
    "log.resumed": "Resumed.",
    "log.rateLimited": "Instagram is slowing us down: waiting {seconds} s.",
    "log.retry": "Retrying ({reason}, attempt {attempt}) in {seconds} s.",
    "log.start": "Cleanup started ({jobs} task(s)).",
    "log.previewStart": "Preview started ({jobs} task(s)): nothing will be changed.",
    "log.jobStart": "{label} ({index}/{count})…",
    "log.jobDone": "{label}: {done} cleaned, {matched} found, {failed} failed, {skipped} skipped.",
    "log.jobFailed": "{label}: failed — {error}",
    "log.jobDrift": "{label}: Instagram changed something ({error}). Please report it on GitHub.",
    "log.halt.login": "Stopped: session expired ({error}).",
    "log.halt.checkpoint": "Stopped: Instagram wants to verify it’s you ({error}).",
    "log.halt.blocked": "Stopped: action blocked by Instagram ({error}).",
    "log.halt.account": "Stopped: another account is logged in ({error}).",
    "log.sessionTrimmed": "Selection too large to be kept whole: the last {n} items will not be resumed.",
    "log.sessionDropped": "{n} item(s) of the original selection were not processed (selection too large to be kept).",
    "log.sessionUnverified": "{n} item(s) cleaned before the interruption are too many to be checked again.",
    "log.listCut": "{label}: Instagram did not give the whole list ({n} items read).",
    "log.sessionNotSaved": "The browser’s storage is full: this cleanup can’t be resumed later.",
    "log.stopped": "Stopped.",
    "log.unexpected": "Unexpected error: {error}",
    "log.finished": "Finished: {done} cleaned, {failed} failed, {skipped} skipped.",
    "log.previewFinished": "Preview finished: {matched} found.",
    "log.rescan": "{label}: verification, pass {pass}.",
    "log.reappeared": "{label}: an item came back, trying again.",
    "log.unconfirmed": "{label}: {n} item(s) without a clear answer from Instagram, and the cleanup ended before they could be checked. They count as failed.",
    "log.stillThere": "Still there after checking: {what}",
    "log.listRetry": "List unavailable ({error}), attempt {attempt}.",
    "log.collecting": "{label}: {n} loaded…",
    "log.actionFailed": "Action failed on {n} item(s): {error}",
    "log.forbidden": "Refused by Instagram: {what}",
    "log.othersPosts": "{n} post(s) from other accounts, which you only co-authored, are left alone.",
    "log.verifiedKept": "Verified account, left alone: {what}",
    "log.itemFailed": "Failed: {what}",
    "log.cooldown": "Safety break of {time} after {n} actions.",
    "log.dmRead": "Conversation read: {read} message(s), {mine} of them yours. Left alone: {hidden} disappearing, {unclear} of uncertain author.",
    "log.dmIncomplete": "Instagram did not give the whole conversation ({n} messages read): run again to try to get the rest.",
    "log.dmUnchecked": "The last messages removed could not be checked again: if Instagram refused, one or two may still be there.",
    "log.dmPageMode": "Direct reading is not possible ({reason}): going through the screen, slower. Keep the conversation open and visible.",
    "log.dmNoUnsend": "According to Instagram, messages can’t be unsent in this conversation. Trying anyway, and stopping quickly if it refuses.",
    "log.dmRefused": "Message still there after the attempt: {reason}.",
    "log.dmNotProven": "Message skipped: nothing proves it is yours. Run a new preview.",
    "log.dmHidden": "Hidden tab: the on-screen reading waits for you to come back.",
    "log.dmCameBack": "An unsent message is back: Instagram refused it. It will count as failed.",
    "log.dmNotFound": "The page no longer loads older messages: stopped. Reload Instagram, then run a preview again.",
    "log.dmStopped": "{n} refusals in a row: stopping. Old messages (before about 2022) can sometimes only be unsent from the mobile app.",
    "log.dmMany": "{n} messages unsent in one go: Instagram sometimes blocks around 700. Waiting a day is safer.",
    "log.bulkFallback": "Bulk action unavailable ({error}): switching to one item at a time.",
    "log.loadingFollowers": "Loading your followers… ({n})",
    "log.followersLoaded": "{n} followers loaded.",
    "log.packageLoaded": "Export loaded: {likes} likes, {saved} saved, {following} following, {comments} comments.",
    "log.autoStart": "Automatic rule “{name}” started.",
    "log.rulesPaused": "Automatic rules paused by the update: switch them on again to link them to your account.",
    "log.rulesOff": "Automatic rules switched off after Instagram pushed back."
  };

  // src/i18n/fr.ts
  var fr = {
    "app.tagline": "Nettoyage de compte",
    "nav.wipe": "Nettoyage",
    "nav.auto": "Automatique",
    "nav.package": "Données",
    "nav.stats": "Statistiques",
    "nav.archive": "Archive",
    "nav.logs": "Journal",
    "nav.settings": "Paramètres",
    "status.idle": "Prêt",
    "status.running": "En cours",
    "status.paused": "En pause",
    "status.stopping": "Arrêt…",
    "status.finished": "Terminé",
    "status.stopped": "Arrêté",
    "status.incomplete": "Incomplet",
    "account.detecting": "Recherche du compte…",
    "account.ok": "Connecté",
    "account.missing": "Aucun compte connecté",
    "account.missingHint": "Connecte-toi à Instagram dans cet onglet : Uninstagram utilise ta session, sans jamais voir ton mot de passe.",
    "account.as": "Connecté : {name}",
    "account.counts": "{followers} abonnés · {following} abonnements",
    "cat.comments": "Commentaires",
    "cat.commentsDesc": "Les commentaires que tu as écrits, sur tous les posts et reels.",
    "cat.likes": "J’aime",
    "cat.likesDesc": "Retire tes j’aime des posts et reels.",
    "cat.dms": "Messages privés",
    "cat.dmsDesc": "Annule l’envoi de tes messages dans la conversation choisie.",
    "cat.posts": "Mes publications",
    "cat.postsDesc": "Tes posts et reels : les archiver (masqués) ou les supprimer.",
    "cat.postsArchive": "Archiver mes publications",
    "cat.saved": "Enregistrements",
    "cat.savedDesc": "Vide tes posts enregistrés (et toutes tes collections).",
    "cat.following": "Abonnements",
    "cat.followingDesc": "Se désabonner de comptes.",
    "cat.followers": "Abonnés",
    "cat.followersDesc": "Retirer des personnes de tes abonnés.",
    "kind.photo": "Photo",
    "kind.video": "Vidéo",
    "kind.carousel": "Carrousel",
    "kind.reel": "Reel",
    "kind.text": "Texte",
    "kind.link": "Lien",
    "kind.media": "Média",
    "kind.voice": "Vocal",
    "kind.other": "Autre",
    "target.title": "Quoi nettoyer",
    "target.beta": "bêta",
    "target.all": "Tout",
    "target.dmWith": "Conversation avec {name}",
    "target.dmOpen": "Conversation ouverte",
    "target.dmClosed": "Ouvre une conversation dans Instagram (Messages) pour la cibler.",
    "target.dmHowTitle": "Comment ça marche",
    "target.dmHow": "Uninstagram lit toute la conversation, garde uniquement les messages envoyés par toi, puis les retire un par un pour tout le monde. Commence par un aperçu. Une fois lancé, tu peux changer de page dans Instagram, sauf si Uninstagram te demande de garder la conversation ouverte. Garde l’onglet ouvert.",
    "target.postAction": "Pour mes publications",
    "target.postArchive": "Archiver",
    "target.postDelete": "Supprimer",
    "target.postArchiveHint": "Archivées, elles disparaissent de ton profil mais restent récupérables (Profil → Archive).",
    "target.postDeleteHint": "Supprimées, elles partent dans « Récemment supprimé » 30 jours, puis définitivement.",
    "target.followWarning": "Instagram limite fortement les désabonnements : la vitesse est automatiquement réduite et une pause est faite régulièrement. Compte plusieurs jours pour des milliers de comptes.",
    "presets.title": "Préréglages",
    "presets.saveCurrent": "Enregistrer",
    "presets.namePh": "Nom du préréglage",
    "presets.save": "OK",
    "presets.empty": "Enregistre la configuration actuelle pour la réutiliser en un clic.",
    "presets.saved": "Préréglage « {name} » enregistré.",
    "presets.applied": "Préréglage « {name} » appliqué.",
    "presets.delete": "Supprimer ce préréglage",
    "filters.title": "Filtres",
    "filters.active": "{n} actif(s)",
    "filters.reset": "Réinitialiser",
    "filters.content": "Contient le texte",
    "filters.contentHint": "Commentaire, légende, message, ou nom d’un compte.",
    "filters.contentPh": "ex. lol",
    "filters.pattern": "Expression régulière",
    "filters.patternHint": "Avancé : /motif/i",
    "filters.patternPh": "/^(ok|mdr)$/i",
    "filters.patternInvalid": "Expression invalide : {error}",
    "filters.keep": "Comptes épargnés",
    "filters.keepHint": "Jamais touchés : leurs posts, leurs conversations, ton abonnement à eux.",
    "filters.only": "Seulement ces comptes",
    "filters.onlyHint": "Laisse vide pour tous les comptes.",
    "filters.accountsPh": "@ami, @famille…",
    "filters.accountsN": "{n} compte(s)",
    "filters.unreadable": "Illisible : {list}. Écris le nom (@ami) ou colle le lien du profil.",
    "filters.keepN": "{n} compte(s) épargné(s)",
    "filters.onlyN": "seulement {n} compte(s)",
    "filters.kinds": "Type de publication",
    "filters.kindsHint": "Aucun = tous les types.",
    "filters.period": "Période",
    "filters.periodHint": "Date de publication (posts), d’enregistrement ou d’abonnement (données).",
    "filters.periodActivity": "Pour les commentaires et j’aime, la période est appliquée par Instagram : date du commentaire, date du j’aime.",
    "filters.after": "Après le",
    "filters.before": "Avant le",
    "filters.olderThan": "Plus vieux que",
    "filters.nDays": "{n} jours",
    "filters.relativeHint": "Recalculé à chaque lancement : idéal pour les règles automatiques.",
    "filters.oldestFirst": "Commencer par les plus anciens",
    "filters.oldestFirstDesc": "Commentaires et j’aime : traite d’abord ton activité la plus ancienne.",
    "filters.notFollowingBack": "Seulement ceux qui ne me suivent pas",
    "filters.notFollowingBackDesc": "Charge d’abord tes abonnés pour savoir qui te suit en retour.",
    "filters.skipVerified": "Ignorer les comptes certifiés",
    "preset.1d": "1 jour",
    "preset.7d": "7 jours",
    "preset.30d": "30 jours",
    "preset.1y": "1 an",
    "preset.2y": "2 ans",
    "action.preview": "Aperçu",
    "action.clean": "Nettoyer",
    "action.cleanN": "Nettoyer ({n})",
    "action.cleanSelection": "Nettoyer la sélection ({n})",
    "action.pause": "Pause",
    "action.resume": "Reprendre",
    "action.stop": "Arrêter",
    "action.back": "Retour",
    "action.newRun": "Nouveau nettoyage",
    "action.details": "Détails",
    "action.export": "Exporter",
    "action.copy": "Copier",
    "action.clear": "Effacer",
    "action.cancel": "Annuler",
    "action.close": "Fermer",
    "action.ok": "Compris",
    "run.of": "{done} sur {total}",
    "run.unknownTotal": "Total inconnu pour l’instant",
    "run.eta": "reste",
    "run.elapsed": "Durée",
    "run.done": "Nettoyés",
    "run.matched": "Trouvés",
    "run.failed": "Échecs",
    "run.skipped": "Ignorés",
    "run.speed": "Vitesse",
    "run.perMin": "{n}/min",
    "run.delay": "Délai",
    "run.rateLimits": "Limites",
    "run.jobs": "Tâches",
    "run.scanned": "{n} parcourus",
    "run.reappeared": "{n} revenus",
    "run.pass": "passe {n}",
    "run.recent": "Derniers nettoyés",
    "run.recentPreview": "Derniers trouvés",
    "run.waiting": "En attente des premiers éléments…",
    "run.cooldown": "Pause de sécurité jusqu’à {time}",
    "run.cooldownHint": "Uninstagram fait une pause régulière pour ne pas déclencher les protections d’Instagram. Ça reprend tout seul.",
    "run.limited": "Instagram demande de ralentir : reprise à {time}",
    "run.limitedHint": "Trop d’actions trop vite, d’après Instagram. Laisse l’onglet ouvert : ça repart tout seul, plus lentement.",
    "run.limitedShort": "en pause",
    "error.network": "Connexion impossible",
    "error.server": "Instagram ne répond pas correctement",
    "error.drift": "Instagram a changé quelque chose",
    "error.refused": "Arrêté : impossible de continuer",
    "why.closed": "la conversation n’est plus ouverte",
    "why.refusals": "Instagram a refusé {n} messages",
    "why.stuck": "la page ne charge plus les anciens messages",
    "why.noThread": "aucune conversation choisie",
    "why.followsFirst": "tes abonnements n’ont pas tous pu être nettoyés ; tes abonnés sont gardés, car ils disent qui te suit en retour",
    "error.rate": "Instagram demande de ralentir",
    "error.forbidden": "Instagram refuse cette action",
    "error.notfound": "Introuvable sur Instagram",
    "error.fail": "Instagram a répondu par une erreur",
    "run.finishedTitle": "Nettoyage terminé",
    "run.incompleteTitle": "Nettoyage incomplet",
    "run.stoppedTitle": "Nettoyage arrêté",
    "run.finishedBody": "{done} élément(s) nettoyé(s), {failed} échec(s).",
    "run.partial": "Instagram n’a pas tout donné : une partie n’a pas été lue. Relance pour tenter d’obtenir le reste.",
    "run.nothingDone": "Rien n’a pu être nettoyé cette fois : {n} échec(s). Le Journal dit pourquoi.",
    "run.previewTitle": "Aperçu prêt",
    "run.previewBody": "{n} élément(s) trouvé(s).",
    "run.previewFailed": "L’aperçu a échoué : rien n’a pu être lu",
    "run.previewIncomplete": "Aperçu incomplet",
    "run.previewStopped": "Aperçu arrêté",
    "run.mine": "Ton nettoyage",
    "run.onScreen": "Garde la conversation ouverte et visible",
    "run.onScreenHint": "Instagram ne répond pas à la lecture directe : Uninstagram passe par la page, plus lentement. Ne change pas de conversation, et laisse cet onglet au premier plan.",
    "job.pending": "En attente",
    "job.running": "En cours",
    "job.done": "Terminé",
    "job.skipped": "Ignoré",
    "job.failed": "Échec",
    "job.stopped": "Arrêté",
    "halt.login": "Session Instagram expirée",
    "halt.loginHint": "Reconnecte-toi à Instagram puis reprends le nettoyage depuis l’onglet Nettoyage.",
    "halt.checkpoint": "Instagram demande une vérification",
    "halt.checkpointHint": "Ouvre Instagram, confirme que c’est bien toi, puis attends quelques heures avant de reprendre.",
    "halt.blocked": "Instagram a bloqué l’action temporairement",
    "halt.blockedHint": "« Action bloquée » : arrête tout pour aujourd’hui, puis reprends plus tard avec la vitesse « Prudente ». Insister prolonge le blocage.",
    "halt.account": "Un autre compte est connecté",
    "halt.accountHint": "Tu as changé de compte, peut-être dans un autre onglet. Rien n’a été touché sur le nouveau compte. Recharge la page avant de continuer.",
    "results.title": "Aperçu",
    "results.hint": "Rien n’a été modifié. Décoche ce que tu veux garder, puis nettoie la sélection.",
    "results.running": "Recherche en cours… tu peux déjà décocher des éléments.",
    "results.selected": "{n} sélectionné(s) sur {total}",
    "results.empty": "Aucun élément ne correspond.",
    "results.nothingRead": "Rien n’a pu être lu.",
    "results.stopped": "Aperçu arrêté : la liste est partielle",
    "results.stoppedHint": "Tu ne vois que ce qui a été trouvé avant l’arrêt.",
    "results.failed": "Échec : {label}",
    "results.more": "… et {n} de plus (exporte pour tout voir)",
    "results.open": "Ouvrir",
    "results.dmRead": "{mine} message(s) à toi sur {read} lu(s).",
    "results.dmExact": "Aperçu exact",
    "results.dmPartial": "Aperçu incomplet : Instagram n’a pas donné toute la conversation",
    "results.dmStopped": "Aperçu arrêté : seuls les messages les plus récents ont été lus",
    "results.dmHidden": "{n} message(s) éphémère(s) ou à vue unique laissé(s) de côté.",
    "results.dmUnclear": "{n} message(s) d’auteur incertain laissé(s) de côté.",
    "session.found": "Un nettoyage a été interrompu ({n} tâche(s) restante(s)).",
    "session.foundHint": "{what} · lancé le {date}. Ce que tu as publié ou aimé depuis ne sera pas touché.",
    "session.relisted": "Attention, {what} : la liste sera relue en entier, avec ce que tu as ajouté depuis.",
    "session.resume": "Reprendre",
    "session.discard": "Oublier",
    "session.dropped": "La sélection était trop grande pour être gardée en entier : {n} élément(s) ne seront pas repris. Refais un aperçu pour les retrouver.",
    "session.gone": "Il n’y a plus rien à reprendre : ce nettoyage a été terminé ou oublié dans un autre onglet.",
    "session.forgotten": "Le nettoyage interrompu est oublié : celui-ci prend sa place.",
    "session.notSaved": "Le stockage du navigateur est plein : ce nettoyage ne pourra pas être repris.",
    "confirm.title": "Confirmer le nettoyage",
    "confirm.count": "{count} élément(s) vont être nettoyés.",
    "confirm.countUnknown": "Tout ce qui correspond à tes filtres va être nettoyé.",
    "confirm.irreversible": "C’est irréversible : un commentaire supprimé, un j’aime retiré ou un abonnement annulé ne peuvent pas être restaurés.",
    "confirm.irreversibleDms": "C’est irréversible : un message retiré disparaît pour tout le monde et ne peut pas être restauré.",
    "confirm.irreversiblePosts": "C’est irréversible : les publications supprimées ne restent que 30 jours dans « Récemment supprimé ».",
    "confirm.archivedPosts": "Les publications archivées restent récupérables dans Profil → Archive.",
    "confirm.archive": "Garder une copie dans l’archive locale",
    "confirm.typeToConfirm": "Tape le mot ci-dessous pour confirmer :",
    "confirm.word": "NETTOYER",
    "confirm.otherExport": "Export d’un autre compte",
    "confirm.otherExportHint": "Cet export vient de @{owner}, mais tu es connecté avec @{me}. Ce nettoyage s’appliquera à @{me}.",
    "confirm.unsureExport": "Export à vérifier",
    "confirm.unsureExportHint": "Cet export vient de @{owner}. Instagram n’a pas donné le nom du compte connecté ({me}) : impossible de vérifier que c’est le même. Ce nettoyage s’appliquera au compte connecté.",
    "confirm.relists": "{what} : Instagram ne dit pas quand tu les as ajoutés. La liste sera relue en entier, et ce que tu as ajouté depuis l’interruption partira aussi.",
    "confirm.forgets": "Un nettoyage interrompu attend encore ({n} tâche(s) restante(s)). Celui-ci prendra sa place : reprends l’autre d’abord si tu veux le finir.",
    "toast.busy": "Un nettoyage est déjà en cours.",
    "toast.busyElsewhere": "Un nettoyage est déjà en cours dans un autre onglet Instagram.",
    "toast.noAccount": "Connecte-toi à Instagram d’abord.",
    "toast.accountChanged": "Le compte connecté a changé : vérifie puis relance.",
    "toast.otherPreview": "Cet aperçu vient d’un autre compte : refais-le.",
    "toast.noTarget": "Choisis au moins une chose à nettoyer.",
    "toast.openConversation": "Ouvre la conversation à nettoyer dans Instagram.",
    "toast.badRegex": "L’expression régulière est invalide.",
    "toast.badAccounts": "Un des comptes indiqués dans les filtres est illisible : corrige-le d’abord.",
    "toast.nothingSelected": "Rien à nettoyer dans la sélection.",
    "toast.copied": "Copié.",
    "toast.resetDone": "Paramètres réinitialisés.",
    "auto.intro": "Les règles automatiques relancent un nettoyage à intervalle régulier, tant qu’un onglet Instagram est ouvert. Parfait pour ne garder que l’activité récente.",
    "auto.master": "Règles automatiques activées",
    "auto.masterDesc": "Désactivé automatiquement si Instagram bloque une action.",
    "auto.rules": "Mes règles",
    "auto.empty": "Aucune règle pour l’instant.",
    "auto.new": "Nouvelle règle",
    "auto.fromCleanup": "Reprend la configuration de l’onglet Nettoyage",
    "auto.editInCleanup": "Modifier",
    "auto.target": "Quoi",
    "auto.filters": "Filtres",
    "auto.noFilter": "Aucun filtre",
    "auto.noDms": "Les messages privés ne peuvent pas être nettoyés automatiquement (il faut choisir une conversation).",
    "auto.tipOlderThan": "Astuce : utilise « Plus vieux que » dans les filtres pour garder ton activité récente.",
    "auto.name": "Nom",
    "auto.namePh": "ex. Ménage mensuel",
    "auto.defaultName": "Règle",
    "auto.frequency": "Fréquence",
    "auto.hours": "toutes les {n} h",
    "auto.days": "tous les {n} jours",
    "auto.nTargets": "{n} catégories",
    "auto.ack": "Je comprends que cette règle nettoiera {every}, sans me redemander, tout ce qui correspond.",
    "auto.create": "Créer la règle",
    "auto.created": "Règle « {name} » créée.",
    "auto.runNow": "Lancer",
    "auto.delete": "Supprimer la règle",
    "auto.last": "Dernier passage",
    "auto.never": "jamais",
    "auto.next": "Prochain",
    "auto.soon": "bientôt",
    "auto.paused": "En pause",
    "auto.switchedOff": "Instagram a réagi : règles automatiques désactivées, à toi de les réactiver plus tard.",
    "auto.needsAccount": "Mise en pause : réactive-la pour la lier au compte connecté.",
    "auto.otherAccount": "Créée pour un autre compte : elle ne tourne pas sur celui-ci.",
    "auto.pausedByUpdate": "Tes règles automatiques sont en pause depuis la mise à jour",
    "auto.pausedByUpdateHint": "Une règle est maintenant liée à un seul compte. Réactive les tiennes dans l’onglet Automatique, en étant connecté au bon compte.",
    "auto.see": "Voir les règles",
    "auto.result": "{n} nettoyé(s)",
    "auto.resultFailed": "{n} nettoyé(s), {f} échec(s)",
    "auto.resultStopped": "arrêté, {n} nettoyé(s)",
    "auto.running": "Règle « {name} »",
    "auto.done": "« {name} » : {n} élément(s) nettoyé(s).",
    "pkg.intro": "Importe l’export de tes données Instagram pour retrouver des j’aime, enregistrements et abonnements que l’application ne liste plus, et pour voir tes statistiques. Tout est lu ici, dans ton navigateur.",
    "pkg.howTo": "Obtenir l’export",
    "pkg.step1": "Espace Comptes → Tes informations et autorisations → Télécharger tes informations.",
    "pkg.step2": "Choisis « Certaines de tes informations » : Activité (j’aime, commentaires, enregistrements, messages) et Relations.",
    "pkg.step3": "Format JSON, période « Depuis le début », qualité basse (plus léger).",
    "pkg.step4": "Quand l’e-mail arrive, télécharge le .zip (ou les .zip) et choisis-le ci-dessous.",
    "pkg.openAccountsCenter": "Ouvrir l’Espace Comptes",
    "pkg.chooseZip": "Choisir le .zip",
    "pkg.chooseFolder": "ou un dossier déjà décompressé",
    "pkg.local": "Le fichier ne quitte jamais ton ordinateur.",
    "pkg.parsing": "Lecture de l’export…",
    "pkg.error": "Lecture impossible : {error}",
    "pkg.nothingFound": "aucun fichier Instagram reconnu (choisis l’export au format JSON).",
    "pkg.loaded": "Export chargé · {files} fichiers lus",
    "pkg.change": "Changer",
    "pkg.followers": "Abonnés",
    "pkg.messages": "Messages envoyés",
    "pkg.filtersNote": "Les filtres de l’onglet Nettoyage s’appliquent ici aussi (période, comptes épargnés, « ne me suit pas »…).",
    "pkg.noFollowers": "Cet export ne contient pas tes abonnés : impossible de savoir qui te suit. Avec « Seulement ceux qui ne me suivent pas », aucun abonnement n’est proposé.",
    "pkg.unlike": "Retirer les j’aime",
    "pkg.likesDesc": "Tous les posts aimés de l’export, même ceux que « Ton activité » ne montre plus.",
    "pkg.unsave": "Retirer des enregistrements",
    "pkg.savedDesc": "Tous les posts enregistrés de l’export.",
    "pkg.unfollow": "Se désabonner",
    "pkg.followingDesc": "Les comptes suivis de l’export (le nom est retrouvé sur Instagram avant chaque désabonnement).",
    "pkg.statsOnly": "Commentaires et messages de l’export n’ont pas d’identifiant utilisable : ils servent aux statistiques.",
    "pkg.selectedN": "{n} élément(s) sélectionné(s)",
    "pkg.fromExport": "export",
    "stats.intro": "Calculé localement à partir de ton export : rien n’est envoyé nulle part.",
    "stats.noPackage": "Importe ton export Instagram dans l’onglet Données pour voir tes statistiques.",
    "stats.load": "Importer un export",
    "stats.messages": "Messages envoyés",
    "stats.conversations": "Conversations",
    "stats.since": "Depuis",
    "stats.record": "Jour record",
    "stats.activeDays": "{n} jours actifs",
    "stats.byMonth": "Activité par mois",
    "stats.byHour": "Par heure",
    "stats.byWeekday": "Par jour",
    "stats.weekdays": "L,M,M,J,V,S,D",
    "stats.weekdaysLong": "Lundi,Mardi,Mercredi,Jeudi,Vendredi,Samedi,Dimanche",
    "stats.actionCount": "{n} action(s)",
    "stats.msgCount": "{n} message(s)",
    "stats.topConversations": "Tes conversations les plus actives",
    "stats.dmHint": "Pour nettoyer une conversation, ouvre-la dans Instagram et choisis « Messages privés ».",
    "stats.topLiked": "Les comptes que tu aimes le plus",
    "stats.topCommented": "Là où tu commentes le plus",
    "stats.topEmojis": "Tes emojis",
    "stats.topWords": "Tes mots",
    "stats.facts": "En bref",
    "stats.avgLength": "{n} caractères par message en moyenne",
    "stats.nightOwl": "{p} % d’activité entre minuit et 5 h",
    "stats.sharedSuffix": "partagé(s) : reels, posts, liens",
    "stats.savedN": "{n} posts enregistrés",
    "stats.follows": "{following} abonnements · {followers} abonnés",
    "stats.notFollowingBack": "{n} ne te suivent pas en retour",
    "archive.desc": "Copie locale de tout ce qui a été nettoyé pendant cette session de navigation. Exporte-la avant de fermer l’onglet.",
    "archive.disabled": "L’archive est désactivée dans les paramètres.",
    "archive.search": "Rechercher…",
    "archive.count": "{n} élément(s)",
    "archive.empty": "Rien d’archivé pour l’instant.",
    "archive.showMore": "Afficher plus",
    "logs.autoscroll": "Défilement auto",
    "logs.empty": "Le journal est vide.",
    "level.debug": "Détails",
    "level.info": "Infos",
    "level.success": "Succès",
    "level.warn": "Alertes",
    "level.error": "Erreurs",
    "settings.account": "Compte",
    "settings.accountDesc": "Uninstagram utilise la session déjà ouverte dans cet onglet. Il ne lit jamais ton mot de passe et ne parle qu’à instagram.com.",
    "settings.redetect": "Actualiser",
    "settings.speed": "Vitesse",
    "settings.listDelay": "Délai entre deux pages",
    "settings.actionDelay": "Délai entre deux actions",
    "settings.speedWarning": "Trop rapide : Instagram risque de bloquer temporairement les actions de ton compte.",
    "settings.adaptive": "Vitesse adaptative",
    "settings.adaptiveDesc": "Ralentit tout seul quand Instagram freine, puis réaccélère.",
    "settings.maxAttempts": "Tentatives par action",
    "settings.maxPasses": "Passes de vérification",
    "settings.maxPassesDesc": "Commentaires, j’aime et messages privés : nombre d’essais pour ce qui reviendrait. Tout est relu après chaque essai, et une dernière fois à la fin.",
    "settings.cooldown": "Pauses de sécurité",
    "settings.cooldownDesc": "Une pause régulière évite le message « Action bloquée ». Recommandé : toutes les 100 à 200 actions. Les messages privés ont leurs propres pauses, plus courtes : 30 s tous les 50 messages et 3 min tous les 250.",
    "settings.cooldownEvery": "Pause toutes les N actions",
    "settings.cooldownMinutes": "Durée de la pause",
    "settings.cooldownOff": "Sans pause, les longs nettoyages ont de fortes chances d’être bloqués.",
    "settings.safety": "Sécurité",
    "settings.confirm": "Demander confirmation avant de nettoyer",
    "settings.privacy": "Mode discret",
    "settings.privacyDesc": "Floute les textes, noms et images (pratique en partage d’écran).",
    "settings.archive": "Archive locale",
    "settings.archiveDesc": "Garde une copie de ce qui est nettoyé, exportable en HTML, JSON ou CSV.",
    "settings.end": "Fin de nettoyage",
    "settings.notify": "Notification",
    "settings.notifyDesc": "Une notification du navigateur quand c’est fini.",
    "settings.sound": "Son",
    "settings.general": "Général",
    "settings.lang": "Langue",
    "settings.theme": "Thème",
    "settings.fab": "Bouton flottant",
    "settings.fabDesc": "Le bouton en bas à droite d’Instagram. Le raccourci clavier marche toujours.",
    "settings.shortcutDesc": "Ouvrir / fermer Uninstagram",
    "settings.about": "À propos",
    "settings.madeBy": "Fait par {author}",
    "settings.aboutDesc": "Open source, sans serveur, sans pistage. Le code est lisible dans le script installé.",
    "settings.tos": "Automatiser des actions va à l’encontre des conditions d’Instagram. Utilise des vitesses raisonnables : tu restes responsable de ton compte.",
    "settings.reset": "Réinitialiser les paramètres",
    "speed.safe": "Prudente",
    "speed.balanced": "Équilibrée",
    "speed.fast": "Rapide",
    "speed.custom": "Perso",
    "lang.auto": "Auto",
    "theme.auto": "Instagram",
    "theme.dark": "Sombre",
    "theme.light": "Clair",
    "log.ready": "{brand} v{version} prêt — {shortcut} pour ouvrir.",
    "log.loggedIn": "Connecté en tant que {name}.",
    "log.noAccountName": "Compte reconnu par son identifiant, Instagram n’a pas donné son nom ({reason}).",
    "log.noAccountPicture": "Photo de profil introuvable ({reason}).",
    "log.item": "{what} {who} : {text}",
    "log.paused": "En pause.",
    "log.resumed": "Reprise.",
    "log.rateLimited": "Instagram freine : attente de {seconds} s.",
    "log.retry": "Nouvelle tentative ({reason}, essai {attempt}) dans {seconds} s.",
    "log.start": "Nettoyage lancé ({jobs} tâche(s)).",
    "log.previewStart": "Aperçu lancé ({jobs} tâche(s)) : rien ne sera modifié.",
    "log.jobStart": "{label} ({index}/{count})…",
    "log.jobDone": "{label} : {done} nettoyé(s), {matched} trouvé(s), {failed} échec(s), {skipped} ignoré(s).",
    "log.jobFailed": "{label} : échec — {error}",
    "log.jobDrift": "{label} : Instagram a changé quelque chose ({error}). Signale-le sur GitHub.",
    "log.halt.login": "Arrêt : session expirée ({error}).",
    "log.halt.checkpoint": "Arrêt : Instagram demande une vérification ({error}).",
    "log.halt.blocked": "Arrêt : action bloquée par Instagram ({error}).",
    "log.halt.account": "Arrêt : un autre compte est connecté ({error}).",
    "log.sessionTrimmed": "Sélection trop grande pour être gardée en entier : les {n} derniers éléments ne seront pas repris.",
    "log.sessionDropped": "{n} élément(s) de la sélection d’origine n’ont pas été traités (sélection trop grande pour être gardée).",
    "log.sessionUnverified": "{n} élément(s) nettoyé(s) avant l’interruption sont trop nombreux pour être revérifiés.",
    "log.listCut": "{label} : Instagram n’a pas donné toute la liste ({n} éléments lus).",
    "log.sessionNotSaved": "Le stockage du navigateur est plein : ce nettoyage ne pourra pas être repris.",
    "log.stopped": "Arrêté.",
    "log.unexpected": "Erreur inattendue : {error}",
    "log.finished": "Terminé : {done} nettoyé(s), {failed} échec(s), {skipped} ignoré(s).",
    "log.previewFinished": "Aperçu terminé : {matched} trouvé(s).",
    "log.rescan": "{label} : vérification, passe {pass}.",
    "log.reappeared": "{label} : un élément est revenu, nouvel essai.",
    "log.unconfirmed": "{label} : {n} élément(s) sans réponse claire d’Instagram, et le nettoyage s’est arrêté avant de pouvoir vérifier. Ils sont comptés comme des échecs.",
    "log.stillThere": "Toujours là après vérification : {what}",
    "log.listRetry": "Liste indisponible ({error}), essai {attempt}.",
    "log.collecting": "{label} : {n} chargé(s)…",
    "log.actionFailed": "Action impossible sur {n} élément(s) : {error}",
    "log.forbidden": "Refusé par Instagram : {what}",
    "log.othersPosts": "{n} publication(s) d’autres comptes, que tu as seulement cosignées, sont laissées de côté.",
    "log.verifiedKept": "Compte certifié, laissé de côté : {what}",
    "log.itemFailed": "Échec : {what}",
    "log.cooldown": "Pause de sécurité de {time} après {n} actions.",
    "log.dmRead": "Conversation lue : {read} message(s), dont {mine} à toi. Laissés de côté : {hidden} éphémère(s), {unclear} d’auteur incertain.",
    "log.dmIncomplete": "Instagram n’a pas donné toute la conversation ({n} messages lus) : relance pour tenter d’obtenir la suite.",
    "log.dmUnchecked": "Les derniers messages retirés n’ont pas pu être revérifiés : si Instagram a refusé, il peut en rester un ou deux.",
    "log.dmPageMode": "Lecture directe impossible ({reason}) : passage par l’écran, plus lent. Garde la conversation ouverte et visible.",
    "log.dmNoUnsend": "D’après Instagram, cette conversation ne permet pas d’annuler l’envoi. J’essaie quand même, et je m’arrête vite si c’est refusé.",
    "log.dmRefused": "Message toujours là après l’essai : {reason}.",
    "log.dmNotProven": "Message ignoré : rien ne prouve qu’il est de toi. Refais un aperçu.",
    "log.dmHidden": "Onglet caché : la lecture à l’écran attend que tu y reviennes.",
    "log.dmCameBack": "Un message retiré est réapparu : Instagram l’a refusé. Il sera compté comme un échec.",
    "log.dmNotFound": "La page ne charge plus les anciens messages : arrêt. Recharge Instagram puis relance un aperçu.",
    "log.dmStopped": "{n} refus de suite : arrêt. Les vieux messages (avant 2022 environ) ne peuvent parfois être retirés que depuis l’application mobile.",
    "log.dmMany": "{n} messages retirés d’affilée : Instagram bloque parfois vers 700. Une pause d’un jour est plus sûre.",
    "log.bulkFallback": "Action groupée indisponible ({error}) : passage élément par élément.",
    "log.loadingFollowers": "Chargement de tes abonnés… ({n})",
    "log.followersLoaded": "{n} abonnés chargés.",
    "log.packageLoaded": "Export chargé : {likes} j’aime, {saved} enregistrements, {following} abonnements, {comments} commentaires.",
    "log.autoStart": "Règle automatique « {name} » lancée.",
    "log.rulesPaused": "Règles automatiques mises en pause par la mise à jour : réactive-les pour les lier à ton compte.",
    "log.rulesOff": "Règles automatiques désactivées après la réaction d’Instagram."
  };

  // src/i18n/index.ts
  var dictionaries = { fr, en };
  var currentLang = y3("fr");
  function t4(key, params) {
    const dict = dictionaries[currentLang.value];
    let text2 = dict[key] ?? fr[key] ?? key;
    if (params) {
      text2 = text2.replace(/\{(\w+)\}/g, (m5, k4) => params[k4] !== void 0 ? String(params[k4]) : m5);
    }
    return text2;
  }
  var fmt = (n3) => n3.toLocaleString(currentLang.value);
  function detectLang() {
    const lang = document.documentElement.lang || navigator.language || "en";
    return lang.toLowerCase().startsWith("fr") ? "fr" : "en";
  }

  // src/core/bloks.ts
  var isCall = (v4) => !!v4 && typeof v4 === "object" && typeof v4.fn === "string" && Array.isArray(v4.args);
  function parseBloksExpr(src) {
    let i5 = 0;
    const skip = () => {
      while (i5 < src.length && (src[i5] === " " || src[i5] === "," || src[i5] === "\n" || src[i5] === "	" || src[i5] === "\r")) i5++;
    };
    const str2 = () => {
      const start = i5++;
      while (i5 < src.length && src[i5] !== '"') {
        if (src[i5] === "\\") i5++;
        i5++;
      }
      i5++;
      const raw = src.slice(start, i5);
      try {
        return JSON.parse(raw);
      } catch {
        return raw.slice(1, -1);
      }
    };
    const word = () => {
      const start = i5;
      while (i5 < src.length && !/[\s,()"]/.test(src[i5])) i5++;
      if (i5 === start) {
        i5++;
        return null;
      }
      const w4 = src.slice(start, i5);
      if (/^-?\d+(\.\d+)?$/.test(w4)) {
        return Number.isSafeInteger(Number(w4)) || w4.includes(".") ? Number(w4) : w4;
      }
      if (w4 === "true") return true;
      if (w4 === "false") return false;
      if (w4 === "null") return null;
      return w4;
    };
    const expr = (depth) => {
      if (depth > 400) throw new Error("Bloks expression too deep");
      skip();
      if (src[i5] === "(") {
        i5++;
        skip();
        const head = word();
        const node = { fn: String(head ?? ""), args: [] };
        for (; ; ) {
          skip();
          if (i5 >= src.length) throw new Error("Unclosed Bloks expression");
          if (src[i5] === ")") {
            i5++;
            return node;
          }
          node.args.push(expr(depth + 1));
        }
      }
      if (src[i5] === '"') return str2();
      return word();
    };
    return expr(0);
  }
  function unwrapConst(v4) {
    let cur = v4;
    for (let n3 = 0; n3 < 4 && isCall(cur) && cur.args.length === 1; n3++) cur = cur.args[0];
    return isCall(cur) ? v4 : cur;
  }
  function asBloksMap(node) {
    if (!isCall(node) || node.args.length !== 2) return null;
    const [keys2, vals] = node.args;
    if (!isCall(keys2) || !isCall(vals) || keys2.fn !== vals.fn || keys2.fn === node.fn) return null;
    if (!keys2.args.length || keys2.args.length !== vals.args.length) return null;
    if (!keys2.args.every((k4) => typeof k4 === "string")) return null;
    const out = {};
    keys2.args.forEach((k4, idx) => {
      out[k4] = unwrapConst(vals.args[idx]);
    });
    return out;
  }
  function walkBloks(node, visit, depth = 0) {
    if (!isCall(node) || depth > 400) return;
    visit(node);
    for (const a5 of node.args) walkBloks(a5, visit, depth + 1);
  }
  function bloksStrings(value, needles, out = [], depth = 0) {
    if (depth > 200) return out;
    if (typeof value === "string") {
      if (value.charCodeAt(0) === 40 && needles.some((n3) => value.includes(n3))) out.push(value);
    } else if (Array.isArray(value)) {
      for (const v4 of value) bloksStrings(v4, needles, out, depth + 1);
    } else if (value && typeof value === "object") {
      for (const v4 of Object.values(value)) bloksStrings(v4, needles, out, depth + 1);
    }
    return out;
  }
  function readBloksAnswer(text2) {
    let json;
    try {
      json = JSON.parse(String(text2).replace(/^\s*for\s*\(;;\);/, ""));
    } catch {
      return { json: null, error: { code: "format", summary: "Not JSON", login: /<html|accounts\/login/i.test(text2) } };
    }
    if (json && typeof json === "object" && json.error) {
      const summary = String(json.errorSummary || json.errorDescription || `Error ${json.error}`);
      return { json, error: { code: json.error, summary, login: json.error === 1357001 || /log ?in/i.test(summary) } };
    }
    return { json };
  }
  function scanBloks(json, needles) {
    const maps = [];
    const calls = [];
    let unreadable2 = 0;
    for (const s5 of bloksStrings(json, needles)) {
      let tree;
      try {
        tree = parseBloksExpr(s5);
      } catch {
        unreadable2++;
        continue;
      }
      walkBloks(tree, (node) => {
        const m5 = asBloksMap(node);
        if (m5) {
          maps.push(m5);
          return;
        }
        const [first2, second] = node.args;
        if (typeof first2 === "string" && /^com\.instagram\.[\w.]+$/.test(first2) && second !== void 0) {
          const params = asBloksMap(second);
          if (params) calls.push({ appId: first2, params });
        }
      });
    }
    return { maps, calls, unreadable: unreadable2 };
  }
  function stringifyParams(params) {
    const out = {};
    for (const [k4, v4] of Object.entries(params)) out[k4] = v4 == null ? "" : typeof v4 === "object" ? JSON.stringify(v4) : String(v4);
    return out;
  }
  function findIdsAfter(json, appId) {
    for (const s5 of bloksStrings(json, [appId])) {
      const at = s5.indexOf(`"${appId}"`);
      if (at < 0) continue;
      const tail = s5.slice(at, at + 600);
      const nums = [...tail.matchAll(/\(\s*[\w.]+\s*,\s*(\d{6,12})\s*\)/g)].map((m5) => Number(m5[1]));
      if (nums.length >= 2) return nums;
    }
    return [];
  }

  // src/core/shortcode.ts
  var ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  var INDEX = new Map([...ALPHABET].map((c4, i5) => [c4, BigInt(i5)]));
  var isShortcode = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{5,}$/.test(value);
  function cleanShortcode(code) {
    const raw = code.trim();
    return raw.length > 28 ? raw.slice(0, -28) : raw;
  }
  function shortcodeToPk(code) {
    const clean = cleanShortcode(code);
    if (!isShortcode(clean) || clean.length > 12) return null;
    let n3 = 0n;
    for (const c4 of clean) {
      const v4 = INDEX.get(c4);
      if (v4 === void 0) return null;
      n3 = n3 * 64n + v4;
    }
    return n3 > 0n ? n3.toString() : null;
  }
  var mediaPk = (id2) => String(id2).split("_")[0];
  function shortcodeFromUrl(url) {
    const m5 = /instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([A-Za-z0-9_-]{5,})/i.exec(url) ?? /^\/(?:p|reels?|tv)\/([A-Za-z0-9_-]{5,})/.exec(url);
    return m5 ? m5[1] : null;
  }
  function usernameFromUrl(url) {
    const m5 = /instagram\.com\/(?:_u\/)?([A-Za-z0-9._]{1,30})\/?(?:[?#].*)?$/i.exec(url.trim());
    if (!m5) return null;
    const name = m5[1].toLowerCase();
    return RESERVED.has(name) ? null : name;
  }
  var RESERVED = /* @__PURE__ */ new Set([
    "p",
    "reel",
    "reels",
    "tv",
    "stories",
    "explore",
    "direct",
    "accounts",
    "your_activity",
    "about",
    "legal",
    "developer",
    "api",
    "graphql",
    "web",
    "challenge",
    "emails",
    "session",
    "privacy",
    "terms",
    "help"
  ]);

  // src/core/types.ts
  function mediaKindOf(m5) {
    if (m5.product_type === "clips") return "reel";
    if (m5.media_type === 8) return "carousel";
    if (m5.media_type === 2) return "video";
    if (m5.media_type === 1) return "photo";
    return "other";
  }

  // src/core/api.ts
  var IG_APP_ID = "936619743392459";
  var ASBD_ID = "359341";
  var IgApiError = class extends Error {
    constructor(kind, status, message, body, code, retryAfterMs) {
      super(message);
      this.kind = kind;
      this.status = status;
      this.body = body;
      this.code = code;
      this.retryAfterMs = retryAfterMs;
      this.name = "IgApiError";
    }
    kind;
    status;
    body;
    code;
    retryAfterMs;
  };
  var HALTS = ["login", "checkpoint", "account", "blocked"];
  var isFatal = (err2) => err2 instanceof IgApiError && HALTS.includes(err2.kind);
  var endsJob = (err2) => isFatal(err2) || err2 instanceof IgApiError && (err2.kind === "drift" || err2.kind === "refused" || err2.kind === "rate");
  var LOGIN_RE = /login_required|not.?logged|log ?in/i;
  var BLOCK_RE = /feedback_required|please wait a few minutes|action.?blocked|try again later|spam|restrict/i;
  var CHECKPOINT_RE = /checkpoint_required|challenge_required|consent_required/i;
  function classifyFailure(status, body) {
    const text2 = typeof body === "string" ? body : JSON.stringify(body ?? "");
    const msg = `${body?.message ?? ""} ${body?.error_type ?? ""} ${body?.feedback_title ?? ""}`;
    if (CHECKPOINT_RE.test(msg) || body?.checkpoint_url || body?.challenge) return "checkpoint";
    if (body?.spam || /feedback_required|please wait a few minutes/i.test(msg)) return "blocked";
    if (status === 401 || body?.require_login || LOGIN_RE.test(String(body?.message ?? ""))) return "login";
    if (BLOCK_RE.test(msg)) return "blocked";
    if (status === 429) return "rate";
    if (status === 404 || /not.?found|does not exist|media_not_found|deleted/i.test(msg)) return "notfound";
    if (status === 403) return /login/i.test(text2) ? "login" : "forbidden";
    if (status >= 500) return "server";
    return "fail";
  }
  var CODE = {
    login: [1357001],
    /** Page tokens out of date: the request was turned down before doing anything. */
    stale: [1357004, 1357054],
    rate: [1675004],
    blocked: [368, 1390008, 1404006, 1404078],
    /** Unknown document id, missing variable: the web app has moved on. */
    changed: [1675002, 1675012]
  };
  function graphFailure(json) {
    const first2 = Array.isArray(json?.errors) ? json.errors.find((e4) => e4 && typeof e4 === "object") : null;
    const top = json?.error !== void 0 && json?.error !== null && json.error !== false;
    const spam = json?.spam === true;
    if (!first2 && !top && !spam && json?.status !== "fail") return null;
    const code = Number(first2?.code ?? first2?.api_error_code ?? first2?.extensions?.code ?? (typeof json.error === "object" ? json.error?.code : json.error)) || void 0;
    const message = [first2?.message, first2?.summary, first2?.description, json.errorSummary, json.errorDescription, json.message].filter((x5) => typeof x5 === "string" && !!x5).join(" — ").slice(0, 300) || (code ? `code ${code}` : "GraphQL error");
    const is = (list) => code !== void 0 && list.includes(code);
    let kind = "fail";
    if (CHECKPOINT_RE.test(message)) kind = "checkpoint";
    else if (is(CODE.login) || /login_required|requires_reauth/i.test(message)) kind = "login";
    else if (is(CODE.stale)) kind = "stale";
    else if (is(CODE.rate) || /rate limit/i.test(message)) kind = "rate";
    else if (spam || is(CODE.blocked) || /feedback_required|action.?blocked|please wait a few minutes/i.test(message)) kind = "blocked";
    else if (is(CODE.changed)) kind = "drift";
    return { kind, code, message };
  }
  function bloksFailure(resp, answer) {
    const { error } = answer;
    const json = answer.json;
    if (!error && resp.ok && json?.status !== "fail") return null;
    const message = String(error?.summary || json?.message || `HTTP ${resp.status}`).slice(0, 300);
    const code = Number(error?.code);
    if (CODE.blocked.includes(code)) return { kind: "blocked", message };
    if (CODE.rate.includes(code)) return { kind: "rate", message };
    const kind = classifyFailure(resp.status, { ...json, message: `${json?.message ?? ""} ${error && error.code !== "format" ? error.summary : ""}`.trim() });
    if (kind === "blocked" || kind === "checkpoint") return { kind, message };
    if (error?.login || CODE.login.includes(code)) return { kind: "login", message };
    if (error?.code === "format" && kind !== "rate" && kind !== "login") return { kind: "drift", message };
    return { kind, message };
  }
  function parseGraph(raw) {
    const text2 = raw.replace(/^\s*for\s*\(;;\);/, "").trim();
    try {
      return JSON.parse(text2);
    } catch {
      const line = text2.split("\n", 1)[0];
      try {
        const first2 = JSON.parse(line);
        return first2 && typeof first2 === "object" ? first2 : void 0;
      } catch {
        return void 0;
      }
    }
  }
  var jazoest = (dtsg) => {
    let sum = 0;
    for (let i5 = 0; i5 < dtsg.length; i5++) sum += dtsg.charCodeAt(i5);
    return `2${sum}`;
  };
  var GRAPH_TIMEOUT = 2e4;
  var ACTION_TIMEOUT = 45e3;
  var READ_PAUSES = [6e4, 3 * 6e4, 10 * 6e4];
  var backoff = (attempt) => Math.min(12e4, 2e3 * 2 ** attempt);
  var APPS = {
    comments: {
      screen: "com.instagram.privacy.activity_center.comments_screen",
      next: "com.instagram.privacy.activity_center.comments_next",
      refresh: "com.instagram.privacy.activity_center.comments_refresh",
      action: "com.instagram.privacy.activity_center.comments_delete",
      defaults: [1038143070, 1038143071]
    },
    likes: {
      screen: "com.instagram.privacy.activity_center.liked_media_screen",
      next: "com.instagram.privacy.activity_center.liked_next",
      refresh: "com.instagram.privacy.activity_center.liked_refresh",
      action: "com.instagram.privacy.activity_center.liked_unlike",
      defaults: [338448940, 338448941]
    }
  };
  var isDefaultQuery = (q) => !q.oldestFirst && q.start === -1 && q.end === -1;
  function activityState(q) {
    return {
      main_order_state_value: !q.oldestFirst,
      main_attribute_order_state_value: q.oldestFirst ? "oldest_to_newest" : "newest_to_oldest",
      main_date_start_state_value: q.start,
      main_date_end_state_value: q.end,
      main_authors_state_value: "",
      main_filter_to_visible_on_facebook_value: false,
      main_includes_location_value: false,
      main_liked_privately_value: false,
      main_content_type_value: 0,
      main_content_types_value: "Posts, Reels",
      main_account_history_events_state_value: "",
      entrypoint: "",
      shared_user_id: "",
      main_filter_to_visible_from_facebook_value: false
    };
  }
  var s4 = (v4) => v4 === null || v4 === void 0 ? "" : typeof v4 === "object" ? "" : String(v4);
  var yes = (v4) => v4 === true || v4 === "true" || v4 === 1;
  var no = (v4) => v4 === false || v4 === "false" || v4 === 0;
  var UNITS = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5, y: 31536e6 };
  function parseRelativeAge(age, now = Date.now()) {
    const m5 = /^\s*(\d+)\s*([smhdwy])/i.exec(age);
    if (m5) return now - Number(m5[1]) * UNITS[m5[2].toLowerCase()];
    const d4 = Date.parse(age);
    return Number.isFinite(d4) ? d4 : null;
  }
  var safeUrl = (u4) => /^https:\/\//i.test(u4) ? u4 : null;
  function parseCommentRows(maps, now = Date.now()) {
    const posts = /* @__PURE__ */ new Map();
    for (const m5 of maps) {
      if (m5.comment_id !== void 0 || m5.post_id === void 0) continue;
      posts.set(s4(m5.post_id), { image: s4(m5.post_image_url), author: s4(m5.post_author_username) });
    }
    const out = [];
    for (const m5 of maps) {
      const id2 = s4(m5.comment_id);
      const postId = mediaPk(s4(m5.post_id));
      if (!/^\d+$/.test(id2) || !/^\d+$/.test(postId)) continue;
      if (no(m5.user_created_this_comment) || no(m5.should_include_checkbox) || no(m5.is_selectable)) continue;
      const code = s4(m5.post_media_code);
      const ctx = posts.get(s4(m5.post_id));
      out.push({
        key: id2,
        category: "comments",
        mediaId: postId,
        text: s4(m5.comment_text),
        owner: s4(m5.post_author_username) || ctx?.author || "",
        timestamp: parseRelativeAge(s4(m5.comment_time), now),
        approxTime: true,
        url: safeUrl(s4(m5.comment_url)) ?? (code ? `https://www.instagram.com/p/${code}/` : null),
        thumb: safeUrl(ctx?.image ?? ""),
        kind: null,
        flags: { ownMedia: yes(m5.is_self_media) }
      });
    }
    return out;
  }
  function parseLikeRows(maps) {
    const out = [];
    for (const m5 of maps) {
      const code = s4(m5.media_code);
      if (!/^[A-Za-z0-9_-]{5,}$/.test(code)) continue;
      if (no(m5.should_include_checkbox) || no(m5.is_selectable)) continue;
      const rawId = s4(m5.media_id);
      const pk = rawId ? mediaPk(rawId) : shortcodeToPk(code);
      if (!pk) continue;
      const label = s4(m5.accessibility_label);
      const author = /@([A-Za-z0-9._]{1,30})/.exec(label)?.[1] ?? s4(m5.media_owner_username);
      const shared = /shared (.+)$/i.exec(label);
      const sharedAt = shared ? Date.parse(shared[1]) : NaN;
      const reel = s4(m5.media_product_type) === "clips";
      out.push({
        key: rawId.includes("_") ? rawId : `${pk}_0`,
        category: "likes",
        mediaId: pk,
        text: label,
        owner: author,
        // The post's date: Your activity filters by like date server side.
        timestamp: Number.isFinite(sharedAt) ? sharedAt : null,
        approxTime: true,
        url: `https://www.instagram.com/${reel ? "reel" : "p"}/${code}/`,
        thumb: safeUrl(s4(m5.media_image_url)),
        kind: reel ? "reel" : mediaKindOf({ media_type: Number(m5.media_type) })
      });
    }
    return out;
  }
  var InstagramApi = class {
    constructor(cfg) {
      this.cfg = cfg;
      const send = cfg.fetch ?? ((input, init) => window.fetch(input, init));
      this.fetchImpl = async (input, init) => {
        const resp = await send(input, init);
        const date = Date.parse(resp.headers.get("date") ?? "");
        if (date) this.openedAt = Math.max(this.openedAt ?? -Infinity, date - performance.now());
        return resp;
      };
      this.sleep = cfg.sleep ?? sleep;
      this.now = cfg.now ?? Date.now;
    }
    cfg;
    stats = { requests: 0, rateLimits: 0, rateLimitedMs: 0, lastPing: 0, avgPing: 0 };
    fetchImpl;
    sleep;
    now;
    reqCounter = 0;
    /** Instagram's time when the page was opened. Kept against the page's own clock, which nobody corrects. */
    openedAt = null;
    /** How far ahead of this computer Instagram's clock is: its dates are compared with the time of your click. */
    get clockGap() {
      return this.openedAt === null ? 0 : this.openedAt + performance.now() - this.now();
    }
    set hooks(h5) {
      this.cfg.hooks = h5;
    }
    url(path, query) {
      const params = new URLSearchParams();
      if (query) {
        for (const [k4, v4] of Object.entries(query)) if (v4 !== void 0) params.append(k4, String(v4));
      }
      const qs = params.toString();
      return `${this.cfg.baseUrl ?? ""}${path}${qs ? `${path.includes("?") ? "&" : "?"}${qs}` : ""}`;
    }
    recordPing(ms) {
      this.stats.lastPing = ms;
      this.stats.avgPing = this.stats.avgPing ? Math.round(this.stats.avgPing * 0.85 + ms * 0.15) : ms;
    }
    /** fetch with retries on network errors, 5xx and 429. Returns the final response and its body. */
    async send(route, url, init, signal, { maxRetries = 3, maxRateLimits = 6, tolerate5xx = false, action = false }) {
      let failures = 0;
      let limits = 0;
      for (; ; ) {
        throwIfAborted(signal);
        const started = this.now();
        let resp;
        let text2;
        try {
          if (action) ({ resp, text: text2 } = await this.fetchText(url, init, void 0, ACTION_TIMEOUT));
          else {
            resp = await this.fetchImpl(url, { ...init, credentials: "include", signal });
            text2 = await resp.text();
            this.stats.requests++;
            this.recordPing(this.now() - started);
          }
        } catch (err2) {
          if (isAbortError(err2) || signal?.aborted) throw err2;
          if (++failures > maxRetries) throw err2 instanceof IgApiError ? err2 : new IgApiError("network", 0, `Network error: ${err2.message}`);
          const wait = backoff(failures);
          this.cfg.hooks?.onRetry?.("network", failures, wait);
          await this.hold(wait, signal);
          continue;
        }
        if (resp.status === 429) {
          if (++limits > maxRateLimits) throw new IgApiError("rate", 429, "Rate limited too many times in a row");
          const retryAfter = Number(resp.headers.get("retry-after"));
          const waitMs = retryAfter > 0 ? retryAfter * 1e3 + 500 : Math.min(15 * 6e4, 6e4 * 2 ** (limits - 1));
          this.stats.rateLimits++;
          this.stats.rateLimitedMs += waitMs;
          this.cfg.hooks?.onRateLimit?.({ waitMs, route });
          await this.hold(waitMs, signal);
          continue;
        }
        if (resp.status >= 500 && !tolerate5xx) {
          if (++failures > maxRetries) throw new IgApiError("server", resp.status, `Server error ${resp.status}`);
          const wait = backoff(failures);
          this.cfg.hooks?.onRetry?.(`HTTP ${resp.status}`, failures, wait);
          await this.hold(wait, signal);
          continue;
        }
        return { resp, text: text2 };
      }
    }
    /** Waits before sending again. Minutes may go by: the user may have paused, or switched account meanwhile. */
    async hold(ms, signal) {
      await this.sleep(ms, signal);
      await this.cfg.gate?.();
    }
    // ---- REST --------------------------------------------------------------------------
    async rest(method, path, opts = {}) {
      const csrf = this.cfg.getCsrf();
      const headers = {
        Accept: "*/*",
        "X-IG-App-ID": IG_APP_ID,
        "X-ASBD-ID": ASBD_ID,
        "X-Requested-With": "XMLHttpRequest",
        "X-IG-WWW-Claim": this.cfg.getClaim?.() || "0"
      };
      if (csrf) headers["X-CSRFToken"] = csrf;
      let body;
      if (method === "POST") {
        headers["Content-Type"] = "application/x-www-form-urlencoded";
        body = new URLSearchParams(opts.form ?? {}).toString();
      }
      const route = `${method} ${path.replace(/\d{5,}/g, ":id")}`;
      const { resp, text: text2 } = await this.send(route, this.url(path, opts.query), { method, headers, body }, opts.signal, {
        maxRetries: opts.maxRetries,
        maxRateLimits: opts.maxRateLimits,
        action: method === "POST"
      });
      if (/\/accounts\/login|\/challenge\//.test(resp.url)) {
        throw new IgApiError(/challenge/.test(resp.url) ? "checkpoint" : "login", resp.status, "Redirected to login");
      }
      let json = null;
      try {
        json = text2 ? JSON.parse(text2) : {};
      } catch {
        const kind = /"viewerId":null|accounts\/login/.test(text2) ? "login" : resp.status === 404 ? "notfound" : "drift";
        throw new IgApiError(kind, resp.status, `Unexpected ${resp.headers.get("content-type") ?? "answer"} (HTTP ${resp.status})`);
      }
      if (!resp.ok || json?.status === "fail") {
        const kind = classifyFailure(resp.status, json);
        throw new IgApiError(kind, resp.status, String(json?.message || json?.feedback_message || `HTTP ${resp.status}`), json);
      }
      return json;
    }
    // ---- Bloks -----------------------------------------------------------------------------
    /** One call to /async/wbloks/fetch/. `uncertain` is true when the server answered 5xx (actions may still have run). */
    async bloks(appId, type, params, signal, opts = {}) {
      for (let attempt = 0; ; attempt++) {
        const tokens = await this.cfg.getBloksTokens(attempt > 0, signal);
        await this.cfg.gate?.();
        const form = new URLSearchParams({
          ...tokens.extra ?? {},
          __d: "www",
          __user: "0",
          __a: "1",
          __req: (++this.reqCounter).toString(36),
          __comet_req: "7",
          __crn: "comet.igweb.PolarisYourActivityInteractionsRoute",
          fb_dtsg: tokens.dtsg,
          jazoest: jazoest(tokens.dtsg),
          lsd: tokens.lsd,
          params: JSON.stringify(params)
        });
        const url = this.url("/async/wbloks/fetch/", { appid: appId, type, __bkv: tokens.bkv });
        const { resp, text: text2 } = await this.send(`BLOKS ${appId}`, url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded", "X-FB-LSD": tokens.lsd, "X-ASBD-ID": ASBD_ID },
          body: form.toString()
        }, signal, { tolerate5xx: opts.action, action: opts.action });
        if (/\/accounts\/login/.test(resp.url)) throw new IgApiError("login", resp.status, "Redirected to login");
        if (resp.status >= 500) return { json: null, uncertain: true };
        const answer = readBloksAnswer(text2);
        const failure = bloksFailure(resp, answer);
        if (!failure) return { json: answer.json, uncertain: false };
        const { kind, message } = failure;
        const stop2 = kind === "blocked" || kind === "checkpoint" || kind === "login" || kind === "rate";
        if (attempt === 0 && !stop2 && answer.error?.code !== "format") continue;
        throw new IgApiError(kind === "fail" ? "drift" : kind, resp.status, message, answer.json);
      }
    }
    /** One page of Your activity (comments or likes). */
    async activityPage(kind, next, query, ids, signal) {
      const app = APPS[kind];
      let res;
      if (next) res = await this.bloks(app.next, "action", next, signal);
      else if (isDefaultQuery(query)) res = await this.bloks(app.screen, "app", {}, signal);
      else {
        const [container, element] = ids.length >= 2 ? ids : app.defaults;
        res = await this.bloks(app.refresh, "action", {
          content_container_id: container,
          content_element_id: element,
          content_spinner_id: element + 1,
          ...activityState(query)
        }, signal);
      }
      const json = res.json;
      const rowKey = kind === "comments" ? "comment_id" : "media_code";
      const scan2 = scanBloks(json, [rowKey, app.next, "post_id"]);
      const items = kind === "comments" ? parseCommentRows(scan2.maps, this.now()) : parseLikeRows(scan2.maps);
      const nextCall = scan2.calls.find((c4) => c4.appId === app.next);
      const foundIds = findIdsAfter(json, app.action);
      const fromNext = nextCall ? [Number(s4(nextCall.params.container_id)), Number(s4(nextCall.params.element_id))].filter((n3) => n3 > 0) : [];
      const rowsSeen = scan2.maps.filter((m5) => m5[rowKey] !== void 0).length;
      return {
        items,
        next: nextCall ? stringifyParams(nextCall.params) : null,
        ids: foundIds.length >= 2 ? foundIds.slice(0, 2) : fromNext.length === 2 ? fromNext : ids,
        // Even an empty screen is drawn by some expression: without any, this is not the list.
        unreadable: scan2.unreadable + Math.max(0, rowsSeen - items.length - skippedRows(scan2.maps, rowKey)) + (bloksStrings(json, [""]).length ? 0 : 1)
      };
    }
    /** The Your activity bulk action: delete comments / unlike posts. */
    async activityAction(kind, items, query, ids, signal) {
      const app = APPS[kind];
      const [container, element] = ids.length >= 2 ? ids : app.defaults;
      const keys2 = items.map((it) => kind === "comments" ? `${it.mediaId}:${it.key}` : it.key);
      return this.bloks(app.action, "action", {
        content_container_id: container,
        content_element_id: element,
        content_spinner_id: element + 1,
        ...activityState(query),
        items_for_action: keys2.join(","),
        number_of_items: keys2.length
      }, signal, { action: true });
    }
    // ---- GraphQL ---------------------------------------------------------------------------
    /** Version of each operation that answered last. */
    goodDocuments = /* @__PURE__ */ new Map();
    documentsFor(op) {
      const list = [];
      const add = (d4) => {
        if (d4 && !list.some((x5) => x5.docId === d4.docId)) list.push(d4);
      };
      const page = this.cfg.pageDocument?.(op.name);
      const live = page && /^\d+$/.test(page.docId) ? { docId: page.docId, flags: page.flags ?? op.documents[0]?.flags ?? {} } : null;
      add(this.goodDocuments.get(op.name));
      if (!op.mutation) add(live);
      op.documents.forEach(add);
      add(live);
      return list;
    }
    /**
     * Runs one operation of the web app and returns `data[op.root]` (null when the answer has none).
     * Reads are retried and wait out rate limits. Mutations are sent once: the caller decides.
     */
    /** `waits` stops the pauses between two tries, when the request itself must go to its end. */
    async graphql(op, variables, signal, waits = signal) {
      let last;
      for (const doc of this.documentsFor(op)) {
        try {
          const data = await (op.mutation ? this.graphOnce(op, doc, variables, signal) : this.graphRead(op, doc, variables, signal, waits));
          this.goodDocuments.set(op.name, doc);
          return data;
        } catch (err2) {
          if (!(err2 instanceof IgApiError) || err2.kind !== "drift") throw err2;
          if (op.mutation && !CODE.changed.includes(err2.code ?? 0)) throw err2;
          last = err2;
        }
      }
      throw last ?? new IgApiError("drift", 0, `${op.name}: no known version`);
    }
    async graphRead(op, doc, variables, signal, waits = signal) {
      let failures = 0;
      let limits = 0;
      let retried = false;
      for (; ; ) {
        try {
          return await this.graphOnce(op, doc, variables, signal);
        } catch (err2) {
          if (!(err2 instanceof IgApiError)) throw err2;
          if (err2.kind === "rate") {
            if (limits >= READ_PAUSES.length) throw new IgApiError("blocked", 429, err2.message, void 0, err2.code);
            await this.limitPause(err2.retryAfterMs ?? READ_PAUSES[limits], op.name, waits);
            limits++;
          } else if ((err2.kind === "network" || err2.kind === "server") && failures < 3) {
            const wait = backoff(++failures);
            this.cfg.hooks?.onRetry?.(err2.kind === "network" ? "network" : `HTTP ${err2.status}`, failures, wait);
            await this.hold(wait, waits);
          } else if (err2.kind === "fail" && !retried) {
            retried = true;
            await this.hold(2e3, waits);
          } else throw err2;
        }
      }
    }
    /** Waits after a "slow down" answer, and tells the run about it. */
    async limitPause(waitMs, route, signal) {
      this.stats.rateLimits++;
      this.stats.rateLimitedMs += waitMs;
      this.cfg.hooks?.onRateLimit?.({ waitMs, route });
      await this.hold(waitMs, signal);
    }
    /** One request. Only repeated when Instagram refused the page tokens, which means nothing was done. */
    async graphOnce(op, doc, variables, signal) {
      if (!this.cfg.getGraphTokens) throw new IgApiError("drift", 0, "GraphQL is not available here");
      let refused = null;
      for (; ; ) {
        const tokens = await this.cfg.getGraphTokens(refused, signal);
        throwIfAborted(signal);
        if (refused !== null) await this.cfg.gate?.();
        const form = new URLSearchParams({
          ...tokens.extra ?? {},
          __d: "www",
          __user: "0",
          __a: "1",
          __req: (++this.reqCounter).toString(36),
          __comet_req: "7",
          fb_dtsg: tokens.dtsg,
          jazoest: jazoest(tokens.dtsg),
          ...tokens.lsd ? { lsd: tokens.lsd } : {},
          fb_api_caller_class: "RelayModern",
          fb_api_req_friendly_name: op.name,
          server_timestamps: "true",
          variables: JSON.stringify({ ...variables, ...doc.flags }),
          doc_id: doc.docId
        });
        const headers = {
          "Content-Type": "application/x-www-form-urlencoded",
          "X-FB-Friendly-Name": op.name,
          "X-IG-App-ID": IG_APP_ID,
          "X-ASBD-ID": ASBD_ID
        };
        if (tokens.lsd) headers["X-FB-LSD"] = tokens.lsd;
        const csrf = this.cfg.getCsrf();
        if (csrf) headers["X-CSRFToken"] = csrf;
        const { resp, text: text2 } = await this.fetchText(this.url("/api/graphql"), { method: "POST", headers, body: form.toString() }, signal);
        if (/\/accounts\/login/.test(resp.url)) throw new IgApiError("login", resp.status, "Redirected to login");
        if (/\/(challenge|checkpoint)\//.test(resp.url)) throw new IgApiError("checkpoint", resp.status, "Redirected to a security check");
        if (resp.status === 429) {
          const after = Number(resp.headers.get("retry-after"));
          throw new IgApiError("rate", 429, "Rate limit (HTTP 429)", void 0, void 0, after > 0 ? after * 1e3 + 500 : void 0);
        }
        if (resp.status >= 500) throw new IgApiError("server", resp.status, `Server error ${resp.status}`);
        const json = parseGraph(text2);
        const failure = json === void 0 ? { kind: "stale", code: void 0, message: "Page tokens refused" } : graphFailure(json);
        const data = json?.data?.[op.root];
        if (failure?.kind === "blocked") throw new IgApiError("blocked", resp.status, failure.message, void 0, failure.code);
        if (resp.status === 401 || json?.require_login) throw new IgApiError("login", resp.status, failure?.message ?? "Logged out");
        if (!failure && !resp.ok) throw new IgApiError("fail", resp.status, `HTTP ${resp.status}`);
        if (!failure) return data ?? null;
        if (failure.kind === "stale") {
          if (refused === null) {
            refused = tokens.dtsg;
            continue;
          }
          throw new IgApiError("drift", resp.status, `${failure.message}: reload the page`, void 0, failure.code);
        }
        if (!op.mutation && failure.kind === "fail" && data !== null && data !== void 0) return data;
        throw new IgApiError(failure.kind, resp.status, failure.message, void 0, failure.code);
      }
    }
    /** fetch + body under one time limit; a timeout is a network error, not a user abort. */
    async fetchText(url, init, signal, limit = GRAPH_TIMEOUT) {
      throwIfAborted(signal);
      const inner = new AbortController();
      const abort = () => inner.abort();
      signal?.addEventListener("abort", abort, { once: true });
      const timer = setTimeout(abort, limit);
      const started = this.now();
      try {
        const resp = await this.fetchImpl(url, { ...init, credentials: "include", signal: inner.signal });
        const text2 = await resp.text();
        this.stats.requests++;
        this.recordPing(this.now() - started);
        return { resp, text: text2 };
      } catch (err2) {
        if (signal?.aborted) throw new AbortedError();
        throw new IgApiError("network", 0, inner.signal.aborted ? "No answer in time" : `Network error: ${err2.message}`);
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", abort);
      }
    }
    // ---- account ---------------------------------------------------------------------------
    /**
     * Name of the logged-in account, for when the page itself does not tell (see platform/session).
     * One try, no waiting. This form also holds private details (email, phone): only the name is read.
     */
    async accountFormName(userId, signal) {
      const res = await this.rest("GET", "/api/v1/accounts/edit/web_form_data/", { signal, maxRetries: 0, maxRateLimits: 0 });
      const form = res?.form_data;
      if (!form?.username) throw new IgApiError("drift", 200, "No account name in the answer");
      return { pk: userId, username: String(form.username), full_name: form.first_name || void 0 };
    }
    async userByUsername(username, signal) {
      const res = await this.rest("GET", "/api/v1/users/web_profile_info/", { query: { username }, signal, maxRetries: 1 });
      const u4 = res?.data?.user;
      if (!u4?.id) throw new IgApiError("notfound", 404, `Unknown user ${username}`);
      return {
        pk: String(u4.id),
        username: u4.username,
        full_name: u4.full_name,
        profile_pic_url: u4.profile_pic_url,
        is_private: u4.is_private,
        is_verified: u4.is_verified,
        follower_count: u4.edge_followed_by?.count,
        following_count: u4.edge_follow?.count
      };
    }
    // ---- lists -----------------------------------------------------------------------------
    following(userId, maxId, signal) {
      return this.rest(
        "GET",
        `/api/v1/friendships/${userId}/following/`,
        { query: { count: 50, max_id: maxId }, signal }
      );
    }
    followers(userId, maxId, signal) {
      return this.rest(
        "GET",
        `/api/v1/friendships/${userId}/followers/`,
        { query: { count: 50, max_id: maxId, search_surface: "follow_list_page" }, signal }
      );
    }
    userFeed(userId, maxId, signal) {
      return this.rest(
        "GET",
        `/api/v1/feed/user/${userId}/`,
        { query: { count: 12, max_id: maxId }, signal }
      );
    }
    async savedFeed(maxId, signal) {
      const res = await this.rest(
        "GET",
        "/api/v1/feed/saved/posts/",
        { query: { max_id: maxId }, signal }
      );
      return { ...res, items: Array.isArray(res.items) ? res.items.map((it) => it.media ?? it) : void 0 };
    }
    // ---- actions -----------------------------------------------------------------------------
    /** Tries each route in turn while the previous one looks gone (404 / HTML instead of JSON). */
    async firstWorking(routes) {
      let last;
      for (const route of routes) {
        try {
          return await route();
        } catch (err2) {
          last = err2;
          if (!(err2 instanceof IgApiError) || err2.kind !== "drift" && !(err2.kind === "notfound" && err2.status === 404 && err2.body === void 0)) throw err2;
        }
      }
      throw last;
    }
    deleteComment(mediaId, commentId, signal) {
      return this.rest("POST", `/api/v1/web/comments/${mediaId}/delete/${commentId}/`, { signal, maxRetries: 1 });
    }
    unlike(mediaId, signal) {
      return this.firstWorking([
        () => this.rest("POST", `/api/v1/web/likes/${mediaId}/unlike/`, { signal, maxRetries: 1 }),
        () => this.rest("POST", `/api/v1/media/${mediaId}/unlike/`, { signal, maxRetries: 1, form: { media_id: mediaId } })
      ]);
    }
    unsave(mediaId, signal) {
      return this.firstWorking([
        () => this.rest("POST", `/api/v1/web/save/${mediaId}/unsave/`, { signal, maxRetries: 1 }),
        () => this.rest("POST", `/api/v1/media/${mediaId}/unsave/`, { signal, maxRetries: 1 })
      ]);
    }
    unfollow(userId, signal) {
      return this.firstWorking([
        () => this.rest("POST", `/api/v1/friendships/destroy/${userId}/`, { signal, maxRetries: 1, form: { user_id: userId, container_module: "profile" } }),
        () => this.rest("POST", `/api/v1/web/friendships/${userId}/unfollow/`, { signal, maxRetries: 1 })
      ]);
    }
    removeFollower(userId, signal) {
      return this.firstWorking([
        () => this.rest("POST", `/api/v1/friendships/remove_follower/${userId}/`, { signal, maxRetries: 1, form: { user_id: userId } }),
        () => this.rest("POST", `/api/v1/web/friendships/${userId}/remove_follower/`, { signal, maxRetries: 1 })
      ]);
    }
    async deletePost(mediaId, kind, signal) {
      const type = kind === "carousel" ? "CAROUSEL" : kind === "video" || kind === "reel" ? "VIDEO" : "PHOTO";
      const res = await this.firstWorking([
        () => this.rest("POST", `/api/v1/web/create/${mediaId}/delete/`, { signal, maxRetries: 1 }),
        () => this.rest("POST", `/api/v1/media/${mediaId}/delete/`, { signal, maxRetries: 1, query: { media_type: type }, form: { media_id: mediaId } })
      ]);
      if (res?.did_delete === false) throw new IgApiError("fail", 200, "did_delete: false", res);
      return res;
    }
    archivePost(mediaId, signal) {
      return this.rest("POST", `/api/v1/media/${mediaId}/only_me/`, { signal, maxRetries: 1, form: { media_id: mediaId } });
    }
  };
  function skippedRows(maps, rowKey) {
    return maps.filter((m5) => m5[rowKey] !== void 0 && (no(m5.user_created_this_comment) || no(m5.should_include_checkbox) || no(m5.is_selectable))).length;
  }
  function userItem(u4, category, flags = {}) {
    return {
      key: String(u4.pk),
      category,
      userId: String(u4.pk),
      text: u4.full_name ?? "",
      owner: u4.username,
      timestamp: null,
      url: `https://www.instagram.com/${u4.username}/`,
      thumb: u4.profile_pic_url ?? null,
      kind: null,
      flags: { verified: !!u4.is_verified, private: !!u4.is_private, ...flags }
    };
  }
  function mediaItem(m5, category) {
    const pk = mediaPk(String(m5.pk ?? m5.id ?? ""));
    const kind = mediaKindOf(m5);
    const first2 = m5.image_versions2?.candidates ?? m5.carousel_media?.[0]?.image_versions2?.candidates ?? [];
    const thumb = [...first2].sort((a5, b3) => (a5.width ?? 0) - (b3.width ?? 0)).find((c4) => (c4.width ?? 0) >= 150) ?? first2[0];
    const owner = m5.user ?? m5.owner;
    return {
      key: pk,
      category,
      mediaId: pk,
      userId: owner?.pk ? String(owner.pk) : void 0,
      text: m5.caption?.text ?? "",
      owner: owner?.username ?? "",
      timestamp: m5.taken_at ? m5.taken_at * 1e3 : null,
      url: m5.code ? `https://www.instagram.com/${kind === "reel" ? "reel" : "p"}/${m5.code}/` : null,
      thumb: thumb?.url ?? null,
      kind
    };
  }

  // src/core/archive.ts
  function archiveToJson(records, credit) {
    return JSON.stringify({
      exportedWith: credit ? `${credit.text} (${credit.url})` : void 0,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      count: records.length,
      items: records
    }, null, 2);
  }
  function archiveToCsv(records) {
    const header = ["category", "key", "timestamp", "where", "account", "text", "kind", "url", "media_id", "user_id", "status"];
    const rows = records.map((r4) => [
      r4.category,
      r4.key,
      r4.timestamp,
      r4.where,
      r4.owner,
      r4.text,
      r4.kind ?? "",
      r4.url ?? "",
      r4.mediaId ?? "",
      r4.userId ?? "",
      r4.status
    ].map(csvCell).join(","));
    return `\uFEFF${header.join(",")}
${rows.join("\n")}`;
  }
  var safeHref = (u4) => u4 && /^https:\/\//i.test(u4) ? escapeHtml(u4) : null;
  function archiveToHtml(records, title, labels, credit) {
    const groups = /* @__PURE__ */ new Map();
    for (const r4 of records) {
      const key = `${labels[r4.category] ?? r4.category} — ${r4.where}`;
      const list = groups.get(key) ?? [];
      list.push(r4);
      groups.set(key, list);
    }
    const sections = [...groups].map(([where, list]) => {
      const items = [...list].sort((a5, b3) => a5.timestamp.localeCompare(b3.timestamp)).map((r4) => {
        const href = safeHref(r4.url);
        const when = r4.timestamp ? `<time>${escapeHtml(new Date(r4.timestamp).toLocaleString())}</time>` : "";
        const who = r4.owner ? `<b>@${escapeHtml(r4.owner)}</b>` : "";
        const text2 = escapeHtml(r4.text).replace(/\n/g, "<br>") || "<i>—</i>";
        return `<div class="it">${when}${who}<p>${text2}</p>${href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${href}</a>` : ""}</div>`;
      }).join("\n");
      return `<section><h2>${escapeHtml(where)} <small>${list.length}</small></h2>${items}</section>`;
    }).join("\n");
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title><style>
body{margin:0;background:#000;color:#f5f5f5;font:15px/1.45 -apple-system,system-ui,"Segoe UI",Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:24px 16px}h1{font-size:22px}
h2{font-size:16px;margin:28px 0 8px;border-bottom:1px solid #262626;padding-bottom:6px}
small{color:#a8a8a8;font-weight:400}.it{padding:8px 12px;border-radius:8px}.it:hover{background:#121212}
time{color:#a8a8a8;font-size:12px;margin-right:8px}p{margin:2px 0;white-space:pre-wrap;word-wrap:break-word}
a{color:#4cb5f9;font-size:13px;word-break:break-all}footer{margin-top:40px;padding-top:14px;border-top:1px solid #262626;color:#a8a8a8;font-size:13px}
</style></head><body><main><h1>${escapeHtml(title)}</h1><p>${records.length} · ${escapeHtml((/* @__PURE__ */ new Date()).toLocaleString())}</p>
${sections}${credit ? `<footer>Export : <a href="${escapeHtml(credit.url)}" target="_blank" rel="noopener">${escapeHtml(credit.text)}</a></footer>` : ""}</main></body></html>`;
  }

  // node_modules/fflate/esm/browser.js
  var u8 = Uint8Array;
  var u16 = Uint16Array;
  var i32 = Int32Array;
  var fleb = new u8([
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    2,
    2,
    2,
    2,
    3,
    3,
    3,
    3,
    4,
    4,
    4,
    4,
    5,
    5,
    5,
    5,
    0,
    /* unused */
    0,
    0,
    /* impossible */
    0
  ]);
  var fdeb = new u8([
    0,
    0,
    0,
    0,
    1,
    1,
    2,
    2,
    3,
    3,
    4,
    4,
    5,
    5,
    6,
    6,
    7,
    7,
    8,
    8,
    9,
    9,
    10,
    10,
    11,
    11,
    12,
    12,
    13,
    13,
    /* unused */
    0,
    0
  ]);
  var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  var freb = function(eb, start) {
    var b3 = new u16(31);
    for (var i5 = 0; i5 < 31; ++i5) {
      b3[i5] = start += 1 << eb[i5 - 1];
    }
    var r4 = new i32(b3[30]);
    for (var i5 = 1; i5 < 30; ++i5) {
      for (var j3 = b3[i5]; j3 < b3[i5 + 1]; ++j3) {
        r4[j3] = j3 - b3[i5] << 5 | i5;
      }
    }
    return { b: b3, r: r4 };
  };
  var _a = freb(fleb, 2);
  var fl = _a.b;
  var revfl = _a.r;
  fl[28] = 258, revfl[258] = 28;
  var _b = freb(fdeb, 0);
  var fd = _b.b;
  var revfd = _b.r;
  var rev = new u16(32768);
  for (i4 = 0; i4 < 32768; ++i4) {
    x4 = (i4 & 43690) >> 1 | (i4 & 21845) << 1;
    x4 = (x4 & 52428) >> 2 | (x4 & 13107) << 2;
    x4 = (x4 & 61680) >> 4 | (x4 & 3855) << 4;
    rev[i4] = ((x4 & 65280) >> 8 | (x4 & 255) << 8) >> 1;
  }
  var x4;
  var i4;
  var hMap = (function(cd, mb, r4) {
    var s5 = cd.length;
    var i5 = 0;
    var l4 = new u16(mb);
    for (; i5 < s5; ++i5) {
      if (cd[i5])
        ++l4[cd[i5] - 1];
    }
    var le = new u16(mb);
    for (i5 = 1; i5 < mb; ++i5) {
      le[i5] = le[i5 - 1] + l4[i5 - 1] << 1;
    }
    var co;
    if (r4) {
      co = new u16(1 << mb);
      var rvb = 15 - mb;
      for (i5 = 0; i5 < s5; ++i5) {
        if (cd[i5]) {
          var sv = i5 << 4 | cd[i5];
          var r_1 = mb - cd[i5];
          var v4 = le[cd[i5] - 1]++ << r_1;
          for (var m5 = v4 | (1 << r_1) - 1; v4 <= m5; ++v4) {
            co[rev[v4] >> rvb] = sv;
          }
        }
      }
    } else {
      co = new u16(s5);
      for (i5 = 0; i5 < s5; ++i5) {
        if (cd[i5]) {
          co[i5] = rev[le[cd[i5] - 1]++] >> 15 - cd[i5];
        }
      }
    }
    return co;
  });
  var flt = new u8(288);
  for (i4 = 0; i4 < 144; ++i4)
    flt[i4] = 8;
  var i4;
  for (i4 = 144; i4 < 256; ++i4)
    flt[i4] = 9;
  var i4;
  for (i4 = 256; i4 < 280; ++i4)
    flt[i4] = 7;
  var i4;
  for (i4 = 280; i4 < 288; ++i4)
    flt[i4] = 8;
  var i4;
  var fdt = new u8(32);
  for (i4 = 0; i4 < 32; ++i4)
    fdt[i4] = 5;
  var i4;
  var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
  var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
  var max = function(a5) {
    var m5 = a5[0];
    for (var i5 = 1; i5 < a5.length; ++i5) {
      if (a5[i5] > m5)
        m5 = a5[i5];
    }
    return m5;
  };
  var bits = function(d4, p5, m5) {
    var o5 = p5 / 8 | 0;
    return (d4[o5] | d4[o5 + 1] << 8) >> (p5 & 7) & m5;
  };
  var bits16 = function(d4, p5) {
    var o5 = p5 / 8 | 0;
    return (d4[o5] | d4[o5 + 1] << 8 | d4[o5 + 2] << 16) >> (p5 & 7);
  };
  var shft = function(p5) {
    return (p5 + 7) / 8 | 0;
  };
  var slc = function(v4, s5, e4) {
    if (s5 == null || s5 < 0)
      s5 = 0;
    if (e4 == null || e4 > v4.length)
      e4 = v4.length;
    return new u8(v4.subarray(s5, e4));
  };
  var ec = [
    "unexpected EOF",
    "invalid block type",
    "invalid length/literal",
    "invalid distance",
    "stream finished",
    "no stream handler",
    ,
    // determined by compression function
    "no callback",
    "invalid UTF-8 data",
    "invalid extra field",
    "date not in range 1980-2099",
    "filename too long",
    "stream finishing",
    "invalid zip data",
    // determined by unknown compression method
    "comment too long"
  ];
  var err = function(ind, msg, nt) {
    var e4 = new Error(msg || ec[ind]);
    e4.code = ind;
    if (Error.captureStackTrace)
      Error.captureStackTrace(e4, err);
    if (!nt)
      throw e4;
    return e4;
  };
  var inflt = function(dat, st, buf, dict) {
    var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;
    var noBuf = !buf, fst = st.i;
    var resize = noBuf || fst != 2;
    var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
    if (!sl || final && !lm)
      return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
    if (noBuf)
      buf = new u8(sl * 3);
    var cbuf = function(l5) {
      var bl = buf.length;
      if (l5 > bl) {
        var nbuf = new u8(Math.max(bl * 2, l5));
        nbuf.set(buf);
        buf = nbuf;
      }
    };
    do {
      if (!lm) {
        final = bits(dat, pos, 1);
        var type = bits(dat, pos + 1, 3);
        pos += 3;
        if (!type) {
          var s5 = shft(pos) + 4, l4 = dat[s5 - 4] | dat[s5 - 3] << 8, t5 = s5 + l4;
          if (t5 > sl) {
            if (fst)
              err(0);
            break;
          }
          if (resize)
            cbuf(bt + l4);
          buf.set(dat.subarray(s5, Math.min(t5, s5 + buf.length - bt)), bt);
          st.b = bt += l4, st.p = pos = t5 * 8, st.f = final;
          continue;
        } else if (type == 1)
          lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
        else if (type == 2) {
          var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
          var tl = hLit + bits(dat, pos + 5, 31) + 1;
          pos += 14;
          var ldt = new u8(tl);
          var clt = new u8(19);
          for (var i5 = 0; i5 < hcLen; ++i5) {
            clt[clim[i5]] = bits(dat, pos + i5 * 3, 7);
          }
          pos += hcLen * 3;
          var clb = max(clt), clbmsk = (1 << clb) - 1;
          var clm = hMap(clt, clb, 1);
          for (var i5 = 0; i5 < tl; ) {
            var r4 = clm[bits(dat, pos, clbmsk)];
            pos += r4 & 15;
            var s5 = r4 >> 4;
            if (s5 < 16) {
              ldt[i5++] = s5;
            } else {
              var c4 = 0, n3 = 0;
              if (s5 == 16)
                n3 = 3 + bits(dat, pos, 3), pos += 2, c4 = ldt[i5 - 1];
              else if (s5 == 17)
                n3 = 3 + bits(dat, pos, 7), pos += 3;
              else if (s5 == 18)
                n3 = 11 + bits(dat, pos, 127), pos += 7;
              while (n3--)
                ldt[i5++] = c4;
            }
          }
          var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
          lbt = max(lt);
          dbt = max(dt);
          lm = hMap(lt, lbt, 1);
          dm = hMap(dt, dbt, 1);
        } else
          err(1);
        if (pos > tbts) {
          if (fst)
            err(0);
          break;
        }
      }
      if (resize)
        cbuf(bt + 131072);
      var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
      var lpos = pos;
      for (; ; lpos = pos) {
        var c4 = lm[bits16(dat, pos) & lms], sym = c4 >> 4;
        pos += c4 & 15;
        if (pos > tbts) {
          if (fst)
            err(0);
          break;
        }
        if (!c4)
          err(2);
        if (sym < 256)
          buf[bt++] = sym;
        else if (sym == 256) {
          lpos = pos, lm = null;
          break;
        } else {
          var add = sym - 254;
          if (sym > 264) {
            var i5 = sym - 257, b3 = fleb[i5];
            add = bits(dat, pos, (1 << b3) - 1) + fl[i5];
            pos += b3;
          }
          var d4 = dm[bits16(dat, pos) & dms], dsym = d4 >> 4;
          if (!d4)
            err(3);
          pos += d4 & 15;
          var dt = fd[dsym];
          if (dsym > 3) {
            var b3 = fdeb[dsym];
            dt += bits16(dat, pos) & (1 << b3) - 1, pos += b3;
          }
          if (pos > tbts) {
            if (fst)
              err(0);
            break;
          }
          if (resize)
            cbuf(bt + 131072);
          var end = bt + add;
          if (bt < dt) {
            var shift = dl - dt, dend = Math.min(dt, end);
            if (shift + bt < 0)
              err(3);
            for (; bt < dend; ++bt)
              buf[bt] = dict[shift + bt];
          }
          for (; bt < end; ++bt)
            buf[bt] = buf[bt - dt];
        }
      }
      st.l = lm, st.p = lpos, st.b = bt, st.f = final;
      if (lm)
        final = 1, st.m = lbt, st.d = dm, st.n = dbt;
    } while (!final && (resize || bt < buf.length));
    return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
  };
  var et = /* @__PURE__ */ new u8(0);
  var b22 = function(d4, b3) {
    return d4[b3] | d4[b3 + 1] << 8;
  };
  var b4 = function(d4, b3) {
    return (d4[b3] | d4[b3 + 1] << 8 | d4[b3 + 2] << 16 | d4[b3 + 3] << 24) >>> 0;
  };
  var b8 = function(d4, b3) {
    return b4(d4, b3) + b4(d4, b3 + 4) * 4294967296;
  };
  function inflateSync(data, opts) {
    return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
  }
  var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
  var tds = 0;
  try {
    td.decode(et, { stream: true });
    tds = 1;
  } catch (e4) {
  }
  var dutf8 = function(d4) {
    for (var r4 = "", i5 = 0; ; ) {
      var c4 = d4[i5++];
      var eb = (c4 > 127) + (c4 > 223) + (c4 > 239);
      if (i5 + eb > d4.length)
        return { s: r4, r: slc(d4, i5 - 1) };
      if (!eb)
        r4 += String.fromCharCode(c4);
      else if (eb == 3) {
        c4 = ((c4 & 15) << 18 | (d4[i5++] & 63) << 12 | (d4[i5++] & 63) << 6 | d4[i5++] & 63) - 65536, r4 += String.fromCharCode(55296 | c4 >> 10, 56320 | c4 & 1023);
      } else if (eb & 1)
        r4 += String.fromCharCode((c4 & 31) << 6 | d4[i5++] & 63);
      else
        r4 += String.fromCharCode((c4 & 15) << 12 | (d4[i5++] & 63) << 6 | d4[i5++] & 63);
    }
  };
  function strFromU8(dat, latin1) {
    if (latin1) {
      var r4 = "";
      for (var i5 = 0; i5 < dat.length; i5 += 16384)
        r4 += String.fromCharCode.apply(null, dat.subarray(i5, i5 + 16384));
      return r4;
    } else if (td) {
      return td.decode(dat);
    } else {
      var _a2 = dutf8(dat), s5 = _a2.s, r4 = _a2.r;
      if (r4.length)
        err(8);
      return s5;
    }
  }
  var slzh = function(d4, b3) {
    return b3 + 30 + b22(d4, b3 + 26) + b22(d4, b3 + 28);
  };
  var dzs = function(d4, u4, c4) {
    return u4 ? strFromU8(d4) : c4 ? c4(d4) : strFromU8(d4, true);
  };
  var rzd = function(e4) {
    return new Date((e4 >> 25) + 1980, (e4 >> 21 & 15) - 1, e4 >> 16 & 31, e4 >> 11 & 31, e4 >> 5 & 63, (e4 & 31) << 1);
  };
  var zh = function(d4, b3, c4) {
    var fnl = b22(d4, b3 + 28), efl = b22(d4, b3 + 30), fn = dzs(d4.subarray(b3 + 46, b3 + 46 + fnl), b22(d4, b3 + 8) & 2048, c4), es = b3 + 46 + fnl;
    var _a2 = z64hs(d4, es, efl, b4(d4, b3 + 20), b4(d4, b3 + 24), b4(d4, b3 + 42)), sc = _a2[0], su = _a2[1], off = _a2[2];
    return [b22(d4, b3 + 10), rzd(b4(d4, b3 + 12)), sc, su, fn, es + efl + b22(d4, b3 + 32), b4(d4, b3 + 38), off];
  };
  var z64hs = function(d4, b3, l4, sc, su, off) {
    var nsc = sc == 4294967295, nsu = su == 4294967295, noff = off == 4294967295, e4 = b3 + l4;
    var nf = nsc + nsu + noff;
    if (nf) {
      for (; b3 + 4 < e4; b3 += 4 + b22(d4, b3 + 2)) {
        if (b22(d4, b3) == 1) {
          return [
            nsc ? b8(d4, b3 + 4 + 8 * nsu) : sc,
            nsu ? b8(d4, b3 + 4) : su,
            noff ? b8(d4, b3 + 4 + 8 * (nsu + nsc)) : off,
            1
          ];
        }
      }
    }
    return [sc, su, off, 0];
  };
  function unzipSync(data, opts) {
    var files = /* @__PURE__ */ Object.create(null);
    var l4 = data.length;
    var e4 = l4 - 22;
    for (; b4(data, e4) != 101010256; --e4) {
      if (e4 < 0 || l4 - e4 > 65558)
        err(13);
    }
    ;
    var c4 = b22(data, e4 + 8);
    var o5 = b4(data, e4 + 16);
    if (b4(data, e4 - 20) == 117853008) {
      var ze = b8(data, e4 - 12);
      if (b4(data, ze) == 101075792) {
        c4 = b4(data, ze + 32);
        o5 = b8(data, ze + 48);
      }
    }
    if (!c4)
      return files;
    var fltr = opts && opts.filter;
    var fnd = opts && opts.filenameDecoder;
    for (var i5 = 0; i5 < c4; ++i5) {
      var _a2 = zh(data, o5, fnd), c_1 = _a2[0], mtm = _a2[1], sc = _a2[2], su = _a2[3], fn = _a2[4], no2 = _a2[5], ea = _a2[6], off = _a2[7], b3 = slzh(data, off);
      o5 = no2;
      if (o5 > l4 || b3 + sc > l4 || c_1 == 8 && su > sc * 1032)
        err(13);
      if (!fltr || fltr({
        name: fn,
        compression: c_1,
        mtime: mtm,
        attrs: ea,
        size: sc,
        originalSize: su
      })) {
        if (!c_1)
          files[fn] = slc(data, b3, b3 + sc);
        else if (c_1 == 8)
          files[fn] = inflateSync(data.subarray(b3, b3 + sc), { out: new u8(su) });
        else
          err(14, "unknown compression type " + c_1);
      }
    }
    return files;
  }

  // src/core/datapackage.ts
  function emptyExport() {
    return { username: null, displayName: null, likes: [], saved: [], following: [], followers: [], comments: [], threads: [], posts: [], files: 0 };
  }
  var utf8 = typeof TextDecoder !== "undefined" ? new TextDecoder("utf-8", { fatal: true }) : null;
  function fixText(s5) {
    if (!s5 || !utf8 || !/[\u0080-ÿ]/.test(s5)) return s5;
    for (let i5 = 0; i5 < s5.length; i5++) if (s5.charCodeAt(i5) > 255) return s5;
    try {
      return utf8.decode(Uint8Array.from(s5, (c4) => c4.charCodeAt(0)));
    } catch {
      return s5;
    }
  }
  var stripBom = (s5) => s5.charCodeAt(0) === 65279 ? s5.slice(1) : s5;
  function parseJson(text2) {
    try {
      return JSON.parse(stripBom(text2));
    } catch {
      return null;
    }
  }
  function readArray(data) {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
      const arrays = Object.values(data).filter(Array.isArray);
      if (arrays.length === 1) return arrays[0];
      if (arrays.length > 1) return arrays.flat();
    }
    return [];
  }
  var toMs = (v4) => {
    const n3 = Number(v4);
    if (!Number.isFinite(n3) || n3 <= 0) return null;
    return n3 < 1e12 ? n3 * 1e3 : n3;
  };
  function labelMap(item) {
    const map = {};
    const visit = (list, depth) => {
      if (depth > 6) return;
      for (const lv of list ?? []) {
        if (!lv || typeof lv !== "object") continue;
        const label = lv.label;
        if (label) {
          if (lv.value !== void 0 && map[label] === void 0) map[label] = typeof lv.value === "number" ? lv.value : fixText(String(lv.value));
          if (lv.href !== void 0) map[`${label}#href`] = String(lv.href);
          if (lv.timestamp_value !== void 0) map[`${label}#ts`] = Number(lv.timestamp_value);
        }
        if (Array.isArray(lv.dict)) visit(lv.dict, depth + 1);
        if (Array.isArray(lv.vec)) visit(lv.vec, depth + 1);
      }
    };
    visit(item?.label_values ?? [], 0);
    return map;
  }
  var first = (item) => item?.string_list_data?.[0] ?? {};
  var postUrl = (code, raw) => `https://www.instagram.com/${/\/reels?\//.test(raw) ? "reel" : "p"}/${code}/`;
  function parseLikedPosts(data) {
    const out = [];
    for (const item of readArray(data)) {
      const labels = labelMap(item);
      const entry = first(item);
      const url = String(labels.URL ?? labels["URL#href"] ?? entry.href ?? "");
      const code = shortcodeFromUrl(url);
      const pk = code ? shortcodeToPk(code) : null;
      if (!pk) continue;
      const owner = fixText(String(item.title || labels.Username || labels.Owner || ""));
      out.push({
        key: `${pk}_0`,
        category: "likes",
        mediaId: pk,
        text: fixText(String(labels.Caption ?? "")),
        owner,
        timestamp: toMs(item.timestamp ?? entry.timestamp),
        url: postUrl(code, url),
        thumb: null,
        kind: /\/reels?\//.test(url) ? "reel" : null
      });
    }
    return dedupe(out);
  }
  function parseSavedPosts(data) {
    const out = [];
    for (const item of readArray(data)) {
      const labels = labelMap(item);
      const map = item?.string_map_data ?? {};
      const saved = map["Saved on"] ?? Object.values(map).find((v4) => v4?.href) ?? {};
      const url = String(saved.href ?? labels.URL ?? labels["URL#href"] ?? first(item).href ?? "");
      const code = shortcodeFromUrl(url);
      const pk = code ? shortcodeToPk(code) : null;
      if (!pk) continue;
      out.push({
        key: pk,
        category: "saved",
        mediaId: pk,
        text: "",
        owner: fixText(String(item.title || labels.Username || labels.Owner || "")),
        timestamp: toMs(saved.timestamp ?? item.timestamp),
        url: postUrl(code, url),
        thumb: null,
        kind: /\/reels?\//.test(url) ? "reel" : null
      });
    }
    return dedupe(out);
  }
  function accountEntries(data) {
    const out = [];
    for (const item of readArray(data)) {
      const entry = first(item);
      const href = String(entry.href ?? "");
      const name = String(entry.value || item.title || usernameFromUrl(href) || "").trim().replace(/^@/, "");
      if (!/^[A-Za-z0-9._]{1,30}$/.test(name)) continue;
      out.push({ username: name.toLowerCase(), timestamp: toMs(entry.timestamp ?? item.timestamp), href });
    }
    return out;
  }
  function parseFollowing(data) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const e4 of accountEntries(data)) {
      if (seen.has(e4.username)) continue;
      seen.add(e4.username);
      out.push({
        key: `u:${e4.username}`,
        category: "following",
        text: "",
        owner: e4.username,
        timestamp: e4.timestamp,
        url: `https://www.instagram.com/${e4.username}/`,
        thumb: null,
        kind: null
      });
    }
    return out;
  }
  function parseComments(data, reel) {
    const out = [];
    for (const item of readArray(data)) {
      const map = item?.string_map_data ?? {};
      const labels = labelMap(item);
      const text2 = map.Comment?.value ?? labels.Comment;
      if (text2 === void 0) continue;
      out.push({
        text: fixText(String(text2)),
        owner: fixText(String(map["Media Owner"]?.value ?? labels["Media Owner"] ?? "")),
        timestamp: toMs(map.Time?.timestamp ?? labels["Time#ts"] ?? labels.Time ?? item.timestamp),
        reel
      });
    }
    return out;
  }
  function messageKind(m5) {
    if (m5.photos?.length) return "photo";
    if (m5.videos?.length) return "video";
    if (m5.audio_files?.length) return "voice";
    if (m5.share?.link) return /\/reels?\//.test(m5.share.link) ? "reel" : "link";
    if (m5.content && /https?:\/\//.test(m5.content)) return "link";
    if (m5.content) return "text";
    return "other";
  }
  function parseThreadFile(data) {
    if (!data || !Array.isArray(data.messages)) return null;
    return {
      title: fixText(String(data.title ?? "")),
      participants: (data.participants ?? []).map((p5) => fixText(String(p5?.name ?? ""))).filter(Boolean),
      path: String(data.thread_path ?? ""),
      messages: data.messages.filter((m5) => m5 && Number.isFinite(Number(m5.timestamp_ms))).map((m5) => ({
        sender: fixText(String(m5.sender_name ?? "")),
        timestamp: Number(m5.timestamp_ms),
        text: fixText(String(m5.content ?? m5.share?.share_text ?? "")),
        kind: messageKind(m5)
      }))
    };
  }
  function dedupe(items) {
    const seen = /* @__PURE__ */ new Set();
    return items.filter((i5) => seen.has(i5.key) ? false : (seen.add(i5.key), true));
  }
  var RE = {
    liked: /(?:^|\/)liked_posts\.json$/i,
    saved: /(?:^|\/)saved_posts\.json$/i,
    following: /(?:^|\/)following\.json$/i,
    followers: /(?:^|\/)followers(?:_\d+)?\.json$/i,
    postComments: /(?:^|\/)post_comments(?:_\d+)?\.json$/i,
    reelComments: /(?:^|\/)reels?_comments(?:_\d+)?\.json$/i,
    thread: /(?:^|\/)messages\/(?:inbox|message_requests|archived_threads)\/([^/]+)\/message_\d+\.json$/i,
    personal: /(?:^|\/)personal_information\.json$/i,
    posts: /(?:^|\/)(?:media|content)\/posts(?:_\d+)?\.json$/i
  };
  var WANTED_RE = new RegExp(Object.values(RE).map((r4) => r4.source).join("|"), "i");
  function parseExportFiles(files) {
    const out = emptyExport();
    const threads = /* @__PURE__ */ new Map();
    const followers = /* @__PURE__ */ new Map();
    for (const [rawPath, text2] of files) {
      const path = rawPath.replace(/\\/g, "/");
      if (!WANTED_RE.test(path)) continue;
      const data = parseJson(text2);
      if (data === null) continue;
      out.files++;
      if (RE.liked.test(path)) out.likes.push(...parseLikedPosts(data));
      else if (RE.saved.test(path)) out.saved.push(...parseSavedPosts(data));
      else if (RE.following.test(path)) out.following.push(...parseFollowing(data));
      else if (RE.followers.test(path)) for (const e4 of accountEntries(data)) followers.set(e4.username, e4.timestamp);
      else if (RE.postComments.test(path)) out.comments.push(...parseComments(data, false));
      else if (RE.reelComments.test(path)) out.comments.push(...parseComments(data, true));
      else if (RE.personal.test(path)) {
        const entry = readArray(data)[0] ?? data;
        const map = entry?.string_map_data ?? {};
        const labels = labelMap(entry);
        out.username = String(map.Username?.value ?? labels.Username ?? "").toLowerCase() || out.username;
        out.displayName = fixText(String(map.Name?.value ?? labels.Name ?? "")) || out.displayName;
      } else if (RE.posts.test(path)) {
        for (const p5 of readArray(data)) {
          const ts = toMs(p5?.creation_timestamp ?? p5?.media?.[0]?.creation_timestamp);
          out.posts.push({ timestamp: ts, text: fixText(String(p5?.title ?? p5?.media?.[0]?.title ?? "")) });
        }
      } else {
        const m5 = RE.thread.exec(path);
        const parsed = m5 ? parseThreadFile(data) : null;
        if (m5 && parsed) {
          const id2 = m5[1];
          let t5 = threads.get(id2);
          if (!t5) threads.set(id2, t5 = { title: parsed.title, participants: /* @__PURE__ */ new Set(), messages: [] });
          parsed.participants.forEach((p5) => t5.participants.add(p5));
          t5.messages.push(...parsed.messages);
        }
      }
    }
    out.likes = dedupe(out.likes);
    out.saved = dedupe(out.saved);
    out.followers = [...followers].map(([username, timestamp]) => ({ username, timestamp }));
    out.threads = buildThreads(threads, out.displayName);
    return out;
  }
  function guessMe(threads) {
    const counts = /* @__PURE__ */ new Map();
    for (const t5 of threads.values()) {
      for (const name of new Set(t5.messages.map((m5) => m5.sender))) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    let best = null;
    let max2 = 0;
    for (const [name, n3] of counts) if (n3 > max2) [best, max2] = [name, n3];
    return threads.size > 1 ? best : null;
  }
  function buildThreads(raw, displayName) {
    const me = displayName || guessMe(raw);
    const out = [];
    for (const [id2, t5] of raw) {
      const participants = [...t5.participants];
      const others = participants.filter((p5) => p5 !== me);
      const mine = t5.messages.filter((m5) => me !== null && m5.sender === me).map((m5) => ({ ...m5, mine: true })).sort((a5, b3) => a5.timestamp - b3.timestamp);
      out.push({
        id: id2,
        title: t5.title || others.join(", ") || id2,
        participants,
        group: participants.length > 2,
        mine,
        total: t5.messages.length
      });
    }
    return out.sort((a5, b3) => b3.mine.length - a5.mine.length);
  }
  async function parseExportInput(files) {
    const map = /* @__PURE__ */ new Map();
    let zips = 0;
    for (const f5 of files) {
      if (/\.zip$/i.test(f5.name)) {
        zips++;
        const part = unzipSync(new Uint8Array(await f5.arrayBuffer()), { filter: (e4) => WANTED_RE.test(e4.name) });
        for (const [name, bytes] of Object.entries(part)) map.set(`${zips}/${name}`, strFromU8(bytes));
        continue;
      }
      const path = f5.webkitRelativePath || f5.name;
      if (WANTED_RE.test(path)) map.set(path, await f5.text());
    }
    return parseExportFiles(map);
  }
  var exportTotals = (p5) => ({
    likes: p5.likes.length,
    saved: p5.saved.length,
    following: p5.following.length,
    followers: p5.followers.length,
    comments: p5.comments.length,
    messages: p5.threads.reduce((n3, t5) => n3 + t5.mine.length, 0),
    threads: p5.threads.length,
    posts: p5.posts.length
  });

  // src/core/filters.ts
  var KIND_FILTERS = ["photo", "video", "reel", "carousel"];
  function defaultFilter() {
    return {
      content: "",
      pattern: "",
      afterDate: "",
      beforeDate: "",
      kinds: [],
      keepAccounts: [],
      onlyAccounts: [],
      notFollowingBack: false,
      skipVerified: false
    };
  }
  function computeRange(f5) {
    const after = f5.afterDate ? Date.parse(f5.afterDate) : NaN;
    const before = f5.beforeDate ? Date.parse(f5.beforeDate) : NaN;
    return { after: Number.isFinite(after) ? after : null, before: Number.isFinite(before) ? before : null };
  }
  var hasRange = (r4) => r4.after !== null || r4.before !== null;
  function compileRegex(pattern) {
    const src = pattern.trim();
    if (!src) return { regex: null };
    try {
      const literal = /^\/(.+)\/([dgimsuvy]*)$/s.exec(src);
      if (literal) return { regex: new RegExp(literal[1], literal[2].replace("g", "")) };
      return { regex: new RegExp(src, "i") };
    } catch (err2) {
      return { regex: null, error: err2.message };
    }
  }
  var normalizeText = (s5) => s5.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  var NAME = /^@?([A-Za-z0-9._]{1,30})\/?$/;
  var PROFILE_LINK = /(?:^|[/.])instagram\.com\/(?:_u\/)?([A-Za-z0-9._]{1,30})(?=[/?#]|$)/i;
  var NOT_A_PROFILE = /* @__PURE__ */ new Set(["p", "reel", "reels", "tv", "stories", "explore", "direct", "accounts", "share", "s"]);
  function readAccounts(text2) {
    const names = /* @__PURE__ */ new Set();
    const unreadable2 = [];
    for (const raw of text2.split(/[\s,;]+/)) {
      if (!raw) continue;
      const link = /instagram\.com/i.test(raw);
      const name = (link ? PROFILE_LINK : NAME).exec(raw)?.[1].toLowerCase().replace(/\.+$/, "");
      if (name && !(link && NOT_A_PROFILE.has(name))) names.add(name);
      else unreadable2.push(raw);
    }
    return { names: [...names], unreadable: unreadable2 };
  }
  var parseAccounts = (text2) => readAccounts(text2).names;
  var HAS_KIND = ["likes", "posts", "saved"];
  var HAS_OWNER = ["comments", "likes", "saved", "following", "followers"];
  function createMatcher(f5, opts) {
    const range = computeRange(f5);
    const { regex } = compileRegex(f5.pattern);
    const content = normalizeText(f5.content.trim());
    const keep = new Set(f5.keepAccounts.map((a5) => a5.toLowerCase()));
    const only = new Set(f5.onlyAccounts.map((a5) => a5.toLowerCase()));
    const kinds = new Set(f5.kinds);
    return (it) => {
      const owner = it.owner.toLowerCase();
      if (owner && keep.has(owner)) return "kept";
      if (!owner && keep.size && HAS_OWNER.includes(it.category)) return "unverifiable";
      if (only.size && !only.has(owner)) return "account";
      if (!opts.serverDates && hasRange(range)) {
        if (it.timestamp === null) return "unverifiable";
        if (range.after !== null && it.timestamp <= range.after) return "range";
        if (range.before !== null && it.timestamp >= range.before) return "range";
      }
      if (kinds.size && HAS_KIND.includes(it.category)) {
        if (!it.kind) return "unverifiable";
        if (!kinds.has(it.kind)) return "kind";
      }
      if (it.category === "following" && f5.notFollowingBack) {
        if (it.flags?.followsYou) return "followsBack";
        if (opts.needFlags && it.flags?.followsYou === void 0) return "unverifiable";
      }
      if ((it.category === "following" || it.category === "followers") && f5.skipVerified && it.flags?.verified) return "verified";
      const haystack = it.category === "following" || it.category === "followers" ? `${it.owner} ${it.text}` : it.text;
      if (content && !normalizeText(haystack).includes(content)) return "content";
      if (regex && !regex.test(haystack)) return "pattern";
      return null;
    };
  }
  function activityWindow(f5) {
    const r4 = computeRange(f5);
    return {
      start: r4.after !== null ? Math.floor(r4.after / 1e3) : -1,
      end: r4.before !== null ? Math.ceil(r4.before / 1e3) : -1
    };
  }

  // src/core/engine.ts
  var cutShort = (jobs) => jobs.some((j3) => j3.status === "stopped" || j3.status === "pending");
  function createJob(target2, id2) {
    return {
      id: id2,
      target: target2,
      status: "pending",
      done: 0,
      failed: 0,
      skipped: 0,
      matched: 0,
      scanned: 0,
      reappeared: 0,
      total: null
    };
  }
  var jobProcessed = (j3) => j3.done + j3.failed + j3.skipped + j3.matched;
  var startLimit = (j3, clockGap, oldestFirst = false) => j3.startedAt !== void 0 && (j3.resumed || j3.queued || oldestFirst || (j3.pass ?? 1) > 1) ? j3.startedAt + clockGap : null;
  var sameId = (it) => it.category === "likes" && it.mediaId ? it.mediaId : it.key;
  var AdaptiveDelay = class {
    constructor(adaptive, max2 = 8) {
      this.adaptive = adaptive;
      this.max = max2;
    }
    adaptive;
    max;
    factor = 1;
    streak = 0;
    setAdaptive(on) {
      this.adaptive = on;
      if (!on) this.factor = 1;
    }
    onSuccess() {
      if (!this.adaptive || this.factor <= 1) return;
      if (++this.streak >= 10) {
        this.factor = Math.max(1, this.factor * 0.8);
        this.streak = 0;
      }
    }
    onTrouble() {
      this.streak = 0;
      if (this.adaptive) this.factor = clamp(this.factor * 1.6, 1, this.max);
    }
  };
  var MAX_LIST_FAILURES = 3;
  var MAX_FORBIDDEN = 5;
  var MAX_EMPTY = 20;
  var COUNT_WITHIN = 2e4;
  var hardened = (err2) => err2 instanceof IgApiError && err2.kind === "rate" ? new IgApiError("blocked", err2.status, err2.message, err2.body, err2.code) : err2;
  var CleanEngine = class _CleanEngine {
    constructor(drivers2, events = {}, deps = {}) {
      this.drivers = drivers2;
      this.events = events;
      this.deps = deps;
      this.sleep = deps.sleep ?? sleep;
      this.now = deps.now ?? Date.now;
    }
    drivers;
    events;
    deps;
    status = "idle";
    jobs = [];
    currentJob = null;
    stats = _CleanEngine.emptyStats();
    options;
    controller = null;
    pauseGate = null;
    releasePause = null;
    delay = new AdaptiveDelay(false);
    recent = [];
    activeSince = 0;
    activeAccum = 0;
    sinceCooldown = 0;
    /** Actions done by drivers with their own pacing. */
    paced = 0;
    driver = null;
    /** Actions of the job whose answer was unclear. They count as done until a listing settles the matter. */
    unsure = /* @__PURE__ */ new Map();
    /** Cleaned before an interruption, and still to be checked. */
    earlier = /* @__PURE__ */ new Set();
    forbidden = 0;
    /** Lists that could not be read at the start. Read later, they would hold what was added since. */
    unread = /* @__PURE__ */ new Map();
    /** Jobs whose list was read at the start of this run: their setup is done. */
    ahead = /* @__PURE__ */ new Set();
    sleep;
    now;
    static emptyStats() {
      return {
        done: 0,
        failed: 0,
        skipped: 0,
        matched: 0,
        scanned: 0,
        reappeared: 0,
        rateLimits: 0,
        rateLimitedMs: 0,
        elapsedMs: 0,
        delay: 0,
        speedPerMin: 0,
        etaMs: null,
        total: null,
        processed: 0,
        cooldownUntil: null,
        limitedUntil: null,
        haltReason: null
      };
    }
    get isActive() {
      return this.status === "running" || this.status === "paused" || this.status === "stopping";
    }
    get dryRun() {
      return this.options?.dryRun ?? false;
    }
    // ---- control ------------------------------------------------------------------------
    pause() {
      if (this.status !== "running") return;
      this.status = "paused";
      this.activeAccum += this.now() - this.activeSince;
      this.openGate();
      this.pauseGate = new Promise((resolve) => this.releasePause = resolve);
      this.log("info", "log.paused");
      this.emit();
    }
    resume() {
      if (this.status !== "paused") return;
      this.status = "running";
      this.activeSince = this.now();
      this.openGate();
      this.log("info", "log.resumed");
      this.emit();
    }
    stop() {
      if (!this.isActive) return;
      if (this.status === "paused") this.activeSince = this.now();
      this.status = "stopping";
      this.controller?.abort();
      this.openGate();
      this.emit();
    }
    openGate() {
      this.releasePause?.();
      this.pauseGate = this.releasePause = null;
    }
    /** Lets the UI change speed while a run is in progress. What Instagram's limits slowed down stays slow. */
    updateSpeed(listDelay, actionDelay, adaptive) {
      if (!this.options) return;
      this.options.listDelay = listDelay;
      this.options.actionDelay = actionDelay;
      this.options.adaptive = adaptive;
      this.delay.setAdaptive(adaptive);
      this.emit();
    }
    // ---- main loop ------------------------------------------------------------------------
    async run(jobs, options) {
      if (this.isActive) throw new Error("Engine already running");
      this.options = { ...options };
      this.jobs = jobs;
      this.stats = _CleanEngine.emptyStats();
      this.recent = [];
      this.activeAccum = 0;
      this.sinceCooldown = 0;
      this.paced = 0;
      this.ahead.clear();
      this.unread.clear();
      this.activeSince = this.now();
      this.delay = new AdaptiveDelay(options.adaptive);
      this.controller = new AbortController();
      this.openGate();
      this.status = "running";
      this.deps.bindApiHooks?.({
        onRateLimit: (waitMs) => {
          this.stats.rateLimits++;
          this.stats.rateLimitedMs += waitMs;
          this.stats.limitedUntil = this.now() + waitMs;
          this.delay.onTrouble();
          this.log("warn", "log.rateLimited", { seconds: Math.round(waitMs / 1e3) });
          this.emit();
        },
        onRetry: (reason, attempt, waitMs) => this.log("warn", "log.retry", { reason, attempt, seconds: (waitMs / 1e3).toFixed(1) })
      });
      this.log("info", options.dryRun ? "log.previewStart" : "log.start", { jobs: jobs.length });
      this.emit();
      let halted = false;
      const todo = jobs.filter((j3) => j3.status !== "done" && j3.status !== "skipped");
      for (const [n3, job] of todo.entries()) {
        job.startedAt ??= this.activeSince;
        job.queued = n3 > 0;
      }
      try {
        for (const job of todo) {
          if (this.unread.has(job)) continue;
          if (this.needsFollowers(job)) {
            this.fail(job, new IgApiError("refused", 0, "The follows must be cleaned first"));
            continue;
          }
          await this.waitWhilePaused();
          this.currentJob = job;
          this.unsure = /* @__PURE__ */ new Map();
          this.earlier = new Set(job.toCheck?.map(([id2]) => id2));
          this.forbidden = 0;
          job.status = "running";
          job.error = void 0;
          this.log("info", "log.jobStart", { label: job.target.label, index: jobs.indexOf(job) + 1, count: jobs.length });
          this.emit();
          try {
            try {
              if (job === todo[0] && !options.dryRun && todo.length > 1) await this.readAhead(todo);
              if (this.unread.has(job)) throw this.unread.get(job);
              await this.runJob(job);
              await this.driver?.finish?.(this.signal);
            } catch (err2) {
              await this.settleCount();
              throw err2;
            } finally {
              this.takeReturned(job, null);
              this.dropUnsure(job);
            }
            job.status = "done";
            this.log("success", "log.jobDone", {
              label: job.target.label,
              done: job.done,
              matched: job.matched,
              failed: job.failed,
              skipped: job.skipped
            });
          } catch (caught) {
            const err2 = hardened(caught);
            if (isAbortError(err2)) {
              job.status = "stopped";
              throw err2;
            }
            if (isFatal(err2)) {
              job.status = "stopped";
              job.error = err2.kind;
              this.stats.haltReason = err2.kind;
              halted = true;
              this.log("error", `log.halt.${err2.kind}`, { error: err2.message });
              throw err2;
            }
            this.fail(job, err2);
          } finally {
            if (job.status === "done") job.total = jobProcessed(job);
            this.events.onCheckpoint?.();
            this.emit();
          }
        }
      } catch (err2) {
        if (isAbortError(err2)) this.log("warn", "log.stopped");
        else if (!halted) this.log("error", "log.unexpected", { error: err2.message });
      } finally {
        if (this.status !== "paused") this.activeAccum += this.now() - this.activeSince;
        this.openGate();
        this.status = "finished";
        this.currentJob = null;
        this.stats.cooldownUntil = this.stats.limitedUntil = null;
        this.deps.bindApiHooks?.(void 0);
        this.computeStats();
        this.log("success", this.options.dryRun ? "log.previewFinished" : "log.finished", {
          done: this.stats.done,
          matched: this.stats.matched,
          failed: this.stats.failed,
          skipped: this.stats.skipped
        });
        this.events.onCheckpoint?.();
        this.emit();
      }
    }
    /**
     * Your followers tell who follows you back. When the follows could not all be cleaned, removing the
     * followers now would make everyone look like they don't, once the follows are taken up again.
     */
    needsFollowers(job) {
      return job.target.category === "followers" && this.options.filter.notFollowingBack && !this.options.dryRun && this.jobs.some((j3) => j3.target.category === "following" && (j3.status === "failed" || j3.partial));
    }
    fail(job, err2) {
      job.status = "failed";
      job.error = err2 instanceof IgApiError ? `${err2.kind}: ${err2.message}` : err2.message;
      this.log("error", err2 instanceof IgApiError && err2.kind === "drift" ? "log.jobDrift" : "log.jobFailed", {
        label: job.target.label,
        error: job.error
      });
    }
    /** Stopped or not, what was just done must be counted right. "Stop" doesn't cut this short, but it can't last either. */
    async settleCount() {
      const driver = this.driver;
      if (!driver?.finish) return;
      const limit = new AbortController();
      const timer = setTimeout(() => limit.abort(), COUNT_WITHIN);
      await driver.finish(limit.signal).catch(() => {
      });
      clearTimeout(timer);
    }
    prepare(job, driver) {
      return driver.prepare?.(job, this.signal, async () => {
        await this.checkpoint();
        await this.listWait(driver);
        await this.checkpoint();
      });
    }
    /**
     * Follows and saved posts carry no date: their lists are read before anything else, or what
     * you add while the other categories are being cleaned would go too. The first category is
     * among them, and waits for the others when it is not: its turn no longer comes at once.
     */
    async readAhead(jobs) {
      for (const job of jobs) {
        if (job.target.items) continue;
        await this.checkpoint();
        const driver = this.driver = this.drivers(job);
        if (driver.collectFirst !== true) continue;
        jobs[0].queued = true;
        try {
          await this.prepare(job, driver);
          job.target = { ...job.target, items: await this.collect(job, driver) };
          job.cursor = "i:0";
          this.ahead.add(job);
          this.events.onCheckpoint?.();
        } catch (err2) {
          if (isAbortError(err2) || isFatal(hardened(err2))) throw err2;
          job.total = null;
          this.unread.set(job, err2);
          if (job !== jobs[0]) this.fail(job, err2);
        }
      }
    }
    async runJob(job) {
      this.driver = null;
      await this.checkpoint();
      const driver = this.driver = this.drivers(job);
      const matcher = createMatcher(this.options.filter, { serverDates: job.target.items ? !!job.target.chosen : driver.serverDates });
      if (!job.target.items || driver.prepareItems && !this.ahead.has(job)) await this.prepare(job, driver);
      if (job.target.items) {
        const items = job.target.items;
        const doneKeys2 = job.target.verify && driver.rescan && !this.options.dryRun ? new Map(job.toCheck) : null;
        if (doneKeys2) job.cleaned = doneKeys2;
        await this.runItems(job, driver, items, matcher, true, doneKeys2);
        if (doneKeys2?.size) {
          await this.verifyItems(job, driver, matcher, doneKeys2);
          job.cursor = `i:${items.length}`;
        }
        job.cleaned = job.toCheck = void 0;
        return;
      }
      if (driver.collectFirst === true || driver.collectFirst === "clean" && !this.options.dryRun) {
        const collected = await this.collect(job, driver);
        job.target = { ...job.target, items: collected };
        job.cursor = "i:0";
        const cleaned = driver.rescan && !this.options.dryRun ? /* @__PURE__ */ new Map() : null;
        await this.runItems(job, driver, collected, matcher, false, cleaned);
        if (cleaned?.size) {
          await this.verifyItems(job, driver, matcher, cleaned);
          job.cursor = `i:${collected.length}`;
        }
        return;
      }
      const seen = /* @__PURE__ */ new Set();
      const doneKeys = /* @__PURE__ */ new Map();
      const { retries, passes } = this.passes(driver);
      for (let pass = job.pass ?? 1; pass <= passes; pass++) {
        job.pass = pass;
        if (pass > 1) {
          job.cursor = "";
          this.log("info", "log.rescan", { label: job.target.label, pass });
        }
        const acted = await this.runListing(job, driver, matcher, seen, doneKeys, pass, false, pass > retries);
        if (!acted) break;
      }
    }
    /** Passes that clean, then one more that only looks: what was done last must be checked too. */
    passes(driver) {
      if (this.options.dryRun || !driver.rescan) return { retries: 1, passes: 1 };
      const retries = Math.max(1, this.options.maxPasses);
      return { retries, passes: retries + 1 };
    }
    /** Verification passes for a preview selection: only items already cleaned that came back are retried. */
    async verifyItems(job, driver, matcher, doneKeys) {
      const seen = /* @__PURE__ */ new Set();
      const { retries, passes } = this.passes(driver);
      for (let pass = 2; pass <= passes; pass++) {
        job.pass = pass;
        job.cursor = "";
        this.log("info", "log.rescan", { label: job.target.label, pass });
        const acted = await this.runListing(job, driver, matcher, seen, doneKeys, pass, true, pass > retries);
        if (!acted) break;
      }
    }
    /**
     * Lists page by page and acts on matches as they come. With `onlyKnown`, only items of
     * `doneKeys` (cleaned earlier, now back) are considered. In the `last` pass, what is still
     * there is not tried again: nobody would check it, so it counts as failed.
     */
    async runListing(job, driver, matcher, seen, doneKeys, pass, onlyKnown, last) {
      let cursor = job.cursor ?? "";
      const read2 = /* @__PURE__ */ new Set([cursor]);
      let acted = 0;
      let batch = [];
      let listFailures = 0;
      const doubtful = this.unsure;
      this.unsure = /* @__PURE__ */ new Map();
      const back = /* @__PURE__ */ new Set();
      const send = async () => {
        const items = batch;
        batch = [];
        await this.flush(job, driver, items, doneKeys, (n3) => items.slice(0, n3).forEach((it) => back.delete(sameId(it))));
        acted += items.length;
      };
      try {
        for (; ; ) {
          await this.checkpoint();
          let page;
          try {
            page = await driver.list(job, cursor, this.signal);
            listFailures = 0;
          } catch (err2) {
            if (!(err2 instanceof IgApiError) || endsJob(err2) || ++listFailures >= MAX_LIST_FAILURES) throw err2;
            this.log("warn", "log.listRetry", { error: err2.message, attempt: listFailures });
            this.delay.onTrouble();
            await this.wait(this.options.listDelay * 3 * listFailures);
            continue;
          }
          if (page.total != null && pass === 1) job.total = Math.max(page.total, jobProcessed(job));
          if (pass > 1) {
            for (const it of page.items) {
              const id2 = sameId(it);
              const key = doneKeys.get(id2);
              if (key === void 0 || back.has(id2)) continue;
              back.add(id2);
              doubtful.delete(id2);
              this.takeBack(job, key, this.earlier.delete(id2));
            }
          }
          const met = /* @__PURE__ */ new Set();
          for (const it of page.items) {
            const id2 = sameId(it);
            if (met.has(id2)) continue;
            met.add(id2);
            if (back.has(id2)) {
              if (last) {
                seen.add(id2);
                back.delete(id2);
                doneKeys.delete(id2);
                this.count(job, "failed");
                this.log("error", "log.stillThere", { what: it.text.slice(0, 60) || it.owner || it.key });
                continue;
              }
              job.reappeared++;
              this.stats.reappeared++;
              this.log("warn", "log.reappeared", { label: job.target.label });
            } else if (seen.has(id2) || pass > 1 && onlyKnown) {
              continue;
            }
            if (!seen.has(id2)) {
              seen.add(id2);
              job.scanned++;
              this.stats.scanned++;
            }
            const reason = matcher(it);
            if (reason) {
              back.delete(id2);
              doneKeys.delete(id2);
              this.count(job, "skipped");
              continue;
            }
            if (this.options.dryRun) {
              this.count(job, "matched");
              this.record(it, job, "matched");
              continue;
            }
            batch.push(it);
            if (batch.length >= driver.batchSize) await send();
          }
          if (batch.length) await send();
          if (job.total !== null && jobProcessed(job) > job.total) job.total = jobProcessed(job);
          this.emit();
          if (page.cursor === null || read2.has(page.cursor)) break;
          cursor = page.cursor;
          read2.add(cursor);
          job.cursor = cursor;
          this.events.onCheckpoint?.();
          await this.listWait(driver);
        }
      } catch (err2) {
        for (let n3 = back.size; n3 > 0; n3--) this.count(job, "failed");
        for (const [id2, key] of doubtful) this.unsure.set(id2, key);
        throw err2;
      }
      return acted;
    }
    /** Lists every page before acting (follow lists, saved posts). */
    async collect(job, driver) {
      const out = [];
      const seen = /* @__PURE__ */ new Set();
      let cursor = "";
      const read2 = /* @__PURE__ */ new Set([cursor]);
      let failures = 0;
      let empty = 0;
      for (; ; ) {
        await this.checkpoint();
        let page;
        try {
          page = await driver.list(job, cursor, this.signal);
          failures = 0;
        } catch (err2) {
          if (!(err2 instanceof IgApiError) || endsJob(err2) || ++failures >= MAX_LIST_FAILURES) throw err2;
          this.log("warn", "log.listRetry", { error: err2.message, attempt: failures });
          await this.wait(this.options.listDelay * 3 * failures);
          continue;
        }
        for (const it of page.items) {
          if (seen.has(it.key)) continue;
          seen.add(it.key);
          out.push(it);
        }
        this.log("debug", "log.collecting", { label: job.target.label, n: out.length });
        job.total = page.total ?? out.length;
        this.emit();
        empty = page.items.length ? 0 : empty + 1;
        if (page.cursor === null || read2.has(page.cursor)) break;
        if (empty > MAX_EMPTY && driver.collectFirst === true) {
          job.partial = true;
          this.log("warn", "log.listCut", { label: job.target.label, n: out.length });
          break;
        }
        cursor = page.cursor;
        read2.add(cursor);
        await this.listWait(driver);
      }
      job.total = out.length;
      return out;
    }
    /** Known item lists: preview selection, data package, collected lists. */
    async runItems(job, driver, items, matcher, explicit, doneKeys = null) {
      job.total = items.length;
      this.emit();
      const start = Number(/^i:(\d+)$/.exec(job.cursor ?? "")?.[1] ?? 0);
      let batch = [];
      let places = [];
      for (let i5 = start; i5 < items.length; i5++) {
        await this.checkpoint();
        const it = items[i5];
        job.scanned++;
        this.stats.scanned++;
        const reason = matcher(it);
        if (reason) this.count(job, "skipped");
        else if (this.options.dryRun) {
          this.count(job, "matched");
          this.record(it, job, "matched");
        } else {
          batch.push(it);
          places.push(i5);
        }
        if (batch.length >= driver.batchSize || i5 === items.length - 1 && batch.length) {
          const at = places;
          await this.flush(job, driver, batch, doneKeys, (n3) => job.cursor = `i:${at[n3] ?? i5 + 1}`);
          batch = [];
          places = [];
        }
        if (!batch.length) job.cursor = `i:${i5 + 1}`;
        if (i5 % 25 === 24) this.events.onCheckpoint?.();
      }
      if (explicit) this.emit();
    }
    // ---- acting ----------------------------------------------------------------------------
    /** `counted` is told how many items of the batch are over, before the delay that follows. */
    async flush(job, driver, items, doneKeys, counted) {
      await this.checkpoint();
      const started = this.now();
      let outcomes = [];
      for (let attempt = 1; ; attempt++) {
        try {
          outcomes = await driver.act(job, items, this.signal);
          break;
        } catch (err2) {
          if (isAbortError(err2) || endsJob(err2)) throw err2;
          if (items.length > driver.batchSize) {
            for (const [k4, it] of items.entries()) await this.flush(job, driver, [it], doneKeys, () => counted?.(k4 + 1));
            return;
          }
          this.delay.onTrouble();
          if (attempt >= this.options.maxAttempts) {
            this.log("error", "log.actionFailed", { error: err2.message, n: items.length });
            outcomes = items.map(() => "failed");
            break;
          }
          await this.wait(this.options.actionDelay * driver.pace * attempt * this.delay.factor);
          await this.checkpoint();
        }
      }
      items.forEach((it, i5) => {
        const outcome = outcomes[i5] ?? "failed";
        const id2 = sameId(it);
        if (outcome === "uncertain") this.unsure.set(id2, it.key);
        if (outcome !== "done" && outcome !== "uncertain") doneKeys?.delete(id2);
        switch (outcome) {
          case "done":
          case "uncertain":
            this.count(job, "done");
            doneKeys?.set(id2, it.key);
            this.record(it, job, "done");
            this.delay.onSuccess();
            break;
          case "gone":
            this.count(job, "skipped");
            break;
          case "forbidden":
            this.count(job, "failed");
            this.log("warn", "log.forbidden", { what: it.owner || it.key });
            break;
          default:
            this.count(job, "failed");
            this.log("error", "log.itemFailed", { what: it.owner || it.key });
        }
      });
      counted?.(items.length);
      this.takeReturned(job, doneKeys);
      this.events.onCheckpoint?.();
      this.forbidden = outcomes.every((o5) => o5 === "forbidden") ? this.forbidden + 1 : 0;
      if (this.forbidden >= MAX_FORBIDDEN) throw new IgApiError("forbidden", 403, "Too many refusals in a row");
      if (driver.pacing) return this.keepRhythm(driver.pacing, items.length, Math.max(started, driver.actedAt ?? 0));
      this.sinceCooldown += items.length;
      await this.wait(this.options.actionDelay * driver.pace * this.delay.factor);
      await this.maybeCooldown();
    }
    /** Drivers with their own pacing: the time an action took counts, and breaks are short but regular. */
    async keepRhythm(pacing, acted, started) {
      const before = this.paced;
      this.paced += acted;
      const due = this.options.cooldownEvery > 0 && pacing.breaks.find((b3) => Math.floor(this.paced / b3.every) > Math.floor(before / b3.every));
      if (due) return this.takeBreak(due.ms, due.every);
      const spread = 1 + (Math.random() * 2 - 1) * pacing.jitter;
      const target2 = Math.max(pacing.floor, pacing.interval(this.options.actionDelay) * spread) * this.delay.factor;
      await this.wait(Math.max(0, target2 - (this.now() - started)));
    }
    async maybeCooldown() {
      const every = this.options.cooldownEvery;
      if (!every || this.sinceCooldown < every || this.options.dryRun) return;
      this.sinceCooldown = 0;
      await this.takeBreak(this.options.cooldownMs, every);
    }
    async takeBreak(ms, every) {
      this.stats.cooldownUntil = this.now() + ms;
      this.log("info", "log.cooldown", { time: formatDuration(ms), n: every });
      this.emit();
      try {
        await this.wait(ms);
      } finally {
        this.stats.cooldownUntil = null;
        this.emit();
      }
    }
    /** Counted as done, but it is still there. `earlier`: counted by the run before an interruption, not by this one. */
    takeBack(job, key, earlier = false) {
      if (!earlier) {
        job.done--;
        this.stats.done--;
      }
      this.events.onReturned?.(key, job);
    }
    /**
     * The job ended before a listing could settle the unclear answers: nothing proves these are gone.
     * The archive keeps them, as it may be their only copy.
     */
    dropUnsure(job) {
      if (!this.unsure.size) return;
      this.log("warn", "log.unconfirmed", { label: job.target.label, n: this.unsure.size });
      job.done -= this.unsure.size;
      this.stats.done -= this.unsure.size;
      for (let n3 = this.unsure.size; n3 > 0; n3--) this.count(job, "failed");
      this.unsure = /* @__PURE__ */ new Map();
    }
    /** Items the driver first believed done, then saw come back. */
    takeReturned(job, doneKeys) {
      for (const key of this.driver?.returned?.() ?? []) {
        doneKeys?.delete(key);
        this.takeBack(job, key);
        this.count(job, "failed");
      }
    }
    count(job, field) {
      job[field]++;
      this.stats[field]++;
      this.tick();
    }
    record(it, job, status) {
      this.events.onRecord?.({
        key: it.key,
        category: it.category,
        where: job.target.label,
        owner: it.owner,
        text: it.text,
        timestamp: it.timestamp !== null ? new Date(it.timestamp).toISOString() : "",
        url: it.url,
        thumb: it.thumb,
        kind: it.kind,
        mediaId: it.mediaId,
        userId: it.userId,
        threadId: it.threadId,
        status
      });
    }
    // ---- plumbing ---------------------------------------------------------------------------
    get signal() {
      return this.controller?.signal;
    }
    /** Between two steps: waits while paused, and throws if the run was stopped or must not go on. */
    async checkpoint() {
      await this.waitWhilePaused();
      this.deps.guard?.();
    }
    /** Delay between two pages. Sources with a pace of their own still leave half a second. */
    listWait(driver) {
      const { listDelay } = this.options;
      const ms = driver.listPace === void 0 ? listDelay : Math.max(500, listDelay * driver.listPace);
      return this.wait(ms * this.delay.factor);
    }
    async waitWhilePaused() {
      const signal = this.signal;
      if (signal?.aborted) throw new AbortedError();
      while (this.pauseGate) {
        await this.pauseGate;
        if (signal?.aborted) throw new AbortedError();
      }
    }
    wait(ms) {
      return this.sleep(Math.round(ms), this.signal);
    }
    tick() {
      const now = this.now();
      this.recent.push(now);
      while (this.recent.length > 2 && now - this.recent[0] > 12e4) this.recent.shift();
      if (this.recent.length > 200) this.recent.shift();
      this.emit();
    }
    computeStats() {
      const s5 = this.stats;
      s5.processed = s5.done + s5.failed + s5.skipped + s5.matched;
      if (s5.limitedUntil !== null && this.now() >= s5.limitedUntil) s5.limitedUntil = null;
      s5.elapsedMs = this.activeAccum + (this.status === "running" ? this.now() - this.activeSince : 0);
      const base = this.options?.actionDelay ?? 0;
      s5.delay = Math.round((this.driver?.pacing?.interval(base) ?? base) * this.delay.factor);
      const r4 = this.recent;
      const span = r4.length >= 2 ? r4[r4.length - 1] - r4[0] : 0;
      s5.speedPerMin = span > 0 ? Math.round((r4.length - 1) / span * 6e4) : 0;
      const known = this.jobs.filter((j3) => j3.total !== null);
      s5.total = known.length === this.jobs.length && known.length ? known.reduce((sum, j3) => sum + (j3.total ?? 0), 0) : null;
      const remaining2 = s5.total !== null ? Math.max(0, s5.total - s5.processed) : null;
      s5.etaMs = remaining2 !== null && s5.speedPerMin > 0 ? remaining2 / s5.speedPerMin * 6e4 : null;
    }
    emit() {
      this.computeStats();
      this.events.onUpdate?.();
    }
    log(level, key, params) {
      this.events.onLog?.(level, key, params);
    }
  };

  // src/core/dms.ts
  var flag = (name) => `__relay_internal__pv__${name}relayprovider`;
  var PAGE_COUNT = { [flag("IGDInitialMessagePageCount")]: 20 };
  var REPLY_GROUPING = { [flag("IGDStoryReplyGroupingEnabled")]: false };
  var THEMES = { [flag("IGDEnableOffMsysChatThemesQE")]: false };
  var DETAIL_FLAGS = {
    ...PAGE_COUNT,
    ...REPLY_GROUPING,
    ...THEMES,
    [flag("IGDHideSeenWhenReadReceiptsOffGK")]: false,
    [flag("IGDSafetyNoticesWebEnabled")]: false
  };
  var DM_OPERATIONS = {
    detail: {
      name: "IGDThreadDetailQuery",
      root: "get_slide_thread_nullable",
      documents: [
        { docId: "29251507271144508", flags: DETAIL_FLAGS },
        { docId: "29293392310330710", flags: DETAIL_FLAGS },
        { docId: "37117700834487428", flags: { ...PAGE_COUNT, ...THEMES, [flag("PolarisAIGMAccountLabelEnabled")]: false } }
      ]
    },
    list: {
      name: "IGDMessageListOffMsysQuery",
      root: "fetch__SlideThread",
      documents: [
        { docId: "40498074069838002", flags: { ...PAGE_COUNT, ...REPLY_GROUPING } },
        { docId: "40483612347953686", flags: { ...PAGE_COUNT, ...REPLY_GROUPING } },
        { docId: "27502152406082940", flags: PAGE_COUNT }
      ]
    },
    unsend: {
      name: "IGDMessageUnsendDialogOffMsysMutation",
      root: "direct_unsend_message",
      mutation: true,
      documents: [{ docId: "26948700068153789", flags: {} }]
    }
  };
  var id = (v4) => {
    const text2 = typeof v4 === "string" ? v4.trim() : typeof v4 === "number" && Number.isSafeInteger(v4) ? String(v4) : "";
    return text2 && text2 !== "0" ? text2 : null;
  };
  var text = (v4) => typeof v4 === "string" ? v4.trim() : "";
  var UNSEND_CAPABILITY = 16n;
  function unsendAllowed(raw) {
    if (/TEEN_INTERACTION/.test(String(raw?.reachability_status ?? ""))) return false;
    const bits2 = raw?.ig_thread_capabilities?.capabilities_0;
    if (bits2 === void 0 || bits2 === null || bits2 === "") return null;
    try {
      return (BigInt(bits2) & UNSEND_CAPABILITY) !== 0n;
    } catch {
      return null;
    }
  }
  function parseThread(raw, key, meId) {
    const drift = (why) => new IgApiError("drift", 200, `Conversation: ${why}`);
    if (!raw || typeof raw !== "object") throw drift("empty answer");
    const viewerId = id(raw.viewer?.id) ?? id(raw.viewer_id);
    if (viewerId !== meId) throw drift("seen by another account");
    const fbid = id(raw.thread_fbid);
    if (!fbid || !/^\d+$/.test(fbid)) throw drift("no id");
    if (id(raw.thread_key) !== key && fbid !== key) throw drift("not the one asked for");
    const viewerFbid = id(raw.viewer?.interop_messaging_user_fbid);
    const users = Array.isArray(raw.users) ? raw.users.filter(Boolean) : [];
    const others = users.filter((u4) => id(u4.id) !== meId);
    if (viewerFbid && others.some((u4) => id(u4.interop_messaging_user_fbid) === viewerFbid)) throw drift("ambiguous members");
    const longId = id(raw.thread_id);
    const names = others.map((u4) => text(u4.username) || text(u4.full_name)).filter(Boolean);
    const isGroup = raw.is_group === true || others.length > 1;
    return {
      key,
      fbid,
      longId: longId && /^\d{30,}$/.test(longId) && longId !== key && longId !== fbid ? longId : null,
      viewerId: meId,
      viewerFbid,
      viewer: {
        username: text(raw.viewer?.username) || void 0,
        full_name: text(raw.viewer?.full_name) || void 0,
        profile_pic_url: text(raw.viewer?.profile_pic_url) || void 0
      },
      title: isGroup && text(raw.thread_title) || names.slice(0, 4).join(", ") || text(raw.thread_title),
      partner: isGroup ? "" : text(others[0]?.username),
      isGroup,
      canUnsend: unsendAllowed(raw)
    };
  }
  function parseConnection(raw) {
    if (!raw || !Array.isArray(raw.edges)) throw new IgApiError("fail", 200, "Messages missing from the answer");
    const info = raw.page_info ?? {};
    const more = info.has_next_page !== false;
    const next = more ? text(info.end_cursor) || null : null;
    const nodes = raw.edges.map((e4) => e4?.node).filter(Boolean);
    return { nodes, next, broken: more && !next, lost: raw.edges.length - nodes.length };
  }
  function authorship(node, thread) {
    const fbid = id(node?.sender_fbid);
    const igid = id(node?.sender?.igid);
    const byFbid = fbid && thread.viewerFbid ? fbid === thread.viewerFbid : null;
    const byIgid = igid ? igid === thread.viewerId : null;
    if (byFbid === null && byIgid === null) return "unclear";
    if (byFbid !== null && byIgid !== null && byFbid !== byIgid) return "unclear";
    return byFbid ?? byIgid ? "mine" : "other";
  }
  var isNotice = (node) => node?.content?.__typename === "SlideMessageAdminText" || /_XMAT$/.test(String(node?.content_type ?? ""));
  var isFleeting = (node) => !!(id(node.expiration_timestamp_ms) || id(node.view_expiration_timestamp_ms)) || /Raven/.test(String(node.content?.__typename ?? ""));
  function kindOf(node) {
    const type = `${node.content?.__typename ?? ""} ${node.content_type ?? ""}`;
    const target2 = text(node.content?.xma?.target_url);
    if (/SlideMessageText\b/.test(type)) return /^https?:\/\/\S+$/.test(text(node.text_body)) ? "link" : "text";
    if (/Audio/i.test(type)) return "voice";
    if (/Video(s)?Content|\bVIDEOS?\b/.test(type)) return "video";
    if (/ImageContent|\bIMAGES?\b/.test(type)) return "photo";
    if (/MultiMedia/i.test(type)) return "carousel";
    if (/\/reel\//.test(target2)) return "reel";
    if (/Sticker|AnimatedMedia/i.test(type)) return "media";
    return target2 ? "link" : "other";
  }
  function bodyOf(node) {
    const own = text(node.text_body) || text(node.content?.text_body) || text(node.content?.xma_text_body);
    const xma = node.content?.xma;
    if (!xma) return own.slice(0, 1e3);
    const from = text(xma.header_title_text);
    const shared = [from, text(xma.title_text), text(xma.caption_body_text)].filter((x5, i5, all) => x5 && all.indexOf(x5) === i5).join(" — ");
    return [own, shared || text(xma.target_url)].filter(Boolean).join("\n").slice(0, 1e3);
  }
  function thumbOf(node) {
    const c4 = node.content ?? {};
    const url = text(c4.xma?.preview_image?.url) || text(c4.xma?.xmaPreviewImage?.url) || text(c4.attachments?.[0]?.preview_cdn_url) || text(c4.videos?.[0]?.preview_cdn_url);
    return /^https:\/\//.test(url) ? url : null;
  }
  function readMessages(nodes, thread) {
    const counts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
    const items = [];
    let oldest = null;
    for (const node of nodes) {
      const time = Number(node.timestamp_ms);
      const dated = Number.isFinite(time) && time > 0;
      if (dated) oldest = oldest === null ? time : Math.min(oldest, time);
      const home = id(node.thread_fbid);
      if (home && home !== thread.fbid) continue;
      if (isNotice(node) || node.tombstone_reason) continue;
      counts.read++;
      const who = authorship(node, thread);
      if (who === "other") continue;
      const key = id(node.message_id) ?? (text(node.id).startsWith("mid.") ? text(node.id) : null);
      if (who === "unclear" || !key || !node.content) {
        counts.unclear++;
        continue;
      }
      const kind = kindOf(node);
      const body = bodyOf(node);
      if (isFleeting(node) || kind === "text" && !body) {
        counts.hidden++;
        continue;
      }
      counts.mine++;
      items.push({
        key,
        category: "dms",
        threadId: thread.key,
        text: body,
        owner: thread.partner,
        timestamp: dated ? time : null,
        url: `https://www.instagram.com/direct/t/${thread.key}/`,
        thumb: thumbOf(node),
        kind
      });
    }
    return { items, counts, oldest };
  }
  var sentBefore = (items, limit) => items.filter((it) => limit === null || it.timestamp === null || it.timestamp <= limit);
  var PAGE_KEY = "dm-";
  var DM_PACING = {
    interval: (delay) => Math.max(800, delay <= 3500 ? delay / 3 + 333 : delay - 2e3),
    jitter: 0.25,
    floor: 800,
    breaks: [{ every: 250, ms: 18e4 }, { every: 50, ms: 3e4 }]
  };
  var LIMIT_PAUSE = 15 * 6e4;
  var LIMIT_WINDOW = 50;
  var MANY = 600;
  var SEARCH_PAUSE = 600;
  var SEARCH_PAGES = 25;
  var CODE_UNAVAILABLE = 1357031;
  var proofs = /* @__PURE__ */ new Map();
  function createDmDriver(ctx) {
    const sleep2 = ctx.sleep ?? sleep;
    const now = ctx.now ?? Date.now;
    let thread = null;
    let head = null;
    let page = null;
    let counts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
    let cursors = /* @__PURE__ */ new Set();
    let incomplete = false;
    let oldestDone = null;
    let newestDone = null;
    let openFailures = 0;
    let unsent = 0;
    let refusals = 0;
    let lastCode;
    let limits = 0;
    let sinceLimit = 0;
    const proven = (t5) => {
      const space = `${t5.viewerId}:${t5.key}`;
      let map = proofs.get(space);
      if (!map) proofs.set(space, map = /* @__PURE__ */ new Map());
      return map;
    };
    const keyOf = (job) => {
      if (!job.target.threadId) throw new IgApiError("refused", 0, "No conversation selected");
      return job.target.threadId;
    };
    function account() {
      const me = ctx.meId();
      if (!me) throw new IgApiError("login", 401, "No logged-in account");
      const expected = [ctx.pageAccount?.(), thread?.viewerId];
      if (expected.some((x5) => x5 && x5 !== me)) throw new IgApiError("account", 401, "Another account is logged in: reload the page");
      return me;
    }
    async function open(job, signal, waits = signal) {
      const me = account();
      const key = keyOf(job);
      const answer = await ctx.api.graphql(DM_OPERATIONS.detail, { min_uq_seq_id: null, thread_fbid: key }, signal, waits);
      const raw = answer?.as_ig_direct_thread ?? null;
      const opened = parseThread(raw, key, me);
      const firstTime = !thread;
      thread = opened;
      head = parseConnection(raw.slide_messages);
      if (firstTime) {
        ctx.onThread?.(job, opened);
        if (opened.canUnsend === false) ctx.log("warn", "log.dmNoUnsend");
      }
      return opened;
    }
    async function ensureOpen(job, signal) {
      if (thread) return thread;
      try {
        const opened = await open(job, signal);
        openFailures = 0;
        return opened;
      } catch (err2) {
        if (err2 instanceof IgApiError && !endsJob(err2) && ++openFailures >= 3) {
          throw new IgApiError("refused", err2.status, `The conversation can't be opened: ${err2.message}`, void 0, err2.code);
        }
        throw err2;
      }
    }
    async function readPage(t5, after, signal, waits = signal) {
      const answer = await ctx.api.graphql(DM_OPERATIONS.list, {
        after,
        before: null,
        first: 20,
        last: null,
        newer_than_message_id: null,
        older_than_message_id: null,
        id: t5.fbid
      }, signal, waits);
      return parseConnection(answer?.as_ig_direct_thread?.slide_messages);
    }
    async function nearNewestDone(t5, after, signal) {
      try {
        const found = await readPage(t5, after, signal);
        return found.nodes.length ? found : null;
      } catch (err2) {
        if (isAbortError(err2) || isFatal(err2)) throw err2;
        return null;
      }
    }
    async function stillThere(job, key, signal) {
      const t5 = thread;
      const proof = proven(t5).get(key);
      let after = proof.after;
      let restarted = !after;
      let lost = false;
      const seen = /* @__PURE__ */ new Set();
      try {
        for (let pages = 0; pages < SEARCH_PAGES; pages++) {
          if (pages) await sleep2(SEARCH_PAUSE, signal);
          const look = pages ? signal : new AbortController().signal;
          await ctx.gate?.().catch((err2) => {
            if (pages || !isAbortError(err2)) throw err2;
          });
          account();
          let current;
          if (after) current = await readPage(t5, after, look, signal);
          else {
            await open(job, look, signal);
            current = head;
          }
          if (current.nodes.some((n3) => (id(n3.message_id) ?? text(n3.id)) === key && !n3.tombstone_reason)) return true;
          if (current.lost) lost = true;
          if (!current.nodes.length && !restarted) {
            restarted = true;
            after = "";
            continue;
          }
          restarted = true;
          const { oldest } = readMessages(current.nodes, t5);
          if (proof.time !== null && oldest !== null && oldest < proof.time) return lost ? null : false;
          if (!current.next) return current.broken || lost ? null : false;
          if (seen.has(current.next)) return null;
          seen.add(current.next);
          after = current.next;
        }
        return null;
      } catch (err2) {
        if (isAbortError(err2) || isFatal(err2)) throw err2;
        return null;
      }
    }
    async function unsendOne(job, it, signal) {
      const t5 = thread;
      let code;
      let reason = "";
      for (let attempt = 1; attempt <= 2; attempt++) {
        throwIfAborted(signal);
        await ctx.gate?.();
        const early = DM_PACING.floor - (now() - (driver.actedAt ?? -Infinity));
        if (early > 0) await sleep2(early, signal);
        account();
        driver.actedAt = now();
        reason = "no confirmation";
        code = void 0;
        try {
          const ok = await ctx.api.graphql(DM_OPERATIONS.unsend, { message_id: it.key, send_data: { thread_id: t5.longId } });
          if (ok === true) return "done";
        } catch (err2) {
          if (!(err2 instanceof IgApiError)) throw err2;
          if (err2.kind === "rate") {
            if (limits > 0 && sinceLimit < LIMIT_WINDOW) {
              throw new IgApiError("blocked", err2.status, `${err2.message}, again after a pause`, void 0, err2.code);
            }
            limits++;
            sinceLimit = 0;
            await ctx.api.limitPause(err2.retryAfterMs ?? LIMIT_PAUSE, "unsend", signal);
            attempt = 0;
            continue;
          }
          if (isFatal(err2) || err2.kind === "drift") throw err2;
          code = err2.code;
          reason = err2.message;
        }
        const there = await stillThere(job, it.key, signal);
        if (there === false) return "done";
        if (there === null) break;
        if (attempt === 1) await sleep2(2e3, signal);
      }
      lastCode = code;
      ctx.log("warn", "log.dmRefused", { reason: code ? `${reason} (${code})` : reason });
      return "failed";
    }
    function track(outcome, it) {
      if (outcome !== "done") {
        refusals++;
        return;
      }
      unsent++;
      sinceLimit++;
      refusals = 0;
      if (it.timestamp !== null) {
        oldestDone = oldestDone === null ? it.timestamp : Math.min(oldestDone, it.timestamp);
        if (!newestDone || it.timestamp > newestDone.time) newestDone = proven(thread).get(it.key) ?? null;
      }
      if (unsent === MANY) ctx.log("warn", "log.dmMany", { n: MANY });
    }
    function checkRefusals() {
      const limit = unsent === 0 || lastCode === CODE_UNAVAILABLE ? 3 : 5;
      if (refusals < limit) return;
      ctx.log("error", "log.dmStopped", { n: refusals });
      throw new IgApiError("refused", 0, `${refusals} refusals in a row`);
    }
    const driver = {
      batchSize: 1,
      pace: 1,
      serverDates: false,
      pacing: DM_PACING,
      listPace: 0.3,
      collectFirst: "clean",
      rescan: true,
      async prepare(job, signal) {
        if (page) return;
        try {
          await open(job, signal);
        } catch (err2) {
          if (!(err2 instanceof IgApiError) || err2.kind !== "drift" && err2.kind !== "fail") throw err2;
          page = openPage(job);
          if (!page) throw err2;
          ctx.log("warn", "log.dmPageMode", { reason: err2.message });
          usePage(job, page);
        }
      },
      async list(job, cursor, signal) {
        account();
        if (page) return page.list(job, cursor, signal);
        const verifying = (job.pass ?? 1) > 1;
        let from = cursor;
        let raw;
        if (cursor === "") {
          counts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
          cursors = /* @__PURE__ */ new Set();
          incomplete = false;
          if (!head || !thread || verifying) await open(job, signal);
          raw = head;
          head = null;
          const shortcut = verifying && newestDone?.after ? await nearNewestDone(thread, newestDone.after, signal) : null;
          if (shortcut) {
            raw = shortcut;
            from = newestDone.after;
          }
        } else raw = await readPage(await ensureOpen(job, signal), cursor, signal);
        const t5 = thread;
        const { items, counts: found, oldest } = readMessages(raw.nodes, t5);
        const known = proven(t5);
        for (const it of items) known.set(it.key, { after: from, time: it.timestamp });
        for (const k4 of ["read", "mine", "hidden", "unclear"]) counts[k4] += found[k4];
        counts.read += raw.lost;
        counts.unclear += raw.lost;
        if (raw.lost) incomplete = true;
        const looped = raw.next !== null && cursors.has(raw.next);
        if (raw.next) cursors.add(raw.next);
        const broken = raw.broken || looped;
        let next = looped ? null : raw.next;
        const { after } = computeRange(ctx.filter());
        if (next && oldest !== null && after !== null && oldest <= after) next = null;
        if (next && oldest !== null && verifying && oldestDone !== null && oldest < oldestDone) next = null;
        if (!verifying) {
          ctx.onListing?.(job, { ...counts, complete: !next && !broken && !incomplete, source: "api" });
          if (!next && (broken || incomplete)) ctx.log("warn", "log.dmIncomplete", { n: counts.read });
          if (!next) ctx.log("info", "log.dmRead", { read: counts.read, mine: counts.mine, hidden: counts.hidden, unclear: counts.unclear });
        }
        return { items: verifying ? items : sentBefore(items, startLimit(job, ctx.api.clockGap)), cursor: next };
      },
      async act(job, items, signal) {
        account();
        if (!page && items.some((it) => it.key.startsWith(PAGE_KEY))) {
          page = openPage(job);
          if (!page) throw new IgApiError("refused", 0, "The conversation is no longer open");
          usePage(job, page);
        }
        if (page) return page.act(job, items, signal);
        const t5 = await ensureOpen(job, signal);
        if (!t5.longId) throw new IgApiError("drift", 200, "Conversation: no long id, unsending is impossible");
        const out = [];
        for (const it of items) {
          const mine = it.threadId === t5.key && proven(t5).has(it.key);
          if (!mine) {
            ctx.log("warn", "log.dmNotProven");
            out.push("failed");
            continue;
          }
          checkRefusals();
          const outcome = await unsendOne(job, it, signal);
          track(outcome, it);
          out.push(outcome);
        }
        return out;
      },
      returned: () => page?.returned?.() ?? [],
      finish: async (signal) => void await page?.finish?.(signal)
    };
    const openPage = (job) => ctx.pageDriver?.(job, {
      log: ctx.log,
      gate: ctx.gate,
      onListing: (listing) => ctx.onListing?.(job, listing),
      since: () => computeRange(ctx.filter()).after,
      clockGap: () => ctx.api.clockGap
    }) ?? null;
    function usePage(job, p5) {
      ctx.onScreen?.(job);
      driver.listPace = p5.listPace;
      driver.pacing = p5.pacing;
      driver.pace = p5.pace;
      driver.collectFirst = p5.collectFirst;
      driver.rescan = p5.rescan;
    }
    return driver;
  }

  // src/core/drivers.ts
  async function single(run2) {
    try {
      await run2();
      return "done";
    } catch (err2) {
      if (isAbortError(err2)) throw err2;
      if (err2 instanceof IgApiError) {
        if (endsJob(err2)) throw err2;
        if (err2.kind === "notfound") return "gone";
        if (err2.kind === "forbidden") return "forbidden";
      }
      return "failed";
    }
  }
  async function each(items, fn) {
    const out = [];
    for (const it of items) out.push(await fn(it));
    return out;
  }
  function needMe(ctx) {
    const me = ctx.meId();
    if (!me) throw new IgApiError("login", 401, "No logged-in account");
    return me;
  }
  var nextCursor = (more, next) => more !== false && next !== null && next !== void 0 && next !== "" ? String(next) : null;
  function listed(list) {
    if (!Array.isArray(list)) throw new IgApiError("drift", 200, "The answer has no list");
    return list;
  }
  function activityDriver(ctx, kind) {
    const BATCH = kind === "comments" ? 10 : 25;
    let bulkBroken = false;
    let alone2 = 0;
    const query = (job) => {
      const oldestFirst = ctx.oldestFirst();
      const { start, end } = activityWindow(ctx.filter());
      const limit = startLimit(job, ctx.api.clockGap, oldestFirst);
      const seconds = limit === null ? -1 : Math.floor(limit / 1e3);
      return { oldestFirst, start, end: seconds < 0 ? end : end < 0 ? seconds : Math.min(end, seconds) };
    };
    const checkedLater = (job, items) => !job.target.items || !!job.target.verify && !items.some((it) => it.key.endsWith("_0"));
    const singleAction = (it, signal) => single(() => kind === "comments" ? ctx.api.deleteComment(it.mediaId, it.key, signal) : ctx.api.unlike(it.mediaId, signal));
    const driver = {
      batchSize: BATCH,
      pace: 1.5,
      serverDates: true,
      rescan: true,
      async list(job, cursor, signal) {
        const next = cursor ? JSON.parse(cursor) : null;
        const asked = query(job);
        let page = await ctx.api.activityPage(kind, next, asked, job.ids ?? [], signal);
        if (!next && Math.abs(query(job).end - asked.end) > 5) page = await ctx.api.activityPage(kind, null, query(job), page.ids, signal);
        job.ids = page.ids;
        if (page.unreadable && !page.items.length) {
          throw new IgApiError("drift", 200, "Your activity answered in a format Uninstagram cannot read");
        }
        return { items: page.items, cursor: page.next ? JSON.stringify(page.next) : null };
      },
      async act(job, items, signal) {
        if (!bulkBroken && !alone2) {
          try {
            if (!job.ids?.length) job.ids = (await ctx.api.activityPage(kind, null, query(job), [], signal)).ids;
            const res = await ctx.api.activityAction(kind, items, query(job), job.ids, signal);
            if (res.uncertain && kind === "likes" && !checkedLater(job, items)) {
              alone2 = items.length;
              driver.batchSize = 1;
              if (items.length > 1) throw new IgApiError("fail", 500, "No clear answer");
            } else return items.map(() => res.uncertain ? "uncertain" : "done");
          } catch (err2) {
            if (!(err2 instanceof IgApiError) || err2.kind !== "drift") throw err2;
            bulkBroken = true;
            driver.batchSize = 1;
            ctx.log("warn", "log.bulkFallback", { error: err2.message });
            if (items.length > 1) throw new IgApiError("fail", err2.status, "Bulk action not available");
          }
        }
        const outcomes = await each(items, (it) => singleAction(it, signal));
        if (alone2 && (alone2 = Math.max(0, alone2 - items.length)) === 0 && !bulkBroken) driver.batchSize = BATCH;
        return outcomes;
      }
    };
    return driver;
  }
  function postsDriver(ctx) {
    return {
      batchSize: 1,
      pace: 2,
      serverDates: false,
      async list(job, cursor, signal) {
        const res = await ctx.api.userFeed(needMe(ctx), cursor || void 0, signal);
        const limit = startLimit(job, ctx.api.clockGap);
        const all = listed(res.items);
        const own = all.filter((m5) => !m5.user?.pk || String(m5.user.pk) === ctx.meId());
        if (own.length < all.length) ctx.log("info", "log.othersPosts", { n: all.length - own.length });
        const items = own.map((m5) => mediaItem(m5, "posts")).filter((it) => limit === null || it.timestamp === null || it.timestamp <= limit);
        return { items, cursor: nextCursor(res.more_available, res.next_max_id) };
      },
      act: (job, items, signal) => each(items, (it) => single(() => job.target.postAction === "archive" ? ctx.api.archivePost(it.mediaId, signal) : ctx.api.deletePost(it.mediaId, it.kind, signal)))
    };
  }
  function savedDriver(ctx) {
    return {
      batchSize: 1,
      pace: 1,
      serverDates: false,
      collectFirst: true,
      async list(_job, cursor, signal) {
        const res = await ctx.api.savedFeed(cursor || void 0, signal);
        return { items: listed(res.items).map((m5) => mediaItem(m5, "saved")), cursor: nextCursor(res.more_available, res.next_max_id) };
      },
      act: (_job, items, signal) => each(items, (it) => single(() => ctx.api.unsave(it.mediaId, signal)))
    };
  }
  async function withUserId(ctx, it, signal) {
    if (it.userId) return it.userId;
    try {
      const u4 = await ctx.api.userByUsername(it.owner, signal);
      if (u4.is_verified && ctx.filter().skipVerified) {
        ctx.log("info", "log.verifiedKept", { what: it.owner });
        return null;
      }
      it.userId = u4.pk;
      return u4.pk;
    } catch (err2) {
      if (err2 instanceof IgApiError && err2.kind === "notfound") return null;
      throw err2;
    }
  }
  function followingDriver(ctx) {
    let followers = null;
    return {
      batchSize: 1,
      pace: 4,
      serverDates: false,
      collectFirst: true,
      prepareItems: true,
      async prepare(job, signal, step) {
        followers = null;
        if (!ctx.filter().notFollowingBack) return;
        const given = job.target.items;
        if (given && !job.resumed && given.every((it) => it.userId)) return;
        const me = needMe(ctx);
        const set = /* @__PURE__ */ new Set();
        const names = /* @__PURE__ */ new Set();
        const read2 = /* @__PURE__ */ new Set();
        let cursor = "";
        while (cursor !== null) {
          read2.add(cursor);
          const res = await ctx.api.followers(me, cursor || void 0, signal);
          if (!Array.isArray(res.users)) throw new IgApiError("drift", 200, "Your followers can’t be read");
          for (const u4 of res.users) {
            set.add(String(u4.pk));
            if (u4.username) names.add(u4.username.toLowerCase());
          }
          ctx.log("debug", "log.loadingFollowers", { n: set.size });
          cursor = nextCursor(void 0, res.next_max_id);
          if (cursor === null) break;
          if (read2.has(cursor)) throw new IgApiError("drift", 200, "Your followers can’t be read to the end");
          await step();
        }
        if (!set.size) throw new IgApiError("drift", 200, "No follower found: impossible to know who follows you back");
        followers = set;
        for (const it of given ?? []) {
          it.flags = { ...it.flags, followsYou: !!it.userId && set.has(it.userId) || names.has(it.owner.toLowerCase()) };
        }
        ctx.log("info", "log.followersLoaded", { n: set.size });
      },
      async list(_job, cursor, signal) {
        const res = await ctx.api.following(needMe(ctx), cursor || void 0, signal);
        const items = listed(res.users).map((u4) => userItem(u4, "following", followers ? { followsYou: followers.has(String(u4.pk)) } : {}));
        return { items, cursor: nextCursor(void 0, res.next_max_id) };
      },
      act: (_job, items, signal) => each(items, async (it) => {
        const id2 = await withUserId(ctx, it, signal);
        return id2 ? single(() => ctx.api.unfollow(id2, signal)) : "gone";
      })
    };
  }
  function followersDriver(ctx) {
    return {
      batchSize: 1,
      pace: 4,
      serverDates: false,
      collectFirst: true,
      async list(_job, cursor, signal) {
        const res = await ctx.api.followers(needMe(ctx), cursor || void 0, signal);
        return { items: listed(res.users).map((u4) => userItem(u4, "followers", { followsYou: true })), cursor: nextCursor(void 0, res.next_max_id) };
      },
      act: (_job, items, signal) => each(items, async (it) => {
        const id2 = await withUserId(ctx, it, signal);
        return id2 ? single(() => ctx.api.removeFollower(id2, signal)) : "gone";
      })
    };
  }
  function createDrivers(ctx) {
    const cache = /* @__PURE__ */ new WeakMap();
    return (job) => {
      const category = job.target.category;
      let d4 = cache.get(job);
      if (d4) return d4;
      switch (category) {
        case "comments":
          d4 = activityDriver(ctx, "comments");
          break;
        case "likes":
          d4 = activityDriver(ctx, "likes");
          break;
        case "posts":
          d4 = postsDriver(ctx);
          break;
        case "saved":
          d4 = savedDriver(ctx);
          break;
        case "following":
          d4 = followingDriver(ctx);
          break;
        case "followers":
          d4 = followersDriver(ctx);
          break;
        case "dms": {
          if (!ctx.dms) throw new IgApiError("fail", 0, "Direct messages are not available here");
          d4 = ctx.dms();
          break;
        }
      }
      cache.set(job, d4);
      return d4;
    };
  }

  // src/platform/dmPage.ts
  var BUSY = "data-uig-busy";
  var ARTICLE = '[role="article"][aria-roledescription]';
  var fold = (s5) => (s5 ?? "").normalize("NFC").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
  var UNSEND_WORDS = [
    "unsend",
    "annuler l'envoi",
    "annuler l'envoi du message",
    "retirer",
    "annulla invio",
    "retirar",
    "deshacer",
    "deshacer envío",
    "anular envío",
    "zurücknehmen",
    "nachricht zurückrufen",
    "cancelar envio",
    "ongedaan maken"
  ];
  var CANCEL_WORDS = ["cancel", "annuler", "annulla", "cancelar", "abbrechen", "annuleren"];
  var OPTIONS_RE = /options? (for|pour|per|para|für|voor)\b.*?\bmess[a-z]*|options? (du|de|del) (message|mensaje)|opzioni .*?messaggio|opciones .*?mensaje|opções .*?mensagem|optionen .*?nachricht/;
  var keys = {};
  function react(el, kind) {
    const host = el;
    const known = keys[kind];
    if (known && host[known]) return host[known];
    const key = Object.keys(host).find((k4) => k4.startsWith(`__react${kind}$`));
    if (!key) return null;
    keys[kind] = key;
    return host[key];
  }
  function* owners(el) {
    let from = el;
    while (from && !react(from, "Fiber")) from = from.parentElement;
    let fiber = from && react(from, "Fiber");
    for (let n3 = 0; fiber && n3 < 500; fiber = fiber.return, n3++) {
      const props = fiber.memoizedProps;
      if (!props || typeof props !== "object") continue;
      yield props;
      if (props.currentMessageRef) return;
    }
  }
  var bare = (v4) => typeof v4 === "string" && v4 ? v4.replace(/^SlideMessage:/, "") : null;
  var idsOf = (ref) => [ref?.id, ref?.message_id, ref?.__id].map(bare).filter((x5) => !!x5);
  function same(ids, ref) {
    const own = idsOf(ref);
    return own.length ? own.some((x5) => ids.has(x5)) : null;
  }
  function about(el, ids) {
    let sure = null;
    for (const p5 of owners(el)) {
      for (const ref of [p5.messageRef, p5.slideMessageRef, p5.currentMessageRef, p5.entryPointParams]) {
        const answer = ref ? same(ids, ref) : null;
        if (answer === false) return false;
        if (answer) sure = true;
      }
    }
    return sure;
  }
  var listRoot = () => document.querySelector('[data-pagelet="IGDMessagesList"]') ?? document.querySelector('[role="main"]');
  function rowAt(el) {
    let fiber = react(el, "Fiber")?.return ?? null;
    for (let n3 = 0; fiber && typeof fiber.type !== "string" && n3 < 12; fiber = fiber.return, n3++) {
      const ref = fiber.memoizedProps?.currentMessageRef;
      if (!ref) continue;
      const ids = idsOf(ref);
      if (!ids.length) return null;
      return { el, id: ids[0], ids: new Set(ids), notice: !!react(el, "Props")?.children?.props?.children?.props?.slideMessageAdminText };
    }
    return null;
  }
  function triggers(el) {
    const children = react(el, "Props")?.children;
    return Array.isArray(children) ? children.flat().map((c4) => c4?.props).filter((p5) => typeof p5?.hasMore === "boolean") : [];
  }
  function scan() {
    const out = { rows: [], above: null, below: null, loading: false };
    const visit = (el, depth) => {
      const row = rowAt(el);
      if (row) return void out.rows.push(row);
      if (out.above === null) {
        const [above, below] = triggers(el);
        if (above) out.above = above.hasMore || above.isLoading === true;
        if (below) out.below = below.hasMore || below.isLoading === true;
        out.loading = above?.isLoading === true || below?.isLoading === true;
      }
      if (depth < 60) for (const child of el.children) visit(child, depth + 1);
    };
    const root = listRoot();
    if (root) visit(root, 0);
    return out;
  }
  var visible = (el) => el.isConnected && el.getClientRects().length > 0;
  function kindOf2(type, article) {
    const kind = kindOf({ content: { __typename: type } });
    if (kind !== "other") return kind;
    if (article.querySelector('a[href*="/reel/"]')) return "reel";
    if (article.querySelector("a[href]")) return "link";
    if (article.querySelector("video")) return "video";
    return "other";
  }
  function read(row) {
    const article = [...row.el.querySelectorAll(ARTICLE)].find(visible);
    if (!article) return null;
    let leaf = article;
    while (leaf.firstElementChild) leaf = leaf.firstElementChild;
    let own = null;
    let doubt = false;
    let time = null;
    let type = "";
    let said = null;
    let inside = true;
    for (const p5 of owners(leaf)) {
      if (p5.slideMessageText) inside = false;
      if (inside && typeof p5.text === "string") said = p5.text;
      if (typeof p5.outgoing === "boolean") {
        if (own !== null && own !== p5.outgoing) doubt = true;
        own = p5.outgoing;
      }
      const ref = p5.slideMessageRef ?? p5.messageRef;
      if (!ref) continue;
      if (same(row.ids, ref) === false) doubt = true;
      time ??= Number(ref.timestamp_ms) || null;
      type ||= String(ref.content?.__typename ?? "");
      if (ref.tombstone_reason || /ERROR|OPTIMISTIC/.test(String(ref.client__send_status ?? ""))) doubt = true;
      const viewer = p5.threadRef?.viewer?.interop_messaging_user_fbid;
      if (viewer && ref.sender_fbid && typeof p5.outgoing === "boolean" && String(viewer) === String(ref.sender_fbid) !== p5.outgoing) doubt = true;
    }
    const kind = kindOf2(type, article);
    const text2 = (kind === "text" ? said : null) ?? article.innerText ?? "";
    return { own: doubt ? null : own, fleeting: /Raven/.test(type), kind, text: text2.replace(/\s+\n/g, "\n").trim().slice(0, 1e3), time };
  }
  function scrollerOf(row) {
    for (let el = row.el.parentElement; el; el = el.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
    }
    return null;
  }
  async function waitFor(find, timeout, signal, step = 60) {
    const end = Date.now() + timeout;
    for (; ; ) {
      throwIfAborted(signal);
      const found = find();
      if (found) return found;
      if (Date.now() > end) return null;
      await sleep(step, signal);
    }
  }
  async function painted(signal) {
    await Promise.race([new Promise((r4) => requestAnimationFrame(() => requestAnimationFrame(r4))), sleep(3e3, signal)]);
  }
  function optionsButton(row) {
    for (const el of row.el.querySelectorAll("[aria-label]")) {
      if (OPTIONS_RE.test(fold(el.getAttribute("aria-label")))) return el.closest('[role="button"], button') ?? el;
    }
    for (const el of row.el.querySelectorAll('[role="button"], button')) {
      for (const p5 of owners(el)) if (p5.popoverType === "menu" && p5.entryPointParams?.message_id) return el;
    }
    return null;
  }
  async function reachOptions(row, signal) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const button = optionsButton(row);
      if (button) return button;
      const message = row.el.querySelector(ARTICLE);
      if (!message) return null;
      const r4 = message.getBoundingClientRect();
      const init = { bubbles: true, clientX: r4.left + r4.width / 2, clientY: r4.top + r4.height / 2, pointerType: "mouse" };
      for (let el = message; el && row.el.contains(el); el = el.parentElement) {
        for (const type of ["pointerover", "pointerenter", "pointermove"]) el.dispatchEvent(new PointerEvent(type, { ...init, bubbles: type !== "pointerenter" }));
        for (const type of ["mouseover", "mouseenter", "mousemove"]) el.dispatchEvent(new MouseEvent(type, { ...init, bubbles: type !== "mouseenter" }));
      }
      await sleep(120, signal);
    }
    return optionsButton(row);
  }
  var overlays = () => [...document.querySelectorAll('[role="menu"], [role="dialog"], [role="alertdialog"]')].filter(visible);
  var isRed = (el) => {
    for (const p5 of owners(el)) if (p5.labelProps?.color === "errorOrDestructive" || p5.color === "errorOrDestructive") return true;
    return false;
  };
  function entriesOf(menu) {
    const all = [...menu.querySelectorAll('[role="menuitem"], [role="button"], button')].filter(visible);
    const entries = all.filter((el) => getComputedStyle(el).pointerEvents !== "none");
    return { entries, complete: entries.length > 0 && entries.length === all.length };
  }
  function menuEntry(menu) {
    const { entries } = entriesOf(menu);
    const named = entries.find((el) => UNSEND_WORDS.includes(fold(el.innerText)));
    if (named) return named;
    const red = entries.filter(isRed);
    return red.length === 1 ? red[0] : null;
  }
  function confirmIn(dialog) {
    const buttons = [...dialog.querySelectorAll('button, [role="button"]')].filter(visible);
    const has = (words) => buttons.find((b3) => words.includes(fold(b3.innerText)));
    const confirm = has(UNSEND_WORDS);
    if (confirm && has(CANCEL_WORDS)) return confirm;
    const red = buttons.filter(isRed);
    return buttons.length === 2 && red.length === 1 ? red[0] : null;
  }
  function closable(el) {
    if (el.getAttribute("role") === "menu" || confirmIn(el)) return true;
    for (const p5 of owners(el)) if (idsOf(p5.messageRef).length || p5.entryPointParams?.message_id) return true;
    return false;
  }
  async function closeOverlays(signal) {
    for (let i5 = 0; i5 < 3 && overlays().some(closable); i5++) {
      for (const type of ["keydown", "keyup"]) document.body.dispatchEvent(new KeyboardEvent(type, { key: "Escape", code: "Escape", bubbles: true }));
      await sleep(150, signal);
    }
  }
  async function unsend(row, check, signal) {
    await closeOverlays(signal);
    row.el.setAttribute(BUSY, "");
    const unstoppable = new AbortController().signal;
    try {
      const before = new Set(overlays());
      const more = await reachOptions(row, signal);
      if (!more) return "failed";
      for (const p5 of owners(more)) {
        const id2 = bare(p5.entryPointParams?.message_id);
        if (id2) row.ids.add(id2);
      }
      check();
      more.click();
      const opened = () => overlays().filter((m5) => !before.has(m5) && about(m5, row.ids) === true);
      if (!await waitFor(() => opened()[0] ?? null, 2500, signal)) {
        if (overlays().some((m5) => !before.has(m5) && about(m5, row.ids) === null)) throw new IgApiError("drift", 0, "The menu does not say which message it is about");
        return "failed";
      }
      let filledAt = 0;
      const entry = await waitFor(() => {
        for (const menu of opened()) {
          const found = menuEntry(menu);
          if (found) return found;
          if (!entriesOf(menu).complete) filledAt = 0;
          else filledAt ||= Date.now();
        }
        return filledAt && Date.now() - filledAt > 800 ? "none" : null;
      }, 8e3, signal);
      if (!entry) return "failed";
      if (entry === "none") return "forbidden";
      if (about(entry, row.ids) === false) return "failed";
      check();
      const old = new Set(overlays());
      entry.click();
      let mute = false;
      const confirm = await waitFor(() => {
        for (const dialog of overlays()) {
          const button = old.has(dialog) ? null : confirmIn(dialog);
          const sure = button && about(button, row.ids);
          if (sure) return button;
          if (button && sure === null) mute = true;
        }
        return null;
      }, 6e3, signal);
      if (!confirm) {
        if (mute) throw new IgApiError("drift", 0, "The confirmation does not say which message it removes");
        return "failed";
      }
      check();
      confirm.click();
      const look = () => {
        try {
          check();
        } catch {
          return "away";
        }
        return scan().rows.some((r4) => r4.id === row.id) ? null : "left";
      };
      const first2 = await waitFor(look, 6e3, unstoppable);
      if (!first2) return "failed";
      if (first2 === "away") return "uncertain";
      await sleep(1200, unstoppable);
      return await waitFor(look, 5e3, unstoppable) ? "done" : "failed";
    } finally {
      if (row.el.isConnected) row.el.removeAttribute(BUSY);
      await closeOverlays(unstoppable).catch(() => {
      });
    }
  }
  var WINDOW = 8;
  var LATE_REFUSAL = 5e3;
  var PASSING = 4e3;
  function createPageDmDriver(ctx) {
    let counts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
    let seen = /* @__PURE__ */ new Set();
    let missed = 0;
    let oldest = null;
    let readable = false;
    let incomplete = false;
    let settled = false;
    let bottomless = false;
    const unsent = /* @__PURE__ */ new Map();
    const seenAgain = /* @__PURE__ */ new Map();
    let confirmedAt = 0;
    let above = null;
    let closing = false;
    let returned = [];
    let last = [];
    const stillOpen = (threadId) => {
      if (!threadId || readLocation().threadId !== threadId) throw new IgApiError("refused", 0, "The conversation is no longer open");
      return threadId;
    };
    const gate = async () => {
      try {
        await ctx.gate?.();
      } catch (err2) {
        if (!closing || !isAbortError(err2)) throw err2;
      }
    };
    async function ready(threadId, signal) {
      await gate();
      for (let told = false; document.hidden; told = true) {
        if (!told) ctx.log("warn", "log.dmHidden");
        await sleep(1e3, signal);
        await gate();
      }
      stillOpen(threadId);
    }
    async function draw(threadId, row, block, signal) {
      const look = () => row.el.isConnected ? read(row) : "left";
      for (let attempt = 0; attempt < 2; attempt++) {
        await ready(threadId, signal);
        const shown = look();
        if (shown) return shown;
        row.el.scrollIntoView({ block });
        const found = await waitFor(look, 2500, signal);
        if (found) return found;
        if (document.hidden) attempt--;
      }
      return null;
    }
    async function load2(threadId, way, signal) {
      const edge = (rows) => rows[way === "above" ? 0 : rows.length - 1];
      for (let attempt = 0; attempt < 4; attempt++) {
        await ready(threadId, signal);
        const before = scan();
        const row = edge(before.rows);
        if (!row) return before[way] === false ? "end" : "stuck";
        const known = new Set(before.rows.map((r4) => r4.id));
        const scroller = scrollerOf(row);
        const sign = way === "above" ? -1 : 1;
        if (attempt || way === "below") {
          scroller?.scrollBy({ top: -sign * Math.max(400, scroller.clientHeight) });
          await painted(signal);
          await sleep(200, signal);
        }
        row.el.scrollIntoView({ block: way === "above" ? "start" : "end" });
        scroller?.scrollBy({ top: sign * 1e7 });
        await painted(signal);
        let quietSince = 0;
        let idleSince = Date.now();
        const answer = await waitFor(() => {
          const now = scan();
          const reached = edge(now.rows);
          if (reached && !known.has(reached.id)) return "more";
          if (now[way] !== false) quietSince = 0;
          else if (Date.now() - (quietSince ||= Date.now()) >= 600) return "end";
          if (now.loading) idleSince = Date.now();
          return Date.now() - idleSince > 2500 ? "again" : null;
        }, 15e3, signal);
        if (answer && answer !== "again") return answer;
        if (document.hidden) attempt--;
      }
      return "stuck";
    }
    async function settle(threadId, signal) {
      if (settled) return;
      if (!await waitFor(() => scan().rows.length || null, 8e3, signal)) {
        if (scan().above !== false) throw new IgApiError("drift", 0, "No message recognised on the page");
      }
      const mark = () => scan().rows.map((r4) => r4.id).slice(-3).join();
      for (let i5 = 0, before = mark(); i5 < 10; i5++) {
        await sleep(700, signal);
        stillOpen(threadId);
        const now = mark();
        if (now === before) break;
        before = now;
      }
      while (scan().below === true) {
        const answer = await load2(threadId, "below", signal);
        if (answer === "stuck") incomplete = bottomless = true;
        if (answer !== "more") break;
      }
      settled = true;
    }
    async function backDown(threadId, signal) {
      if (!bottomless && scan().below === true) settled = false;
      await settle(threadId, signal);
    }
    const jumped = () => {
      const { rows, below } = scan();
      return seen.size ? !rows.some((r4) => seen.has(r4.id)) : below === true;
    };
    async function older(threadId, signal) {
      for (let attempt = 0; ; attempt++) {
        if (jumped()) {
          settled = false;
          await settle(threadId, signal);
          if (jumped() && scan().rows.length) return "more";
        }
        if (missed > 5) return "stuck";
        if (!seen.size && scan().rows.length) return "more";
        const ahead = scan().rows.findIndex((r4) => seen.has(r4.id)) > 0;
        const answer = ahead ? "more" : await load2(threadId, "above", signal);
        if (attempt >= 3 || !jumped()) return answer;
      }
    }
    async function readRows(threadId, signal) {
      const { rows } = scan();
      const limit = rows.findIndex((r4) => seen.has(r4.id));
      const owner = readThreadUsername() ?? readThreadTitle() ?? "";
      const items = [];
      const since = ctx.since?.() ?? null;
      for (const row of (limit < 0 ? rows : rows.slice(0, limit)).reverse()) {
        if (since !== null && oldest !== null && oldest <= since) break;
        if (row.notice) {
          seen.add(row.id);
          continue;
        }
        const m5 = await draw(threadId, row, "end", signal);
        if (m5 === "left") {
          missed++;
          break;
        }
        missed = 0;
        seen.add(row.id);
        counts.read++;
        if (m5) readable = true;
        if (m5?.time) oldest = oldest === null ? m5.time : Math.min(oldest, m5.time);
        if (!m5 || m5.own === null) {
          counts.unclear++;
          if (!readable && counts.read >= 3) throw new IgApiError("drift", 0, "The messages can’t be read on the page");
        } else if (m5.own && m5.fleeting) counts.hidden++;
        else if (m5.own) {
          counts.mine++;
          items.push({
            key: PAGE_KEY + row.id,
            category: "dms",
            threadId,
            owner,
            text: m5.text,
            timestamp: m5.time,
            url: `https://www.instagram.com/direct/t/${threadId}/`,
            thumb: null,
            kind: m5.kind
          });
        }
      }
      return items;
    }
    function cameBack(now = false) {
      if (!unsent.size) return [];
      const back = scan().rows.filter((r4) => unsent.has(r4.id));
      for (const id2 of [...seenAgain.keys()]) if (!back.some((r4) => r4.id === id2)) seenAgain.delete(id2);
      return back.flatMap((row) => {
        const it = unsent.get(row.id);
        const since = seenAgain.get(row.id) ?? Date.now();
        seenAgain.set(row.id, since);
        if (!now && Date.now() - since < PASSING) return [];
        unsent.delete(row.id);
        seenAgain.delete(row.id);
        const entry = last.find((x5) => x5.id === row.id);
        if (entry) entry.ok = false;
        return [it];
      });
    }
    function lookBack(now = false) {
      for (const it of cameBack(now)) {
        returned.push(it.key);
        ctx.log("warn", "log.dmCameBack");
      }
    }
    const outOfSight = () => {
      const list = scan();
      return list.above === true && !!above?.ids.length && !list.rows.some((r4) => above.ids.includes(r4.id));
    };
    async function settleLast(threadId, signal) {
      await backDown(threadId, signal);
      await sleep(Math.max(0, confirmedAt + LATE_REFUSAL - Date.now()), signal);
      for (let i5 = 0; i5 < 4; i5++) {
        await backDown(threadId, signal);
        for (let pages = 0; outOfSight(); pages++) {
          if (pages >= 40 || await load2(threadId, "above", signal) !== "more") above = null;
        }
        await waitFor(() => !scan().rows.some((r4) => unsent.has(r4.id)) || null, PASSING, signal);
        if ((bottomless || scan().below !== true) && !outOfSight()) break;
      }
    }
    function checkRefusals() {
      const refused = last.filter((x5) => !x5.ok).length;
      if (refused < (last.some((x5) => x5.ok) ? 5 : 3)) return;
      ctx.log("error", "log.dmStopped", { n: refused });
      throw new IgApiError("refused", 0, `${refused} refusals among the last ${last.length} messages`);
    }
    async function unsendItem(threadId, it, signal) {
      const id2 = it.key.slice(PAGE_KEY.length);
      if (it.threadId !== threadId || !it.key.startsWith(PAGE_KEY)) return "failed";
      const find = () => scan().rows.find((r4) => r4.id === id2) ?? null;
      let row = find();
      let again = false;
      while (!row) {
        const answer = await load2(threadId, "above", signal);
        row = find();
        if (row || answer === "more") continue;
        if (answer === "stuck") {
          ctx.log("error", "log.dmNotFound");
          throw new IgApiError("refused", 0, "The page no longer loads older messages");
        }
        if (scan().below === false) return "gone";
        if (again || bottomless) return "failed";
        again = true;
        settled = false;
        await settle(threadId, signal);
        row = find();
      }
      const m5 = await draw(threadId, row, "center", signal);
      if (m5 === "left" || !m5?.own) {
        ctx.log("warn", "log.dmNotProven");
        return "failed";
      }
      const { rows } = scan();
      const place = rows.findIndex((r4) => r4.id === id2);
      const outcome = await unsend(row, () => void stillOpen(threadId), signal);
      if (outcome === "done") {
        unsent.set(id2, it);
        const time = it.timestamp ?? above?.time ?? Infinity;
        if (!above || time <= above.time) above = { time, ids: rows.slice(Math.max(0, place - 5), place).map((r4) => r4.id) };
        confirmedAt = Date.now();
      }
      last = [...last, { id: id2, ok: outcome === "done" }].slice(-WINDOW);
      return outcome;
    }
    return {
      batchSize: 1,
      pace: 1,
      // Opening a menu, confirming and checking already take a few seconds, counted in the interval.
      pacing: { ...DM_PACING, interval: (delay) => Math.max(2e3, delay * 0.7), floor: 2e3 },
      listPace: 0.2,
      serverDates: false,
      collectFirst: "clean",
      rescan: true,
      async list(job, cursor, signal) {
        const threadId = stillOpen(job.target.threadId);
        await ready(threadId, signal);
        if ((job.pass ?? 1) > 1) {
          await settleLast(threadId, signal);
          return { items: cameBack(true), cursor: null };
        }
        const report = (complete2) => ctx.onListing?.({ ...counts, complete: complete2, source: "page" });
        const finish = (items2) => {
          report(!incomplete);
          if (incomplete) ctx.log("warn", "log.dmIncomplete", { n: counts.read });
          ctx.log("info", "log.dmRead", { ...counts });
          return { items: items2, cursor: null };
        };
        if (cursor === "") {
          counts = { read: 0, mine: 0, hidden: 0, unclear: 0 };
          seen = /* @__PURE__ */ new Set();
          oldest = null;
          missed = 0;
          incomplete = readable = settled = bottomless = false;
          await settle(threadId, signal);
        } else {
          const answer = await older(threadId, signal);
          if (answer === "stuck") incomplete = true;
          if (answer !== "more") return finish([]);
        }
        const items = sentBefore(await readRows(threadId, signal), startLimit(job, ctx.clockGap?.() ?? 0));
        const since = ctx.since?.() ?? null;
        if (since !== null && oldest !== null && oldest <= since) return finish(items);
        report(false);
        return { items, cursor: String(Number(cursor || 0) + 1) };
      },
      async act(job, items, signal) {
        const threadId = stillOpen(job.target.threadId);
        const out = [];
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
        const [first2] = unsent.values();
        if (!first2) return;
        closing = true;
        try {
          await settleLast(first2.threadId, signal);
        } catch (err2) {
          ctx.log("warn", "log.dmUnchecked");
          if (isAbortError(err2)) throw err2;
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
      }
    };
  }

  // src/platform/notify.ts
  function playChime() {
    try {
      const Ctx = window.AudioContext ?? window.webkitAudioContext;
      const ctx = new Ctx();
      const notes = [660, 880, 1320];
      notes.forEach((freq, i5) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const t5 = ctx.currentTime + i5 * 0.12;
        gain.gain.setValueAtTime(1e-4, t5);
        gain.gain.exponentialRampToValueAtTime(0.18, t5 + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t5 + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t5);
        osc.stop(t5 + 0.4);
      });
      setTimeout(() => ctx.close(), 1200);
    } catch {
    }
  }
  async function requestNotificationPermission() {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") return false;
    return await Notification.requestPermission() === "granted";
  }
  function desktopNotify(title, body) {
    try {
      if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
        new Notification(title, { body, silent: true });
      }
    } catch {
    }
  }

  // src/platform/session.ts
  var realFetch = window.fetch.bind(window);
  var nativeFetch = (input, init) => realFetch(input, init);
  function readCookie(name) {
    for (const part of document.cookie.split(";")) {
      const i5 = part.indexOf("=");
      if (i5 < 0) continue;
      if (part.slice(0, i5).trim() === name) {
        try {
          return decodeURIComponent(part.slice(i5 + 1).trim());
        } catch {
          return part.slice(i5 + 1).trim();
        }
      }
    }
    return null;
  }
  var csrfToken = () => readCookie("csrftoken");
  var sessionUserId = () => {
    const id2 = readCookie("ds_user_id");
    if (!id2 || !/^\d+$/.test(id2)) return null;
    firstUserId ??= id2;
    return id2;
  };
  var firstUserId = null;
  var pageOwner = null;
  var pageAccountId = () => pageOwner ?? firstUserId;
  function wwwClaim() {
    try {
      return sessionStorage.getItem("www-claim-v2") || null;
    } catch {
      return null;
    }
  }
  function pageModule(name) {
    const req = window.require;
    if (typeof req !== "function") return null;
    try {
      const known = req("__debug")?.modulesMap;
      if (known && !(known instanceof Map ? known.has(name) : name in known)) return null;
      return req(name) ?? null;
    } catch {
      return null;
    }
  }
  var str = (v4) => typeof v4 === "string" && v4 ? v4 : void 0;
  function liveDtsg() {
    try {
      const token = str(pageModule("DTSG")?.getToken?.());
      if (token) return token;
    } catch {
    }
    return str(pageModule("DTSGInitialData")?.token);
  }
  function pageParams() {
    try {
      const params = pageModule("getAsyncParams")?.("POST");
      if (!params || typeof params !== "object") return void 0;
      const extra = {};
      for (const [k4, v4] of Object.entries(params)) if (typeof v4 === "string" || typeof v4 === "number") extra[k4] = String(v4);
      delete extra.fb_dtsg;
      delete extra.lsd;
      delete extra.jazoest;
      return extra;
    } catch {
      return void 0;
    }
  }
  function fromModules() {
    const found = {
      dtsg: liveDtsg(),
      lsd: str(pageModule("LSD")?.token),
      bkv: str(pageModule("WebBloksVersioningID")?.versioningID),
      extra: pageParams()
    };
    for (const k4 of Object.keys(found)) if (found[k4] === void 0) delete found[k4];
    return found;
  }
  function tokensFromHtml(html) {
    const out = {};
    const dtsg = /"DTSGInitialData",\[\],\{"token":"([^"]+)"/.exec(html) ?? /"dtsg":\{"token":"([^"]+)"/.exec(html);
    const lsd = /"LSD",\[\],\{"token":"([^"]+)"/.exec(html);
    const bkv = /"WebBloksVersioningID",\[\],\{"versioningID":"([0-9a-f]+)"/.exec(html);
    if (dtsg) out.dtsg = dtsg[1];
    if (lsd) out.lsd = lsd[1];
    if (bkv) out.bkv = bkv[1];
    return out;
  }
  var complete = (t5) => !!(t5.dtsg && t5.lsd && t5.bkv);
  var cached = null;
  var inflight = null;
  function getBloksTokens(fresh, signal) {
    if (!fresh && cached) return Promise.resolve(cached);
    if (!fresh) {
      const live = fromModules();
      if (complete(live)) return Promise.resolve(cached = live);
    }
    inflight ??= (async () => {
      try {
        const resp = await nativeFetch("/your_activity/interactions/comments/", { credentials: "include", signal });
        const html = await resp.text();
        const found = { ...fromModules(), ...tokensFromHtml(html) };
        if (!complete(found)) {
          throw new IgApiError(/login/i.test(resp.url) ? "login" : "drift", resp.status, "Page tokens not found");
        }
        return cached = found;
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  }
  async function loadPage(path, signal, timeLimit = 2e4) {
    const inner = new AbortController();
    const abort = () => inner.abort();
    if (signal?.aborted) abort();
    signal?.addEventListener("abort", abort, { once: true });
    const timer = setTimeout(abort, timeLimit);
    try {
      const resp = await nativeFetch(path, { credentials: "include", headers: { Accept: "text/html" }, signal: inner.signal });
      return { resp, html: await resp.text() };
    } catch (err2) {
      if (signal?.aborted) throw new AbortedError();
      throw new IgApiError("network", 0, `Network error: ${err2.message}`);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
    }
  }
  var pageTokens = null;
  var refusedTokens = /* @__PURE__ */ new Set();
  async function getGraphTokens(refused, signal) {
    if (refused) refusedTokens.add(refused);
    const live = fromModules();
    const usable = (t5) => !!t5?.dtsg && !refusedTokens.has(t5.dtsg);
    if (usable(live)) return live;
    if (usable(pageTokens)) return pageTokens;
    const { resp, html } = await loadPage("/your_activity/interactions/comments/", signal);
    const found = tokensFromHtml(html);
    if (!found.dtsg) throw new IgApiError(/\/accounts\/login/.test(resp.url) ? "login" : "drift", resp.status, "Page tokens not found");
    refusedTokens.delete(found.dtsg);
    return pageTokens = { ...live, lsd: found.lsd ?? live.lsd, dtsg: found.dtsg };
  }
  function pageDocument(name) {
    for (const module of [`${name}$Parameters`, `${name}.graphql`]) {
      const found = pageModule(module);
      const params = found?.params ?? found?.default?.params;
      const docId2 = String(params?.id ?? "");
      if (!/^\d+$/.test(docId2)) continue;
      const flags = {};
      try {
        for (const [key, provider] of Object.entries(params.providedVariables ?? {})) {
          flags[key] = (provider?.get ?? provider?.default?.get)?.call(provider?.get ? provider : provider?.default);
        }
      } catch {
        return { docId: docId2, flags: null };
      }
      return { docId: docId2, flags };
    }
    const id2 = pageModule(`${name}_instagramRelayOperation`);
    const docId = String(id2?.default ?? id2 ?? "");
    return /^\d+$/.test(docId) ? { docId, flags: null } : null;
  }
  var USERNAME = /^[A-Za-z0-9._]{1,30}$/;
  function findViewer(root) {
    const stack = [root];
    while (stack.length) {
      const value = stack.pop();
      if (Array.isArray(value)) {
        if (value[0] === "PolarisViewer" && Array.isArray(value[1]) && value[2] && typeof value[2] === "object") return value[2];
        for (const x5 of value) if (x5 && typeof x5 === "object") stack.push(x5);
      } else if (value && typeof value === "object") {
        for (const x5 of Object.values(value)) if (x5 && typeof x5 === "object") stack.push(x5);
      }
    }
    return null;
  }
  function readViewer(viewer) {
    const data = viewer?.data;
    const id2 = String(data?.id ?? viewer?.id ?? "");
    if (!data || typeof data !== "object" || !/^\d+$/.test(id2)) return null;
    const username = str(data.username);
    const info = {
      username: username && USERNAME.test(username) ? username : void 0,
      full_name: str(data.full_name),
      profile_pic_url: str(data.profile_pic_url_hd) ?? str(data.profile_pic_url)
    };
    return { id: id2, info };
  }
  function viewerInJson(json) {
    if (!json.includes('"PolarisViewer"')) return null;
    try {
      return readViewer(findViewer(JSON.parse(json)));
    } catch {
      return null;
    }
  }
  function viewerFromHtml(html, userId) {
    for (const m5 of html.matchAll(/<script\b[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)) {
      const found = viewerInJson(m5[1]);
      if (found?.id === userId) return found.info;
    }
    return null;
  }
  function viewerFromNavigation() {
    for (const link of document.querySelectorAll("a[href]")) {
      const name = /^\/([A-Za-z0-9._]{1,30})\/$/.exec(link.getAttribute("href") ?? "")?.[1];
      if (!name) continue;
      const pictures = link.querySelectorAll("img");
      if (pictures.length !== 1 || !pictures[0].alt.includes(name) || link.closest('[role="dialog"], main, article')) continue;
      let bar = link.parentElement;
      while (bar && !(bar.querySelector('a[href="/"]') && bar.querySelector('a[href^="/direct/"]'))) bar = bar.parentElement;
      if (!bar || bar.querySelector("main, article")) continue;
      return { username: name, profile_pic_url: pictures[0].currentSrc || pictures[0].src || void 0 };
    }
    return null;
  }
  function pageViewer(userId) {
    const found = {};
    const add = (more) => {
      for (const k4 of ["username", "full_name", "profile_pic_url"]) found[k4] ??= more[k4];
    };
    const addViewer = (viewer) => {
      if (!viewer) return;
      pageOwner ??= viewer.id;
      if (viewer.id === userId) add(viewer.info);
    };
    const complete2 = () => !!(found.username && found.profile_pic_url);
    for (const script of document.querySelectorAll('script[type="application/json"]')) {
      addViewer(viewerInJson(script.textContent ?? ""));
      if (complete2()) return found;
    }
    addViewer(readViewer(pageModule("PolarisViewer")));
    if (complete2() || pageAccountId() !== userId) return found;
    const nav = viewerFromNavigation();
    if (nav && (!found.username || found.username === nav.username)) add(nav);
    return found;
  }
  async function fetchViewer(userId, signal) {
    return viewerFromHtml((await loadPage("/", signal, 8e3)).html, userId);
  }

  // src/ui/constants.ts
  var VERSION = true ? "1.1.0" : "dev";
  var APP_NAME = "Uninstagram";
  var AUTHOR = "FroZn";
  var BRAND = `${APP_NAME} by ${AUTHOR}`;
  var REPO_URL = "https://github.com/FroZnito/Uninstagram";
  var SHORTCUT_LABEL = "Alt + Shift + U";
  var isShortcut = (e4) => e4.altKey && e4.shiftKey && !e4.ctrlKey && !e4.metaKey && e4.code === "KeyU";

  // src/ui/format.ts
  var CATEGORY_ICON = {
    comments: "message",
    likes: "heart",
    dms: "send",
    posts: "grid",
    saved: "bookmark",
    following: "userMinus",
    followers: "users"
  };
  var categoryLabel = (c4) => t4(`cat.${c4}`);
  var categoryLabels = () => ({
    comments: categoryLabel("comments"),
    likes: categoryLabel("likes"),
    dms: categoryLabel("dms"),
    posts: categoryLabel("posts"),
    saved: categoryLabel("saved"),
    following: categoryLabel("following"),
    followers: categoryLabel("followers")
  });
  var kindLabel = (k4) => t4(`kind.${k4}`);
  var initials = (name) => name.replace(/^@/, "").split(/[\s._]+/).filter(Boolean).slice(0, 2).map((w4) => [...w4][0]?.toUpperCase() ?? "").join("") || "?";
  var truncate = (s5, n3) => s5.length > n3 ? `${s5.slice(0, n3 - 1)}…` : s5;
  var formatDate = (iso) => new Date(iso).toLocaleString(currentLang.value, { dateStyle: "short", timeStyle: "short" });
  var formatMonth = (iso) => new Date(iso).toLocaleDateString(currentLang.value, { month: "short", year: "numeric" });
  var formatDay = (iso) => new Date(iso).toLocaleDateString(currentLang.value, { dateStyle: "medium" });
  function daysAgoLocal(days) {
    const d4 = new Date(Date.now() - days * 864e5);
    d4.setSeconds(0, 0);
    const pad2 = (n3) => String(n3).padStart(2, "0");
    return `${d4.getFullYear()}-${pad2(d4.getMonth() + 1)}-${pad2(d4.getDate())}T${pad2(d4.getHours())}:${pad2(d4.getMinutes())}`;
  }
  var accountName = (me) => !me ? "—" : me.username ? `@${me.username}` : `ID ${me.pk}`;
  var safeLink = (url) => url && /^https:\/\/(?:www\.)?instagram\.com\//i.test(url) ? url : null;
  var REASONS = [
    [/conversation is no longer open$/, "why.closed"],
    [/^(\d+) refusals/, "why.refusals"],
    [/no longer loads older messages$/, "why.stuck"],
    [/^No conversation selected$/, "why.noThread"],
    [/^The follows must be cleaned first$/, "why.followsFirst"]
  ];
  function jobError(error) {
    const [, kind, detail] = /^(network|server|drift|refused|rate|forbidden|notfound|fail): ([\s\S]*)$/.exec(error) ?? [];
    if (!kind) return truncate(error, 160);
    for (const [re, key] of REASONS) {
      const found = re.exec(detail);
      if (found) return `${t4(`error.${kind}`)} (${t4(key, { n: found[1] ?? "" })})`;
    }
    return `${t4(`error.${kind}`)} (${truncate(detail, 140)})`;
  }
  function shortfall(stats, jobs) {
    if (jobs.some((j3) => j3.partial)) return t4("run.partial");
    return stats.failed && !stats.done && !stats.matched ? t4("run.nothingDone", { n: fmt(stats.failed) }) : null;
  }
  function safeImage(url) {
    if (!url) return null;
    try {
      const { protocol, hostname } = new URL(url);
      return protocol === "https:" && /\.(?:cdninstagram\.com|fbcdn\.net)$/i.test(hostname) ? url : null;
    } catch {
      return null;
    }
  }

  // src/ui/state.ts
  var SPEED_PRESETS = {
    safe: { listDelay: 4e3, actionDelay: 6e3 },
    balanced: { listDelay: 2500, actionDelay: 3500 },
    fast: { listDelay: 1500, actionDelay: 2e3 }
  };
  var defaultSettings = {
    lang: "auto",
    theme: "auto",
    fab: true,
    speed: "balanced",
    listDelay: SPEED_PRESETS.balanced.listDelay,
    actionDelay: SPEED_PRESETS.balanced.actionDelay,
    adaptive: true,
    maxAttempts: 3,
    maxPasses: 3,
    cooldownEvery: 150,
    cooldownMinutes: 10,
    confirm: true,
    privacy: false,
    archive: true,
    notify: true,
    sound: true,
    auto: true
  };
  function defaultUiFilter() {
    const { keepAccounts: _k, onlyAccounts: _o, ...rest } = defaultFilter();
    return { ...rest, keepText: "", onlyText: "", olderThanDays: null, oldestFirst: false };
  }
  var settings = y3(defaultSettings);
  var filter = y3(defaultUiFilter());
  var updateSettings = (patch) => settings.value = { ...settings.value, ...patch };
  var resetSettings = () => settings.value = { ...defaultSettings, auto: settings.peek().auto };
  var updateFilter = (patch) => filter.value = { ...filter.value, ...patch };
  function activeFilterCount(f5) {
    return [
      !!f5.content.trim(),
      !!f5.pattern.trim(),
      f5.kinds.length > 0,
      !!(f5.afterDate || f5.beforeDate || f5.olderThanDays),
      !!f5.keepText.trim(),
      !!f5.onlyText.trim(),
      f5.notFollowingBack,
      f5.skipVerified,
      f5.oldestFirst
    ].filter(Boolean).length;
  }
  var MIN_W = 460;
  var MIN_H = 380;
  function defaultRect() {
    if (window.innerWidth < 320 || window.innerHeight < 240) return { x: 40, y: 40, w: 860, h: 640 };
    const w4 = Math.min(860, window.innerWidth - 32);
    const h5 = Math.min(640, window.innerHeight - 48);
    return { x: Math.max(16, window.innerWidth - w4 - 24), y: 24, w: w4, h: h5 };
  }
  function clampRect(r4) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw < 320 || vh < 240) return r4;
    const w4 = Math.max(Math.min(MIN_W, vw - 16), Math.min(r4.w, vw - 16));
    const h5 = Math.max(Math.min(MIN_H, vh - 16), Math.min(r4.h, vh - 16));
    return {
      w: w4,
      h: h5,
      x: Math.min(Math.max(8, r4.x), Math.max(8, vw - w4 - 8)),
      y: Math.min(Math.max(8, r4.y), Math.max(8, vh - h5 - 8))
    };
  }
  var ui = {
    open: y3(false),
    tab: y3("wipe"),
    rect: y3({ x: 0, y: 0, w: 860, h: 640 }),
    wipeView: y3("form"),
    filtersOpen: y3(true),
    igLight: y3(true)
  };
  var isLight = O3(() => {
    const theme = settings.value.theme;
    return theme === "auto" ? ui.igLight.value : theme === "light";
  });
  var target = {
    categories: y3(["comments"]),
    postAction: y3("archive")
  };
  var presets = y3([]);
  var storedPresets = () => load("presets", presets.peek());
  var rules = y3([]);
  var storedRules = () => load("rules", rules.peek()).map((r4) => r4.account || !r4.enabled ? r4 : { ...r4, enabled: false, pausedByUpdate: true });
  var ig = {
    state: y3("detecting"),
    me: y3(null),
    location: y3({ threadId: null, path: "/" }),
    threadTitle: y3(null)
  };
  var ListStore = class {
    constructor(cap = Infinity) {
      this.cap = cap;
    }
    cap;
    items = [];
    version = y3(0);
    timer = 0;
    push(item) {
      this.items.push(item);
      if (this.items.length > this.cap) this.items.splice(0, this.items.length - this.cap);
      if (!this.timer) {
        this.timer = window.setTimeout(() => {
          this.timer = 0;
          this.version.value++;
        }, 150);
      }
    }
    /** Removes the most recent entry that matches. */
    drop(match) {
      let at = this.items.length - 1;
      while (at >= 0 && !match(this.items[at])) at--;
      if (at < 0) return;
      this.items.splice(at, 1);
      this.version.value++;
    }
    clear() {
      this.items = [];
      this.version.value++;
    }
  };
  var run = {
    status: y3("idle"),
    kind: y3("delete"),
    /** The automatic rule behind the current/last run. */
    rule: y3(null),
    /** The user's last cleanup. Kept apart: a rule may start right after it. */
    last: y3(null),
    /** While a rule runs, or after it: show it in place of the user's last cleanup. */
    showRule: y3(false),
    /** Another Instagram tab is cleaning. */
    elsewhere: y3(false),
    stats: y3(CleanEngine.emptyStats()),
    jobs: y3([]),
    /** Direct messages are read and cleaned through the open page: the conversation must stay open. */
    onScreen: y3(false),
    recent: new ListStore(40)
  };
  var logs = new ListStore(3e3);
  var archive = new ListStore();
  var recordId = (r4) => `${r4.category}:${r4.key}`;
  var isTicked = (r4, ticks = preview.ticks.value) => ticks.all !== ticks.except.has(recordId(r4));
  var preview = {
    results: new ListStore(),
    /** Everything is ticked but the exceptions, or nothing is but them: also decides for what is found later. */
    ticks: y3({ all: true, except: /* @__PURE__ */ new Set() }),
    /** How the preview ended. Kept apart: an automatic rule may run while its results are on screen. */
    outcome: y3(null),
    /** Username in the data export the results come from. */
    exportOf: null,
    /** What was read of the conversation, when the preview has messages. */
    dms: y3(null),
    /** Account the results belong to. */
    account: null
  };
  var sessions = y3({});
  var savedSession = O3(() => sessions.value[ig.me.value?.pk ?? ""] ?? null);
  var storedSessions = () => load("sessions", {});
  var reloadSessions = () => sessions.value = storedSessions();
  function saveSession(account, snapshot) {
    const all = { ...storedSessions() };
    if (snapshot) all[account] = snapshot;
    else delete all[account];
    if (!save("sessions", all, true)) return false;
    sessions.value = all;
    return true;
  }
  var pkg = {
    data: y3(null),
    loading: y3(false),
    error: y3(null),
    sections: y3(/* @__PURE__ */ new Set(["likes"]))
  };
  var toasts = y3([]);
  var confirmDialog = y3(null);
  function initState() {
    settings.value = { ...defaultSettings, ...load("settings", defaultSettings) };
    filter.value = { ...defaultUiFilter(), ...load("filter", defaultUiFilter()) };
    ui.rect.value = clampRect(load("rect", defaultRect()));
    ui.tab.value = load("tab", "wipe");
    ui.filtersOpen.value = load("filtersOpen", true);
    target.categories.value = load("categories", ["comments"]);
    target.postAction.value = load("postAction", "archive");
    presets.value = storedPresets();
    rules.value = storedRules();
    reloadSessions();
    remove("session");
    x3(() => void save("settings", settings.value));
    x3(() => void save("filter", filter.value));
    x3(() => void save("tab", ui.tab.value));
    x3(() => void save("filtersOpen", ui.filtersOpen.value));
    x3(() => void save("categories", target.categories.value));
    x3(() => void save("postAction", target.postAction.value));
    x3(() => void save("presets", presets.value));
    x3(() => void save("rules", rules.value));
    onStored("presets", () => presets.value = storedPresets());
    onStored("sessions", reloadSessions);
    onStored("settings", () => settings.value = { ...defaultSettings, ...load("settings", defaultSettings) });
    onStored("rules", () => rules.value = storedRules());
    x3(() => {
      const lang = settings.value.lang;
      currentLang.value = lang === "auto" ? detectLang() : lang;
    });
  }
  var saveRect = () => save("rect", ui.rect.value);

  // src/ui/controller.ts
  var api = new InstagramApi({
    getCsrf: csrfToken,
    getClaim: wwwClaim,
    getBloksTokens,
    getGraphTokens,
    pageDocument,
    fetch: nativeFetch,
    gate: () => engine.isActive ? engine.checkpoint() : Promise.resolve()
  });
  var logId = 0;
  function log(level, key, params, sensitive = false) {
    logs.push({ id: ++logId, time: Date.now(), level, key, params, sensitive });
  }
  var toastId = 0;
  var toast = (kind, key, params) => toastText(kind, t4(key, params));
  function toastText(kind, text2) {
    const id2 = ++toastId;
    toasts.value = [...toasts.value, { id: id2, kind, text: text2 }].slice(-4);
    setTimeout(() => dismissToast(id2), 4500);
  }
  var dismissToast = (id2) => toasts.value = toasts.value.filter((x5) => x5.id !== id2);
  var lastOptions = null;
  var runFilter = defaultFilter();
  var runOldestFirst = false;
  var runAccount = null;
  function checkAccount() {
    const id2 = sessionUserId();
    if (!runAccount || id2 === runAccount) return;
    throw id2 ? new IgApiError("account", 401, "Another account is logged in") : new IgApiError("login", 401, "Logged out");
  }
  var drivers = createDrivers({
    api,
    // Not what the window shows: it takes a few seconds to notice a change of account.
    meId: () => runAccount,
    filter: () => runFilter,
    oldestFirst: () => runOldestFirst,
    log: (level, key, params) => log(level, key, params),
    dms: () => createDmDriver({
      api,
      meId: sessionUserId,
      pageAccount: pageAccountId,
      gate: () => engine.checkpoint(),
      filter: () => runFilter,
      log: (level, key, params) => log(level, key, params),
      onThread: (job, thread) => {
        mergeAccount(thread.viewerId, thread.viewer);
        if (!thread.title) return;
        job.target.label = t4("target.dmWith", { name: thread.title });
        if (ig.location.peek().threadId === thread.key) ig.threadTitle.value = thread.title;
      },
      onListing: (job, listing) => {
        job.partial = !listing.complete;
        if (lastKind === "preview") preview.dms.value = listing;
      },
      onScreen: () => r3(() => {
        run.onScreen.value = true;
        if (lastKind === "preview") preview.dms.value = { read: 0, mine: 0, hidden: 0, unclear: 0, complete: false, source: "page" };
      }),
      pageDriver: (job, hooks) => {
        if (!job.target.threadId || readLocation().threadId !== job.target.threadId) return null;
        return createPageDmDriver(hooks);
      }
    })
  });
  var engine = new CleanEngine(drivers, {
    onLog: (level, key, params) => log(level, key, params),
    onUpdate: () => scheduleSync(),
    onRecord: (rec) => onRecord(rec),
    onReturned: (key, job) => {
      const same2 = (r4) => r4.status === "done" && r4.key === key && r4.category === job.target.category;
      archive.drop(same2);
      run.recent.drop(same2);
    },
    onCheckpoint: () => schedulePersist()
  }, {
    guard: checkAccount,
    bindApiHooks: (hooks) => {
      api.hooks = hooks && {
        onRateLimit: (info) => hooks.onRateLimit(info.waitMs),
        onRetry: (reason, attempt, waitMs) => hooks.onRetry(reason, attempt, waitMs)
      };
    }
  });
  var syncTimer = 0;
  function scheduleSync() {
    if (syncTimer) return;
    syncTimer = window.setTimeout(() => {
      syncTimer = 0;
      syncNow();
    }, 120);
  }
  function syncNow() {
    r3(() => {
      run.status.value = engine.status;
      run.stats.value = { ...engine.stats };
      run.jobs.value = engine.jobs.map((j3) => ({ ...j3 }));
    });
  }
  function onRecord(rec) {
    if (rec.status === "done") {
      if (settings.value.archive) archive.push(rec);
    } else {
      preview.results.push(rec);
    }
    run.recent.push(rec);
    log("debug", "log.item", {
      what: categoryLabel(rec.category),
      who: rec.owner ? `@${rec.owner}` : "",
      text: truncate(rec.text.replace(/\s+/g, " "), 140)
    }, true);
  }
  var pause = () => engine.pause();
  var resume = () => engine.resume();
  var stop = () => engine.stop();
  function speedValues() {
    const s5 = settings.value;
    return s5.speed === "custom" ? { listDelay: s5.listDelay, actionDelay: s5.actionDelay } : SPEED_PRESETS[s5.speed];
  }
  x3(() => {
    const { listDelay, actionDelay } = speedValues();
    const adaptive = settings.value.adaptive;
    if (engine.isActive) engine.updateSpeed(listDelay, actionDelay, adaptive);
  });
  var LOOKUP_TIMEOUT = 2e4;
  var lookup = null;
  var refusedId = null;
  var signedOut = () => r3(() => {
    ig.me.value = null;
    ig.state.value = "missing";
  });
  async function refreshAccount(force = false) {
    const id2 = sessionUserId();
    if (!id2) {
      lookup?.abort();
      lookup = refusedId = null;
      signedOut();
      return false;
    }
    if (!force) {
      if (id2 === refusedId) return false;
      if (ig.me.value?.pk === id2 && ig.state.value === "ok") return true;
    }
    refusedId = null;
    r3(() => {
      if (ig.me.value?.pk !== id2) ig.me.value = { pk: id2, username: "" };
      ig.state.value = "ok";
    });
    lookup?.abort();
    const current = lookup = new AbortController();
    const timer = setTimeout(() => current.abort(), LOOKUP_TIMEOUT);
    const reasons = [];
    const complete2 = () => !!(ig.me.value?.username && ig.me.value.profile_pic_url);
    try {
      mergeAccount(id2, pageViewer(id2));
      for (let i5 = 0; i5 < 8 && !complete2(); i5++) {
        await sleep(500, current.signal);
        mergeAccount(id2, pageViewer(id2));
      }
      if (!complete2()) {
        reasons.push("page");
        const found = await fetchViewer(id2, current.signal).catch((err2) => {
          if (isAbortError(err2)) throw err2;
          reasons.push(err2.message);
          return null;
        });
        if (lookup === current && found) mergeAccount(id2, found);
      }
      if (!ig.me.value?.username) {
        const found = await api.accountFormName(id2, current.signal);
        if (lookup === current) mergeAccount(id2, found);
      }
    } catch (err2) {
      if (lookup === current && err2 instanceof IgApiError && err2.kind === "login" && (err2.body || err2.status === 401)) {
        lookup = null;
        refusedId = id2;
        signedOut();
        return false;
      }
      reasons.push(err2.message);
    } finally {
      clearTimeout(timer);
    }
    if (lookup !== current) return ig.state.value === "ok";
    lookup = null;
    const me = ig.me.value;
    if (!me?.username) log("debug", "log.noAccountName", { reason: reasons.join(", ") });
    else if (!me.profile_pic_url) log("debug", "log.noAccountPicture", { reason: reasons.join(", ") });
    log("success", "log.loggedIn", { name: me?.username ? `@${me.username}` : `ID ${id2}` });
    return true;
  }
  function mergeAccount(id2, found) {
    const me = ig.me.peek();
    if (me?.pk !== id2) return;
    const next = {
      ...me,
      username: found.username || me.username,
      full_name: found.full_name || me.full_name,
      profile_pic_url: safeImage(found.profile_pic_url) ?? me.profile_pic_url
    };
    if (next.username !== me.username || next.full_name !== me.full_name || next.profile_pic_url !== me.profile_pic_url) ig.me.value = next;
  }
  var STALE_TITLE = 5e3;
  var formerTitle = null;
  var movedAt = 0;
  function followPage() {
    const loc = readLocation();
    if (loc.path !== ig.location.peek().path) {
      formerTitle = ig.threadTitle.peek() ?? formerTitle;
      movedAt = Date.now();
      r3(() => {
        ig.location.value = loc;
        ig.threadTitle.value = null;
      });
    }
    if (!loc.threadId) return;
    const title = readThreadTitle();
    if (!title || title === formerTitle && Date.now() - movedAt < STALE_TITLE) return;
    ig.threadTitle.value = title;
  }
  function initInstagram() {
    followPage();
    setInterval(followPage, 700);
    void refreshAccount();
    x3(() => {
      if (savedSession.value) void lookElsewhere();
    });
    setInterval(() => {
      const id2 = sessionUserId();
      const known = ig.me.peek()?.pk ?? null;
      if (id2 !== known || id2 && ig.state.peek() !== "ok") void refreshAccount();
      if (savedSession.peek()) void lookElsewhere();
    }, 4e3);
  }
  var LOCK_NAME = "uninstagram-auto";
  var webLocks = () => globalThis.navigator?.locks;
  async function alone(work) {
    const locks = webLocks();
    let asked = false;
    if (locks) {
      try {
        return await locks.request(LOCK_NAME, { ifAvailable: true }, async (lock) => {
          asked = true;
          if (lock) await work();
          return !!lock;
        });
      } catch (err2) {
        if (asked) throw err2;
      }
    }
    await work();
    return true;
  }
  async function lookElsewhere() {
    const held = await webLocks()?.query?.().then((all) => all.held ?? [], () => []) ?? [];
    run.elsewhere.value = !engine.isActive && held.some((l4) => l4.name === LOCK_NAME);
  }
  function buildFilter(f5 = filter.value) {
    if (compileRegex(f5.pattern).error) return { error: "toast.badRegex" };
    const { keepText, onlyText, olderThanDays, oldestFirst, ...rest } = f5;
    const keep = readAccounts(keepText);
    const only = readAccounts(onlyText);
    if (keep.unreadable.length || only.unreadable.length) return { error: "toast.badAccounts" };
    const beforeDate = olderThanDays ? daysAgoLocal(olderThanDays) : rest.beforeDate;
    return { filter: { ...rest, beforeDate, keepAccounts: keep.names, onlyAccounts: only.names }, oldestFirst };
  }
  var ORDER = ["comments", "likes", "dms", "posts", "saved", "following", "followers"];
  function targetFor(category, postAction) {
    if (category === "dms") {
      const threadId = ig.location.peek().threadId;
      if (!threadId) return null;
      const title = ig.threadTitle.peek();
      return { category, label: title ? t4("target.dmWith", { name: title }) : t4("target.dmOpen"), threadId };
    }
    const label = category === "posts" && postAction === "archive" ? t4("cat.postsArchive") : categoryLabel(category);
    return { category, label, postAction: category === "posts" ? postAction : void 0 };
  }
  function buildTargets(categories = target.categories.value, postAction = target.postAction.value) {
    ig.location.value;
    ig.threadTitle.value;
    return ORDER.filter((c4) => categories.includes(c4)).flatMap((c4) => {
      const target2 = targetFor(c4, postAction);
      return target2 ? [target2] : [];
    });
  }
  function engineOptions(built, dryRun) {
    const s5 = settings.value;
    return {
      filter: built.filter,
      dryRun,
      ...speedValues(),
      adaptive: s5.adaptive,
      maxAttempts: s5.maxAttempts,
      maxPasses: s5.maxPasses,
      cooldownEvery: s5.cooldownEvery,
      cooldownMs: s5.cooldownMinutes * 6e4
    };
  }
  function savePreset(name) {
    const clean = name.trim().slice(0, 40);
    if (!clean) return;
    const preset = {
      id: `p-${Date.now().toString(36)}`,
      name: clean,
      filter: { ...filter.peek() },
      categories: [...target.categories.peek()],
      postAction: target.postAction.peek()
    };
    presets.value = [...storedPresets().filter((p5) => p5.name !== clean), preset];
    toast("success", "presets.saved", { name: clean });
  }
  function applyPreset(id2) {
    const p5 = presets.peek().find((x5) => x5.id === id2);
    if (!p5 || engine.isActive) return;
    r3(() => {
      filter.value = { ...defaultUiFilter(), ...p5.filter };
      target.categories.value = p5.categories;
      target.postAction.value = p5.postAction;
    });
    toast("info", "presets.applied", { name: p5.name });
  }
  var deletePreset = (id2) => presets.value = storedPresets().filter((p5) => p5.id !== id2);
  var TYPE_TO_CONFIRM_ABOVE = 500;
  var foreignExport = (owner) => {
    const me = ig.me.peek()?.username;
    return owner && owner.toLowerCase() !== me?.toLowerCase() ? { owner, sure: !!me } : void 0;
  };
  var jobsLeft = (snap) => snap?.jobs.filter((j3) => j3.status !== "done" && j3.status !== "skipped") ?? [];
  var UNDATED = ["saved", "following", "followers"];
  var relisted = (snap) => jobsLeft(snap).filter((j3) => UNDATED.includes(j3.target.category) && !j3.target.items).map((j3) => j3.target.label);
  async function confirmDeletion(targets, { exportOf, relists = [] } = {}) {
    await lookElsewhere();
    if (run.elsewhere.peek()) {
      toast("warn", "toast.busyElsewhere");
      return false;
    }
    const forgets = !relists.length && targets.some((x5) => x5.category !== "dms") ? jobsLeft(savedSession.peek()).length : 0;
    if (!settings.peek().confirm && !exportOf && !relists.length) {
      if (forgets) toast("warn", "session.forgotten");
      return true;
    }
    const known = targets.every((x5) => x5.items);
    return new Promise((resolve) => {
      confirmDialog.value = {
        categories: [...new Set(targets.map((x5) => x5.category))],
        conversations: targets.filter((x5) => x5.category === "dms").map((x5) => x5.label),
        count: known ? targets.reduce((n3, x5) => n3 + (x5.items?.length ?? 0), 0) : null,
        postAction: targets.find((x5) => x5.category === "posts")?.postAction ?? "archive",
        exportOf,
        forgets,
        relists,
        resolve: (ok) => {
          confirmDialog.value = null;
          resolve(ok);
        }
      };
    });
  }
  var jobSeq = 0;
  var lastKind = "delete";
  var newJobId = () => `job-${++jobSeq}`;
  function readyAccount() {
    const id2 = sessionUserId();
    if (!id2 || ig.state.peek() !== "ok") {
      toast("error", "toast.noAccount");
      return null;
    }
    if (ig.me.peek()?.pk === id2) return id2;
    accountChanged();
    return null;
  }
  function accountChanged() {
    toast("warn", "toast.accountChanged");
    void refreshAccount();
  }
  async function runJobs(request) {
    let result = "busy";
    await alone(async () => {
      if (!engine.isActive) result = await carryOut(request) ? "ran" : "refused";
    });
    return result;
  }
  async function runNow(request) {
    if (await runJobs(request) === "busy") toast("warn", "toast.busyElsewhere");
  }
  async function carryOut({ targets, kind, options, oldestFirst, account, dropped = 0, exportOf = null, rule, claim, ...request }) {
    if (sessionUserId() !== account) {
      accountChanged();
      return false;
    }
    if (claim && !claim()) return false;
    const jobs = request.jobs ?? targets.map((target2) => createJob(target2, newJobId()));
    runAccount = account;
    lastOptions = options;
    lastKind = kind;
    runFilter = options.filter;
    runOldestFirst = oldestFirst;
    droppedBefore = dropped;
    savedRoom = MAX_SAVED_ITEMS;
    namesEach = NAMES;
    shortTexts = false;
    let running;
    r3(() => {
      run.kind.value = kind;
      run.rule.value = rule ?? null;
      run.showRule.value = false;
      run.onScreen.value = false;
      run.recent.clear();
      if (kind === "preview") {
        preview.account = account;
        preview.results.clear();
        preview.ticks.value = { all: true, except: /* @__PURE__ */ new Set() };
        preview.dms.value = null;
        preview.outcome.value = null;
        preview.exportOf = exportOf;
      }
      if (kind !== "auto") {
        ui.tab.value = "wipe";
        ui.wipeView.value = kind === "preview" ? "results" : "run";
      }
      running = engine.run(jobs, options);
      syncNow();
    });
    await running;
    syncNow();
    const { haltReason } = engine.stats;
    if ((haltReason === "blocked" || haltReason === "checkpoint") && settings.peek().auto) {
      updateSettings({ auto: false });
      if (rules.peek().some((r4) => r4.enabled)) {
        log("warn", "log.rulesOff");
        toast("warn", "auto.switchedOff");
      }
    }
    if (kind === "preview") {
      preview.outcome.value = {
        failed: engine.jobs.filter((j3) => j3.status === "failed").map((j3) => ({ ...j3 })),
        halted: engine.stats.haltReason,
        stopped: cutShort(engine.jobs)
      };
    }
    if (kind === "delete") {
      clearTimeout(persistTimer);
      persistTimer = 0;
      persistSession(true);
      run.last.value = { jobs: engine.jobs.map((j3) => ({ ...j3 })), stats: { ...engine.stats }, recent: [...run.recent.items] };
    }
    if (kind !== "auto") announceEnd(kind);
    return true;
  }
  function runProblem() {
    const { haltReason } = engine.stats;
    if (haltReason) return t4(`halt.${haltReason}`);
    const failed = engine.jobs.find((j3) => j3.status === "failed");
    if (failed) return `${failed.target.label} : ${jobError(failed.error ?? "")}`;
    return cutShort(engine.jobs) ? null : shortfall(engine.stats, engine.jobs);
  }
  function announceEnd(kind) {
    const s5 = engine.stats;
    const { sound, notify } = settings.peek();
    const problem = runProblem();
    const counted = kind === "delete" ? t4("run.finishedBody", { done: s5.done, failed: s5.failed }) : t4("run.previewBody", { n: s5.matched });
    const nothing = kind === "preview" && !s5.matched;
    const stopped = cutShort(engine.jobs);
    const title = s5.haltReason ? problem : problem ? t4(kind === "delete" ? "run.incompleteTitle" : nothing ? "run.previewFailed" : "run.previewIncomplete") : stopped ? t4(kind === "delete" ? "run.stoppedTitle" : "run.previewStopped") : t4(kind === "delete" ? "run.finishedTitle" : "run.previewTitle");
    if (problem) toastText("error", title);
    else if (sound && !stopped) playChime();
    if (notify) desktopNotify(`${APP_NAME} — ${title}`, [problem !== title && problem, !nothing || !problem ? counted : ""].filter(Boolean).join("\n"));
  }
  async function startClean(kind) {
    if (engine.isActive) return toast("warn", "toast.busy");
    const account = readyAccount();
    if (!account) return;
    const built = buildFilter();
    if ("error" in built) return toast("error", built.error);
    followPage();
    const targets = buildTargets();
    if (!targets.length) {
      return toast("warn", target.categories.value.includes("dms") ? "toast.openConversation" : "toast.noTarget");
    }
    if (kind === "delete" && !await confirmDeletion(targets)) return;
    await runNow({ targets, kind, options: engineOptions(built, kind === "preview"), oldestFirst: built.oldestFirst, account });
  }
  function recordToItem(r4) {
    return {
      key: r4.key,
      category: r4.category,
      mediaId: r4.mediaId,
      userId: r4.userId,
      threadId: r4.threadId,
      text: r4.text,
      owner: r4.owner,
      timestamp: r4.timestamp ? Date.parse(r4.timestamp) : null,
      url: r4.url,
      thumb: r4.thumb,
      kind: r4.kind
    };
  }
  async function deletePreviewSelection() {
    if (engine.isActive) return toast("warn", "toast.busy");
    const account = readyAccount();
    if (!account) return;
    if (preview.account !== account) return toast("warn", "toast.otherPreview");
    const ticks = preview.ticks.peek();
    const chosen = preview.results.items.filter((r4) => isTicked(r4, ticks));
    if (!chosen.length) return toast("warn", "toast.nothingSelected");
    const built = buildFilter();
    if ("error" in built) return toast("error", built.error);
    const byCategory = /* @__PURE__ */ new Map();
    for (const r4 of chosen) byCategory.set(r4.category, [...byCategory.get(r4.category) ?? [], r4]);
    const postAction = target.postAction.peek();
    const targets = ORDER.filter((c4) => byCategory.has(c4)).flatMap((c4) => {
      const items = byCategory.get(c4);
      if (c4 !== "dms") return [{ ...targetFor(c4, postAction) ?? { category: c4, label: categoryLabel(c4) }, items: items.map(recordToItem), verify: true, chosen: true }];
      return [...new Set(items.map((r4) => r4.threadId))].map((threadId) => {
        const own = items.filter((r4) => r4.threadId === threadId);
        return { category: c4, label: own[0].where, threadId, items: own.map(recordToItem), verify: true, chosen: true };
      });
    });
    if (!await confirmDeletion(targets, { exportOf: foreignExport(preview.exportOf) })) return;
    await runNow({ targets, kind: "delete", options: engineOptions(built, false), oldestFirst: built.oldestFirst, account });
  }
  var toggleTick = (r4) => {
    const { all, except } = preview.ticks.peek();
    const next = new Set(except);
    if (!next.delete(recordId(r4))) next.add(recordId(r4));
    preview.ticks.value = { all, except: next };
  };
  var tickAll = (all) => preview.ticks.value = { all, except: /* @__PURE__ */ new Set() };
  async function loadPackage(files) {
    if (!files.length) return;
    r3(() => {
      pkg.loading.value = true;
      pkg.error.value = null;
    });
    await sleep(30);
    try {
      const data = await parsePackageFiles(files);
      pkg.data.value = data;
      log("success", "log.packageLoaded", {
        likes: data.likes.length,
        saved: data.saved.length,
        following: data.following.length,
        comments: data.comments.length
      });
    } catch (err2) {
      pkg.error.value = err2.message || String(err2);
    } finally {
      pkg.loading.value = false;
    }
  }
  async function parsePackageFiles(files) {
    const data = await parseExportInput(files);
    if (!data.files) throw new Error(t4("pkg.nothingFound"));
    if (data.followers.length) {
      const followers = new Set(data.followers.map((f5) => f5.username));
      for (const it of data.following) it.flags = { followsYou: followers.has(it.owner) };
    }
    return data;
  }
  function packageMatches() {
    const data = pkg.data.value;
    const built = buildFilter();
    if (!data || "error" in built) return null;
    const match = createMatcher(built.filter, { serverDates: false, needFlags: true });
    return {
      likes: data.likes.filter((i5) => match(i5) === null),
      saved: data.saved.filter((i5) => match(i5) === null),
      following: data.following.filter((i5) => match(i5) === null)
    };
  }
  var SECTION_CATEGORY = { likes: "likes", saved: "saved", following: "following" };
  async function startPackageClean(kind) {
    if (engine.isActive) return toast("warn", "toast.busy");
    const account = readyAccount();
    if (!account) return;
    const built = buildFilter();
    if ("error" in built) return toast("error", built.error);
    const matches = packageMatches();
    if (!matches) return;
    const targets = [];
    for (const section of ["likes", "saved", "following"]) {
      if (!pkg.sections.value.has(section) || !matches[section].length) continue;
      const category = SECTION_CATEGORY[section];
      targets.push({ category, label: `${categoryLabel(category)} (${t4("pkg.fromExport")})`, items: matches[section], chosen: true });
    }
    if (!targets.length) return toast("warn", "toast.nothingSelected");
    const exportOf = pkg.data.peek()?.username ?? null;
    if (kind === "delete" && !await confirmDeletion(targets, { exportOf: foreignExport(exportOf) })) return;
    await runNow({ targets, kind, options: engineOptions(built, kind === "preview"), oldestFirst: built.oldestFirst, account, exportOf });
  }
  var MAX_SAVED_ITEMS = 5e3;
  var MIN_SAVED_ITEMS = 50;
  var persistTimer = 0;
  var droppedBefore = 0;
  var savedRoom = MAX_SAVED_ITEMS;
  var NAMES = 4;
  var namesEach = NAMES;
  var shortTexts = false;
  function schedulePersist() {
    if (persistTimer || lastKind !== "delete") return;
    persistTimer = window.setTimeout(() => {
      persistTimer = 0;
      persistSession(false);
    }, 2500);
  }
  var unchecked = (j3) => [...j3.cleaned ?? j3.toCheck ?? []];
  var isFinished = (j3) => j3.status === "done" || j3.status === "skipped" || !!j3.target.items && (j3.pass ?? 1) > 1 && !unchecked(j3).length;
  var slim = (it) => ({ ...it, thumb: null, text: shortTexts ? truncate(it.text, 200) : it.text });
  function remaining(lasting, budget) {
    let dropped = droppedBefore;
    let unverified = 0;
    const jobs = [];
    for (const job of lasting) {
      const j3 = { ...job, cursor: void 0, pass: void 0, cleaned: void 0, toCheck: void 0 };
      if (isFinished(job)) {
        jobs.push({ ...j3, status: j3.status === "skipped" ? "skipped" : "done", target: { ...j3.target, items: void 0 } });
        continue;
      }
      const { items, chosen } = j3.target;
      const start = (job.pass ?? 1) > 1 ? Infinity : Number(/^i:(\d+)$/.exec(job.cursor ?? "")?.[1] ?? 0);
      const rest = items?.slice(start) ?? [];
      if (!items || rest.length > budget && !chosen) {
        jobs.push({ ...j3, target: { ...j3.target, items: void 0 } });
        continue;
      }
      const kept = rest.slice(0, budget);
      dropped += rest.length - kept.length;
      budget -= kept.length;
      const cleaned = unchecked(job);
      const toCheck = cleaned.slice(-Math.ceil(namesEach * savedRoom));
      unverified += cleaned.length - toCheck.length;
      if (kept.length || toCheck.length) jobs.push({ ...j3, toCheck, target: { ...j3.target, items: kept.map(slim) } });
    }
    return { jobs, dropped, unverified };
  }
  function persistSession(final) {
    if (!lastOptions || !runAccount || lastKind !== "delete") return;
    const lasting = engine.jobs.filter((j3) => j3.target.category !== "dms");
    if (!lasting.length) return;
    if (lasting.every(isFinished)) {
      saveSession(runAccount, null);
      if (final && droppedBefore) {
        log("warn", "log.sessionDropped", { n: droppedBefore });
        toast("warn", "session.dropped", { n: droppedBefore });
      }
      return;
    }
    const textsMatter = !!(runFilter.content.trim() || runFilter.pattern.trim());
    while (savedRoom >= MIN_SAVED_ITEMS) {
      const { jobs, dropped, unverified } = remaining(lasting, savedRoom);
      const snapshot = { savedAt: Date.now(), account: runAccount, options: lastOptions, oldestFirst: runOldestFirst, jobs, dropped, unverified };
      if (saveSession(runAccount, snapshot)) {
        if (final && dropped) log("warn", "log.sessionTrimmed", { n: dropped });
        return;
      }
      if (!shortTexts && !textsMatter) shortTexts = true;
      else if (namesEach > 1 / 16) namesEach /= 2;
      else {
        savedRoom = Math.floor(savedRoom / 2);
        namesEach = NAMES;
      }
    }
    saveSession(runAccount, null);
    if (final) {
      log("warn", "log.sessionNotSaved");
      toast("warn", "session.notSaved");
    }
  }
  var sessionStart = (snap) => Math.min(snap.savedAt, ...snap.jobs.map((j3) => j3.startedAt ?? Infinity));
  async function resumeSession() {
    if (engine.isActive) return toast("warn", "toast.busy");
    const account = readyAccount();
    if (!account) return;
    reloadSessions();
    const snap = savedSession.peek();
    if (!snap) return toast("info", "session.gone");
    if (snap.account !== account) return toast("warn", "toast.accountChanged");
    const relists = relisted(snap);
    if (relists.length) {
      if (!await confirmDeletion(jobsLeft(snap).map((j3) => j3.target), { relists })) return;
      reloadSessions();
      if (savedSession.peek()?.savedAt !== snap.savedAt) return toast("info", "session.gone");
    }
    if (snap.unverified) log("warn", "log.sessionUnverified", { n: snap.unverified });
    const startedAt = sessionStart(snap);
    const jobs = snap.jobs.filter((j3) => j3.status === "done" || j3.status === "skipped" || j3.target.items || !(j3.target.chosen || j3.target.verify)).map((j3) => {
      const over = j3.status === "done" || j3.status === "skipped";
      return {
        // New ids: numbering starts again with each page. So do the figures: they are the ones of this run.
        ...createJob(j3.target, newJobId()),
        status: over ? j3.status : "pending",
        total: over ? 0 : null,
        // What was posted or liked since then was not part of it.
        startedAt,
        resumed: true,
        toCheck: j3.toCheck,
        // The list was not given in full, and it is not read again: the rest is still there.
        partial: over || j3.target.items ? j3.partial : void 0
      };
    });
    const options = {
      ...snap.options,
      ...speedValues(),
      adaptive: settings.value.adaptive
    };
    await runNow({ targets: jobs.map((j3) => j3.target), kind: "delete", options, oldestFirst: snap.oldestFirst ?? false, account, jobs, dropped: snap.dropped ?? 0 });
  }
  function discardSession() {
    clearTimeout(persistTimer);
    persistTimer = 0;
    const account = ig.me.peek()?.pk;
    if (account) saveSession(account, null);
  }
  function exportRecords(records, format, name) {
    const file = `${name}-${timestampForFile()}`;
    const credit = { text: BRAND, url: REPO_URL };
    if (format === "json") downloadFile(archiveToJson(records, credit), `${file}.json`, "application/json");
    else if (format === "csv") downloadFile(archiveToCsv(records), `${file}.csv`, "text/csv;charset=utf-8");
    else downloadFile(archiveToHtml(records, name, categoryLabels(), credit), `${file}.html`, "text/html;charset=utf-8");
  }
  async function copyText(text2) {
    try {
      await navigator.clipboard.writeText(text2);
      toast("success", "toast.copied");
    } catch {
    }
  }

  // node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
  var f4 = /* @__PURE__ */ Symbol.for("pv");
  var o4 = 0;
  function a4(t5, e4, n3, u4, a5, i5) {
    e4 || (e4 = {});
    var c4, l4, p5 = e4;
    if ("ref" in p5 && "function" != typeof t5) for (l4 in p5 = {}, e4) "ref" == l4 ? c4 = e4[l4] : p5[l4] = e4[l4];
    var s5 = { type: t5, props: p5, key: n3, ref: c4, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: f4, __v: --o4, __i: -1, __u: 0 };
    return (a5 || i5) && (s5.__source = a5, s5.__self = i5), n.vnode && n.vnode(s5), s5;
  }

  // src/ui/components/Icon.tsx
  var CIRCLE = "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z";
  var PATHS = {
    trash: ["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6", "M10 11v6", "M14 11v6"],
    sparkles: ["M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z", "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"],
    hash: ["M4 9h16", "M4 15h16", "M10 3L8 21", "M16 3l-2 18"],
    message: ["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"],
    users: ["M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1", "M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0", "M22 20v-1a4 4 0 0 0-3-3.9", "M16 3.1a4 4 0 0 1 0 7.8"],
    server: ["M6 3h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M6 14h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z", "M8 6.5h.01", "M8 17.5h.01"],
    list: ["M9 6h12", "M9 12h12", "M9 18h12", "M4 6h.01", "M4 12h.01", "M4 18h.01"],
    package: ["M21 8l-9-5-9 5 9 5 9-5z", "M3 8v8l9 5 9-5V8", "M12 13v8", "M7.5 5.5l9 5"],
    archive: ["M3 4h18v4H3z", "M5 8v12h14V8", "M10 12h4"],
    log: ["M14 3H6v18h12V7z", "M14 3v4h4", "M9 13h6", "M9 17h6", "M9 9h1"],
    sliders: ["M4 21v-7", "M4 10V3", "M12 21v-9", "M12 8V3", "M20 21v-5", "M20 12V3", "M1 14h6", "M9 8h6", "M17 16h6"],
    x: ["M18 6L6 18", "M6 6l12 12"],
    minus: ["M5 12h14"],
    play: ["M7 4l13 8-13 8z"],
    pause: ["M7 4h3v16H7z", "M14 4h3v16h-3z"],
    stop: ["M6 6h12v12H6z"],
    eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"],
    filter: ["M3 5h18l-7 8v6l-4 2v-8z"],
    chevronDown: ["M6 9l6 6 6-6"],
    chevronLeft: ["M15 18l-6-6 6-6"],
    check: ["M5 12l5 5 9-10"],
    search: ["M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z", "M21 21l-5-5"],
    refresh: ["M21 12a9 9 0 1 1-2.6-6.4", "M21 3v6h-6"],
    download: ["M12 3v12", "M7 10l5 5 5-5", "M5 21h14"],
    copy: ["M9 9h11v11H9z", "M5 15H4V4h11v1"],
    crosshair: [CIRCLE, "M12 2v5", "M12 17v5", "M2 12h5", "M17 12h5"],
    clock: [CIRCLE, "M12 7v5l3 2"],
    alert: ["M12 3l10 18H2z", "M12 10v4", "M12 17h.01"],
    info: [CIRCLE, "M12 11v5", "M12 8h.01"],
    checkCircle: [CIRCLE, "M8 12l3 3 5-6"],
    xCircle: [CIRCLE, "M9 9l6 6", "M15 9l-6 6"],
    skip: [CIRCLE, "M8 12h8"],
    upload: ["M12 21V9", "M7 14l5-5 5 5", "M5 3h14"],
    folder: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
    shield: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M9 12l2 2 4-4"],
    zap: ["M13 2L4 14h7l-1 8 9-12h-7z"],
    key: ["M8 20a4 4 0 1 1 0-8 4 4 0 0 1 0 8z", "M11 13l9-9", "M16 8l3 3", "M18 6l2 2"],
    history: ["M3 12a9 9 0 1 0 3-6.7L3 8", "M3 3v5h5", "M12 7v5l4 2"],
    external: ["M14 4h6v6", "M20 4l-9 9", "M18 14v6H4V6h6"],
    bell: ["M18 16H6l1.5-2V10a4.5 4.5 0 0 1 9 0v4z", "M10 19a2 2 0 0 0 4 0"],
    calendar: ["M4 6h16v15H4z", "M4 10h16", "M9 3v4", "M15 3v4"],
    paperclip: ["M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"],
    pin: ["M9 4h6l-1 6 4 3H6l4-3z", "M12 13v8"],
    user: ["M20 21a8 8 0 0 0-16 0", "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0"],
    globe: [CIRCLE, "M3 12h18", "M12 3a14 14 0 0 1 0 18", "M12 3a14 14 0 0 0 0 18"],
    plus: ["M12 5v14", "M5 12h14"],
    bookmark: ["M6 3h12v18l-6-4-6 4z"],
    chart: ["M3 21h18", "M6 17v-5", "M11 17V7", "M16 17v-8", "M21 17v-3"],
    sort: ["M7 4v16", "M3 16l4 4 4-4", "M14 6h7", "M14 12h5", "M14 18h3"],
    heart: ["M12 20s-7.5-4.6-9.3-9.2C1.5 7.6 3.6 4.5 6.9 4.5c2 0 3.4 1.1 5.1 3 1.7-1.9 3.1-3 5.1-3 3.3 0 5.4 3.1 4.2 6.3C19.5 15.4 12 20 12 20z"],
    send: ["M21 3L10 14", "M21 3l-7 18-4-7-7-4z"],
    grid: ["M4 4h16v16H4z", "M9.3 4v16", "M14.7 4v16", "M4 9.3h16", "M4 14.7h16"],
    userMinus: ["M16 21a6 6 0 0 0-12 0", "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0", "M16 11h6"],
    image: ["M4 4h16v16H4z", "M4 16l5-5 4 4 3-3 4 4", "M15.5 8.5h.01"],
    film: ["M4 3h16v18H4z", "M8 3v18", "M16 3v18", "M4 8h4", "M4 16h4", "M16 8h4", "M16 16h4"],
    instagram: ["M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z", "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0", "M17.5 6.5h.01"]
  };
  function Icon({ name, size, class: cls }) {
    return /* @__PURE__ */ a4(
      "svg",
      {
        class: `icon${size ? ` ${size}` : ""}${cls ? ` ${cls}` : ""}`,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
        children: PATHS[name].map((d4) => /* @__PURE__ */ a4("path", { d: d4 }))
      }
    );
  }

  // src/ui/components/primitives.tsx
  function Button({ variant, small, icon, children, class: cls, ...rest }) {
    const classes = ["btn", variant, small && "sm", !children && icon && "icon-only", cls].filter(Boolean).join(" ");
    return /* @__PURE__ */ a4("button", { type: "button", class: classes, ...rest, children: [
      icon && /* @__PURE__ */ a4(Icon, { name: icon, size: small ? "sm" : void 0 }),
      children
    ] });
  }
  function Segmented(props) {
    return /* @__PURE__ */ a4("div", { class: `seg${props.full ? " full" : ""}`, role: "radiogroup", "aria-label": props.label, children: props.options.map((o5) => /* @__PURE__ */ a4(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": o5.value === props.value,
        class: o5.value === props.value ? "on" : "",
        title: o5.title,
        onClick: () => props.onChange(o5.value),
        children: [
          o5.icon && /* @__PURE__ */ a4(Icon, { name: o5.icon, size: "sm" }),
          o5.label
        ]
      }
    )) });
  }
  function Chip(props) {
    return /* @__PURE__ */ a4(
      "button",
      {
        type: "button",
        class: `chip${props.on ? " on" : ""}${props.negative ? " neg" : ""}`,
        "aria-pressed": props.on,
        onClick: props.onClick,
        children: [
          props.on ? /* @__PURE__ */ a4(Icon, { name: props.negative ? "x" : "check", size: "sm" }) : props.icon && /* @__PURE__ */ a4(Icon, { name: props.icon, size: "sm" }),
          props.children
        ]
      }
    );
  }
  function Switch(props) {
    return /* @__PURE__ */ a4("label", { class: `switch${props.checked ? " on" : ""}`, children: [
      /* @__PURE__ */ a4("input", { type: "checkbox", checked: props.checked, onChange: (e4) => props.onChange(e4.currentTarget.checked) }),
      /* @__PURE__ */ a4("span", { class: "track" }),
      /* @__PURE__ */ a4("span", { class: "text", children: [
        /* @__PURE__ */ a4("b", { children: props.label }),
        props.desc && /* @__PURE__ */ a4("span", { class: "hint", children: props.desc })
      ] })
    ] });
  }
  function Field(props) {
    return /* @__PURE__ */ a4("div", { class: "field", children: [
      /* @__PURE__ */ a4("label", { children: props.label }),
      props.children,
      props.error ? /* @__PURE__ */ a4("span", { class: "hint error", children: props.error }) : props.hint && /* @__PURE__ */ a4("span", { class: "hint", children: props.hint })
    ] });
  }
  function Section(props) {
    const collapsible = props.onToggle !== void 0;
    const open = props.open ?? true;
    return /* @__PURE__ */ a4("section", { class: "section", children: [
      /* @__PURE__ */ a4("div", { class: "section-head", children: [
        collapsible ? /* @__PURE__ */ a4("button", { type: "button", class: `toggle${open ? "" : " closed"}`, onClick: props.onToggle, "aria-expanded": open, children: [
          /* @__PURE__ */ a4(Icon, { name: "chevronDown", size: "sm" }),
          /* @__PURE__ */ a4("h3", { children: props.title })
        ] }) : /* @__PURE__ */ a4("h3", { children: props.title }),
        /* @__PURE__ */ a4("div", { class: "spacer" }),
        props.aside
      ] }),
      open && props.children
    ] });
  }
  function Avatar(props) {
    const [failed, setFailed] = s2({ url: props.url, times: 0 });
    const times = failed.url === props.url ? failed.times : 0;
    const cls = `avatar priv${props.square ? " square" : ""}${props.size ? ` ${props.size}` : ""}`;
    return /* @__PURE__ */ a4("span", { class: cls, "aria-hidden": "true", children: props.url && times < 2 ? /* @__PURE__ */ a4(
      "img",
      {
        src: props.url,
        alt: "",
        loading: "lazy",
        referrerpolicy: "no-referrer",
        crossorigin: times === 0 ? "anonymous" : void 0,
        onError: () => setFailed({ url: props.url, times: times + 1 })
      },
      `${times}:${props.url}`
    ) : props.icon ? /* @__PURE__ */ a4(Icon, { name: props.icon, size: "sm" }) : initials(props.name) });
  }
  function Progress(props) {
    const indeterminate = props.value === null;
    const cls = ["progress", props.tone, indeterminate && "indeterminate", props.paused && "paused", props.small && "sm"].filter(Boolean).join(" ");
    return /* @__PURE__ */ a4("div", { class: cls, role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": props.value ?? void 0, children: /* @__PURE__ */ a4("i", { style: { width: `${Math.max(0, Math.min(100, props.value ?? 0))}%` } }) });
  }
  function Stat(props) {
    return /* @__PURE__ */ a4("div", { class: `stat${props.tone ? ` ${props.tone}` : ""}`, children: [
      /* @__PURE__ */ a4("span", { children: props.label }),
      /* @__PURE__ */ a4("b", { children: props.value })
    ] });
  }
  function Banner(props) {
    return /* @__PURE__ */ a4("div", { class: `banner ${props.tone}`, role: props.tone === "info" ? "status" : "alert", children: [
      /* @__PURE__ */ a4(Icon, { name: props.icon ?? (props.tone === "info" ? "info" : "alert") }),
      /* @__PURE__ */ a4("div", { children: [
        props.title && /* @__PURE__ */ a4("b", { children: props.title }),
        props.children && /* @__PURE__ */ a4("div", { class: "hint", children: props.children })
      ] }),
      props.actions && /* @__PURE__ */ a4("div", { class: "row", children: props.actions })
    ] });
  }
  function Empty(props) {
    return /* @__PURE__ */ a4("div", { class: "empty", children: [
      /* @__PURE__ */ a4(Icon, { name: props.icon }),
      /* @__PURE__ */ a4("div", { children: props.children })
    ] });
  }
  function RangeField(props) {
    return /* @__PURE__ */ a4(Field, { label: props.label, children: /* @__PURE__ */ a4("div", { class: "range", children: [
      /* @__PURE__ */ a4(
        "input",
        {
          type: "range",
          min: props.min,
          max: props.max,
          step: props.step,
          value: props.value,
          onInput: (e4) => props.onChange(Number(e4.currentTarget.value)),
          "aria-label": props.label
        }
      ),
      /* @__PURE__ */ a4("output", { children: [
        props.value,
        props.unit ?? " ms"
      ] })
    ] }) });
  }

  // src/core/schedule.ts
  var HOUR = 36e5;
  function nextRunAt(rule) {
    return rule.lastRunAt === null ? rule.createdAt : rule.lastRunAt + rule.intervalHours * HOUR;
  }
  var isDue = (rule, now) => rule.enabled && now >= nextRunAt(rule);
  function dueRules(rules2, now) {
    return rules2.filter((r4) => isDue(r4, now)).sort((a5, b3) => nextRunAt(a5) - nextRunAt(b3));
  }

  // src/ui/auto.ts
  var CHECK_EVERY = 6e4;
  var STARTUP_DELAY = 9e4;
  var NOTE_EVERY = 1e4;
  var NEWS_WITHIN = 9e4;
  var runsElsewhere = ({ lastResult }, now = Date.now()) => !!lastResult?.running && now - lastResult.at < NEWS_WITHIN;
  var INTERVALS = [6, 12, 24, 72, 168];
  var RULE_CATEGORIES = ["comments", "likes", "posts", "saved", "following", "followers"];
  function updateRule(id2, patch) {
    rules.value = storedRules().map((r4) => r4.id === id2 ? { ...r4, ...patch } : r4);
  }
  function currentRuleDraft() {
    const f5 = filter.value;
    const built = buildFilter(f5);
    if ("error" in built) return { error: built.error };
    const categories = target.categories.value.filter((c4) => RULE_CATEGORIES.includes(c4));
    if (!categories.length) return { error: target.categories.value.includes("dms") ? "auto.noDms" : "toast.noTarget" };
    const postAction = target.postAction.value;
    return { filter: f5, categories, targets: categories.map((c4) => targetFor(c4, postAction)) };
  }
  function createRule(name, intervalHours) {
    const draft = currentRuleDraft();
    if ("error" in draft) {
      toast("error", draft.error);
      return false;
    }
    const account = readyAccount();
    if (!account) return false;
    const rule = {
      id: `r-${Date.now().toString(36)}`,
      name: name.trim().slice(0, 40) || t4("auto.defaultName"),
      enabled: true,
      intervalHours,
      filter: { ...draft.filter },
      categories: draft.categories,
      postAction: target.postAction.peek(),
      account,
      createdAt: Date.now(),
      lastRunAt: null,
      lastResult: null
    };
    rules.value = [...storedRules(), rule];
    toast("success", "auto.created", { name: rule.name });
    return true;
  }
  var toggleRule = (id2) => {
    const rule = rules.peek().find((r4) => r4.id === id2);
    if (!rule) return;
    if (rule.enabled) return updateRule(id2, { enabled: false, pausedByUpdate: void 0 });
    const account = readyAccount();
    if (account) updateRule(id2, { enabled: true, account, pausedByUpdate: void 0 });
  };
  var deleteRule = (id2) => rules.value = storedRules().filter((r4) => r4.id !== id2);
  var acknowledgePausedRules = () => rules.value = storedRules().map((r4) => ({ ...r4, pausedByUpdate: void 0 }));
  var ruleTargets = (rule) => rule.categories.filter((c4) => RULE_CATEGORIES.includes(c4)).map((c4) => targetFor(c4, rule.postAction));
  var busy = false;
  var settledAccount = () => {
    const id2 = sessionUserId();
    return id2 && ig.state.peek() === "ok" && ig.me.peek()?.pk === id2 ? id2 : null;
  };
  async function runRule(id2, manual = false) {
    const rule = rules.peek().find((r4) => r4.id === id2);
    if (!rule || busy) return;
    if (engine.isActive) {
      if (manual) toast("warn", "toast.busy");
      return;
    }
    const account = manual ? readyAccount() : settledAccount();
    if (!account) return;
    if (rule.account !== account && (rule.account || !manual)) {
      if (manual) toast("warn", "auto.otherAccount");
      return;
    }
    busy = true;
    let unwatch = () => {
    };
    let notes = 0;
    try {
      const built = buildFilter({ ...defaultUiFilter(), ...rule.filter });
      if ("error" in built) {
        updateRule(id2, { lastRunAt: Date.now(), lastResult: { at: Date.now(), done: 0, failed: 0, error: t4(built.error) } });
        return;
      }
      const claim = () => {
        const fresh = storedRules().find((r4) => r4.id === id2);
        if (!fresh || !manual && (!fresh.enabled || fresh.lastRunAt !== rule.lastRunAt)) return false;
        const note = (done, failed) => updateRule(id2, { lastResult: { at: Date.now(), done, failed, stopped: true, running: true } });
        updateRule(id2, { lastRunAt: Date.now() });
        note(0, 0);
        notes = window.setInterval(() => note(engine.stats.done, engine.stats.failed), NOTE_EVERY);
        log("info", "log.autoStart", { name: rule.name });
        return true;
      };
      if (!manual) {
        unwatch = x3(() => {
          if (!settings.value.auto || !rules.value.some((r4) => r4.id === id2 && r4.enabled)) engine.stop();
        });
      }
      const result = await runJobs({
        targets: ruleTargets(rule),
        kind: "auto",
        options: engineOptions(built, false),
        oldestFirst: built.oldestFirst,
        account,
        rule: { id: id2, name: rule.name },
        claim
      });
      unwatch();
      clearInterval(notes);
      if (result !== "ran") {
        if (manual && result === "busy") toast("warn", "toast.busyElsewhere");
        return;
      }
      const s5 = engine.stats;
      const stopped = cutShort(engine.jobs);
      const problem = runProblem();
      updateRule(id2, { lastResult: { at: Date.now(), done: s5.done, failed: s5.failed, stopped, error: problem ?? void 0 } });
      if (problem) {
        toastText("error", `${rule.name} — ${problem}`);
        if (settings.peek().notify) desktopNotify(`${APP_NAME} — ${rule.name}`, problem);
      } else if (s5.done > 0 || manual) {
        toast("success", "auto.done", { name: rule.name, n: s5.done });
        if (settings.peek().notify && s5.done > 0) {
          desktopNotify(`${APP_NAME} — ${rule.name}`, t4("auto.done", { name: rule.name, n: s5.done }));
        }
      }
    } catch (err2) {
      if (!isAbortError(err2)) {
        updateRule(id2, { lastResult: { at: Date.now(), done: 0, failed: 0, error: err2.message } });
      }
    } finally {
      unwatch();
      clearInterval(notes);
      busy = false;
    }
  }
  async function tick() {
    if (busy || engine.isActive || confirmDialog.peek()) return;
    const account = settledAccount();
    const { auto } = load("settings", settings.peek());
    if (auto !== settings.peek().auto) updateSettings({ auto });
    if (!account || !auto) return;
    rules.value = storedRules();
    const [next] = dueRules(rules.peek().filter((r4) => r4.account === account), Date.now());
    if (next) await runRule(next.id);
  }
  function startScheduler() {
    if (rules.peek().some((r4) => r4.pausedByUpdate)) {
      log("warn", "log.rulesPaused");
      toast("warn", "auto.pausedByUpdate");
    }
    setTimeout(() => {
      void tick();
      setInterval(() => void tick(), CHECK_EVERY);
    }, STARTUP_DELAY);
  }

  // src/ui/pages/FilterForm.tsx
  var KIND_ICONS = { photo: "image", video: "play", reel: "film", carousel: "grid" };
  var unreadable = (entries) => entries.length ? t4("filters.unreadable", { list: entries.map((e4) => truncate(e4, 60)).join(", ") }) : null;
  var PRESETS = [["preset.7d", 7], ["preset.30d", 30], ["preset.1y", 365], ["preset.2y", 730]];
  function FilterForm() {
    const f5 = filter.value;
    const set = updateFilter;
    const cats = target.categories.value;
    const regexError = compileRegex(f5.pattern).error;
    const keep = readAccounts(f5.keepText);
    const only = readAccounts(f5.onlyText);
    const activity = cats.includes("comments") || cats.includes("likes");
    const media = cats.includes("likes") || cats.includes("posts") || cats.includes("saved");
    const follows = cats.includes("following") || cats.includes("followers");
    const toggleKind = (k4) => set({ kinds: f5.kinds.includes(k4) ? f5.kinds.filter((x5) => x5 !== k4) : [...f5.kinds, k4] });
    return /* @__PURE__ */ a4("div", { class: "card stack", children: [
      /* @__PURE__ */ a4("div", { class: "grid-2", children: [
        /* @__PURE__ */ a4(Field, { label: t4("filters.content"), hint: t4("filters.contentHint"), children: /* @__PURE__ */ a4("input", { class: "input priv", value: f5.content, placeholder: t4("filters.contentPh"), onInput: (e4) => set({ content: e4.currentTarget.value }) }) }),
        /* @__PURE__ */ a4(
          Field,
          {
            label: t4("filters.pattern"),
            error: regexError ? t4("filters.patternInvalid", { error: regexError }) : null,
            hint: t4("filters.patternHint"),
            children: /* @__PURE__ */ a4(
              "input",
              {
                class: `input mono priv${regexError ? " invalid" : ""}`,
                value: f5.pattern,
                spellcheck: false,
                placeholder: t4("filters.patternPh"),
                onInput: (e4) => set({ pattern: e4.currentTarget.value })
              }
            )
          }
        )
      ] }),
      /* @__PURE__ */ a4("div", { class: "grid-2", children: [
        /* @__PURE__ */ a4(
          Field,
          {
            label: t4("filters.keep"),
            error: unreadable(keep.unreadable),
            hint: keep.names.length ? t4("filters.accountsN", { n: keep.names.length }) : t4("filters.keepHint"),
            children: /* @__PURE__ */ a4("input", { class: `input priv${keep.unreadable.length ? " invalid" : ""}`, value: f5.keepText, placeholder: t4("filters.accountsPh"), onInput: (e4) => set({ keepText: e4.currentTarget.value }) })
          }
        ),
        /* @__PURE__ */ a4(
          Field,
          {
            label: t4("filters.only"),
            error: unreadable(only.unreadable),
            hint: only.names.length ? t4("filters.accountsN", { n: only.names.length }) : t4("filters.onlyHint"),
            children: /* @__PURE__ */ a4("input", { class: `input priv${only.unreadable.length ? " invalid" : ""}`, value: f5.onlyText, placeholder: t4("filters.accountsPh"), onInput: (e4) => set({ onlyText: e4.currentTarget.value }) })
          }
        )
      ] }),
      media && /* @__PURE__ */ a4(Field, { label: t4("filters.kinds"), hint: t4("filters.kindsHint"), children: /* @__PURE__ */ a4("div", { class: "chips", children: KIND_FILTERS.map((k4) => /* @__PURE__ */ a4(Chip, { on: f5.kinds.includes(k4), icon: KIND_ICONS[k4], onClick: () => toggleKind(k4), children: kindLabel(k4) })) }) }),
      /* @__PURE__ */ a4("hr", { class: "sep" }),
      /* @__PURE__ */ a4(Field, { label: t4("filters.period"), hint: activity ? t4("filters.periodActivity") : t4("filters.periodHint"), children: [
        /* @__PURE__ */ a4("div", { class: "grid-2", children: [
          /* @__PURE__ */ a4("div", { class: "field", children: [
            /* @__PURE__ */ a4("span", { class: "hint", children: t4("filters.after") }),
            /* @__PURE__ */ a4("input", { type: "datetime-local", class: "input", value: f5.afterDate, onInput: (e4) => set({ afterDate: e4.currentTarget.value }) })
          ] }),
          /* @__PURE__ */ a4("div", { class: "field", children: [
            /* @__PURE__ */ a4("span", { class: "hint", children: t4("filters.before") }),
            /* @__PURE__ */ a4(
              "input",
              {
                type: "datetime-local",
                class: "input",
                value: f5.olderThanDays ? daysAgoLocal(f5.olderThanDays) : f5.beforeDate,
                disabled: !!f5.olderThanDays,
                onInput: (e4) => set({ beforeDate: e4.currentTarget.value, olderThanDays: null })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ a4("div", { class: "row wrap", children: [
          /* @__PURE__ */ a4("span", { class: "hint", children: t4("filters.olderThan") }),
          PRESETS.map(([key, days]) => /* @__PURE__ */ a4(
            Chip,
            {
              on: f5.olderThanDays === days,
              icon: "clock",
              onClick: () => set({ olderThanDays: f5.olderThanDays === days ? null : days, beforeDate: "" }),
              children: t4(key)
            }
          )),
          (f5.afterDate || f5.beforeDate || f5.olderThanDays) && /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "x", onClick: () => set({ afterDate: "", beforeDate: "", olderThanDays: null }), children: t4("action.clear") })
        ] }),
        f5.olderThanDays && /* @__PURE__ */ a4("span", { class: "hint", children: t4("filters.relativeHint") })
      ] }),
      (activity || follows) && /* @__PURE__ */ a4("hr", { class: "sep" }),
      activity && /* @__PURE__ */ a4(Switch, { checked: f5.oldestFirst, onChange: (v4) => set({ oldestFirst: v4 }), label: t4("filters.oldestFirst"), desc: t4("filters.oldestFirstDesc") }),
      cats.includes("following") && /* @__PURE__ */ a4(Switch, { checked: f5.notFollowingBack, onChange: (v4) => set({ notFollowingBack: v4 }), label: t4("filters.notFollowingBack"), desc: t4("filters.notFollowingBackDesc") }),
      follows && /* @__PURE__ */ a4(Switch, { checked: f5.skipVerified, onChange: (v4) => set({ skipVerified: v4 }), label: t4("filters.skipVerified") })
    ] });
  }

  // src/ui/pages/WipePage.tsx
  function WipePage() {
    const view = ui.wipeView.value;
    if (view === "run") return /* @__PURE__ */ a4(RunView, {});
    if (view === "results") return /* @__PURE__ */ a4(ResultsView, {});
    return /* @__PURE__ */ a4(WipeForm, {});
  }
  function AccountBanner() {
    const state = ig.state.value;
    if (state === "ok") return null;
    if (state === "detecting") return /* @__PURE__ */ a4(Banner, { tone: "info", icon: "user", title: t4("account.detecting") });
    return /* @__PURE__ */ a4(
      Banner,
      {
        tone: "warn",
        icon: "user",
        title: t4("account.missing"),
        actions: /* @__PURE__ */ a4(Button, { small: true, icon: "refresh", onClick: () => void refreshAccount(true), children: t4("settings.redetect") }),
        children: t4("account.missingHint")
      }
    );
  }
  function SessionBanner() {
    const snap = savedSession.value;
    const status = run.status.value;
    if (!snap || status === "running" || status === "paused" || status === "stopping" || run.elsewhere.value) return null;
    const left = snap.jobs.filter((j3) => !isOver(j3));
    if (!left.length) return null;
    const again = relisted(snap);
    return /* @__PURE__ */ a4(
      Banner,
      {
        tone: "info",
        icon: "history",
        title: t4("session.found", { n: left.length }),
        actions: /* @__PURE__ */ a4($, { children: [
          /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", onClick: discardSession, children: t4("session.discard") }),
          /* @__PURE__ */ a4(Button, { small: true, variant: "primary", icon: "play", onClick: () => void resumeSession(), children: t4("session.resume") })
        ] }),
        children: [
          t4("session.foundHint", { what: left.map((j3) => j3.target.label).join(", "), date: formatDate(sessionStart(snap)) }),
          again.length > 0 && ` ${t4("session.relisted", { what: again.join(", ") })}`,
          !!snap.dropped && ` ${t4("session.dropped", { n: fmt(snap.dropped) })}`
        ]
      }
    );
  }
  function PausedRulesBanner() {
    if (!rules.value.some((r4) => r4.pausedByUpdate)) return null;
    return /* @__PURE__ */ a4(
      Banner,
      {
        tone: "warn",
        icon: "clock",
        title: t4("auto.pausedByUpdate"),
        actions: /* @__PURE__ */ a4($, { children: [
          /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", onClick: acknowledgePausedRules, children: t4("action.ok") }),
          /* @__PURE__ */ a4(Button, { small: true, onClick: () => ui.tab.value = "auto", children: t4("auto.see") })
        ] }),
        children: t4("auto.pausedByUpdateHint")
      }
    );
  }
  function WipeForm() {
    const f5 = filter.value;
    const active = activeFilterCount(f5);
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4(AccountBanner, {}),
      /* @__PURE__ */ a4(SessionBanner, {}),
      /* @__PURE__ */ a4(PausedRulesBanner, {}),
      /* @__PURE__ */ a4(PresetsBar, {}),
      /* @__PURE__ */ a4(Section, { title: t4("target.title"), children: /* @__PURE__ */ a4(CategoryPanel, {}) }),
      /* @__PURE__ */ a4(
        Section,
        {
          title: t4("filters.title"),
          open: ui.filtersOpen.value,
          onToggle: () => ui.filtersOpen.value = !ui.filtersOpen.value,
          aside: /* @__PURE__ */ a4($, { children: [
            active > 0 && /* @__PURE__ */ a4("span", { class: "pill accent", children: t4("filters.active", { n: active }) }),
            active > 0 && /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", onClick: () => filter.value = defaultUiFilter(), children: t4("filters.reset") })
          ] }),
          children: /* @__PURE__ */ a4(FilterForm, {})
        }
      )
    ] });
  }
  var CATEGORY_LIST = ["comments", "likes", "dms", "posts", "saved", "following", "followers"];
  var EXPERIMENTAL = ["dms", "posts", "saved", "followers"];
  function CategoryPanel() {
    const selected = target.categories.value;
    const threadId = ig.location.value.threadId;
    const title = ig.threadTitle.value;
    const busy2 = run.status.value === "running" || run.status.value === "paused";
    const toggle = (c4) => {
      target.categories.value = selected.includes(c4) ? selected.filter((x5) => x5 !== c4) : [...selected, c4];
    };
    return /* @__PURE__ */ a4("div", { class: "stack", children: [
      /* @__PURE__ */ a4("div", { class: "mode-cards cats", children: CATEGORY_LIST.map((c4) => {
        const on = selected.includes(c4);
        const desc = c4 === "dms" ? threadId ? t4("target.dmWith", { name: title ?? "…" }) : t4("target.dmClosed") : t4(`cat.${c4}Desc`);
        return /* @__PURE__ */ a4("button", { type: "button", class: `mode-card${on ? " on" : ""}`, "aria-pressed": on, disabled: busy2, onClick: () => toggle(c4), children: [
          /* @__PURE__ */ a4(Icon, { name: CATEGORY_ICON[c4] }),
          /* @__PURE__ */ a4("div", { children: [
            /* @__PURE__ */ a4("b", { children: [
              categoryLabel(c4),
              EXPERIMENTAL.includes(c4) && /* @__PURE__ */ a4("span", { class: "pill warn tiny", children: t4("target.beta") })
            ] }),
            /* @__PURE__ */ a4("span", { class: c4 === "dms" && threadId ? "priv" : void 0, children: desc })
          ] }),
          /* @__PURE__ */ a4("span", { class: `tick${on ? " on" : ""}`, children: /* @__PURE__ */ a4(Icon, { name: "check", size: "sm" }) })
        ] }, c4);
      }) }),
      selected.includes("posts") && /* @__PURE__ */ a4("div", { class: "card stack tight", children: [
        /* @__PURE__ */ a4("div", { class: "row wrap", children: [
          /* @__PURE__ */ a4("span", { class: "label grow", children: t4("target.postAction") }),
          /* @__PURE__ */ a4(
            Segmented,
            {
              value: target.postAction.value,
              onChange: (v4) => target.postAction.value = v4,
              options: [
                { value: "archive", label: t4("target.postArchive"), icon: "archive" },
                { value: "delete", label: t4("target.postDelete"), icon: "trash" }
              ]
            }
          )
        ] }),
        /* @__PURE__ */ a4("span", { class: "hint", children: t4(target.postAction.value === "archive" ? "target.postArchiveHint" : "target.postDeleteHint") })
      ] }),
      selected.includes("dms") && /* @__PURE__ */ a4(Banner, { tone: threadId ? "info" : "warn", icon: "send", title: t4(threadId ? "target.dmHowTitle" : "target.dmClosed"), children: t4("target.dmHow") }),
      (selected.includes("following") || selected.includes("followers")) && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "shield", children: t4("target.followWarning") })
    ] });
  }
  function PresetsBar() {
    const list = presets.value;
    const busy2 = run.status.value === "running" || run.status.value === "paused";
    const [naming, setNaming] = s2(false);
    const [name, setName] = s2("");
    const inputRef = _2(null);
    y2(() => {
      if (naming) inputRef.current?.focus();
    }, [naming]);
    const close = () => {
      setNaming(false);
      setName("");
    };
    const submit = () => {
      if (!name.trim()) return;
      savePreset(name);
      close();
    };
    return /* @__PURE__ */ a4("div", { class: "presets", children: [
      /* @__PURE__ */ a4("span", { class: "label", children: [
        /* @__PURE__ */ a4(Icon, { name: "bookmark", size: "sm" }),
        t4("presets.title")
      ] }),
      list.map((p5) => /* @__PURE__ */ a4("span", { class: "preset-chip", children: [
        /* @__PURE__ */ a4("button", { type: "button", disabled: busy2, onClick: () => applyPreset(p5.id), children: p5.name }),
        /* @__PURE__ */ a4("button", { type: "button", class: "x", title: t4("presets.delete"), "aria-label": t4("presets.delete"), onClick: () => deletePreset(p5.id), children: /* @__PURE__ */ a4(Icon, { name: "x", size: "sm" }) })
      ] }, p5.id)),
      naming ? /* @__PURE__ */ a4("span", { class: "row", children: [
        /* @__PURE__ */ a4(
          "input",
          {
            ref: inputRef,
            class: "input sm",
            value: name,
            maxLength: 40,
            placeholder: t4("presets.namePh"),
            onInput: (e4) => setName(e4.currentTarget.value),
            onKeyDown: (e4) => {
              if (e4.key === "Enter") submit();
              if (e4.key === "Escape") close();
            }
          }
        ),
        /* @__PURE__ */ a4(Button, { small: true, variant: "primary", disabled: !name.trim(), onClick: submit, children: t4("presets.save") }),
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "x", "aria-label": t4("action.cancel"), onClick: close })
      ] }) : /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "plus", onClick: () => setNaming(true), children: t4("presets.saveCurrent") }),
      !list.length && !naming && /* @__PURE__ */ a4("span", { class: "hint", children: t4("presets.empty") })
    ] });
  }
  var isOver = (j3) => j3.status === "done" || j3.status === "skipped";
  function percentDone(stats = run.stats.value, status = run.status.value, jobs = run.jobs.value) {
    if (stats.total) return Math.min(100, stats.processed / stats.total * 100);
    return status !== "finished" ? null : jobs.every(isOver) ? 100 : 0;
  }
  function Problems({ halted, failed }) {
    return /* @__PURE__ */ a4($, { children: [
      halted && /* @__PURE__ */ a4(Banner, { tone: "danger", icon: "shield", title: t4(`halt.${halted}`), children: t4(`halt.${halted}Hint`) }),
      failed.map((j3) => /* @__PURE__ */ a4(Banner, { tone: "danger", icon: "alert", title: t4("results.failed", { label: j3.target.label }), children: jobError(j3.error ?? "") }, j3.id))
    ] });
  }
  function RunView() {
    run.recent.version.value;
    const rule = run.rule.value;
    const last = run.last.value;
    const mine = rule && !run.showRule.value ? last : null;
    const status = mine ? "finished" : run.status.value;
    const { stats, jobs, recent } = mine ?? { stats: run.stats.value, jobs: run.jobs.value, recent: [...run.recent.items] };
    const preview2 = run.kind.value === "preview";
    const pct = percentDone(stats, status, jobs);
    const finished = status === "finished";
    const ruleLabel = rule && t4("auto.running", { name: rule.name });
    const short = finished && !preview2 && !stats.haltReason && jobs.every(isOver) ? shortfall(stats, jobs) : null;
    return /* @__PURE__ */ a4($, { children: [
      ruleLabel && (last ? /* @__PURE__ */ a4(
        Segmented,
        {
          value: mine ? "mine" : "rule",
          onChange: (v4) => run.showRule.value = v4 === "rule",
          options: [{ value: "mine", label: t4("run.mine"), icon: "trash" }, { value: "rule", label: ruleLabel, icon: "clock" }]
        }
      ) : /* @__PURE__ */ a4("div", { class: "row", children: /* @__PURE__ */ a4("span", { class: "pill accent", children: ruleLabel }) })),
      /* @__PURE__ */ a4(Problems, { halted: stats.haltReason, failed: finished ? jobs.filter((j3) => j3.status === "failed") : [] }),
      short && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "alert", title: t4("run.incompleteTitle"), children: short }),
      stats.limitedUntil && !finished && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "clock", title: t4("run.limited", { time: new Date(stats.limitedUntil).toLocaleTimeString() }), children: t4("run.limitedHint") }),
      run.onScreen.value && !finished && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "send", title: t4("run.onScreen"), children: t4("run.onScreenHint") }),
      stats.cooldownUntil && !finished && /* @__PURE__ */ a4(Banner, { tone: "info", icon: "clock", title: t4("run.cooldown", { time: new Date(stats.cooldownUntil).toLocaleTimeString() }), children: t4("run.cooldownHint") }),
      /* @__PURE__ */ a4("div", { class: "hero", children: [
        /* @__PURE__ */ a4("div", { class: "row", children: [
          /* @__PURE__ */ a4(StatusPill, { of: { status, stats, jobs } }),
          /* @__PURE__ */ a4("span", { class: "muted small", children: [
            t4("run.elapsed"),
            " ",
            formatDuration(stats.elapsedMs)
          ] }),
          /* @__PURE__ */ a4("div", { class: "spacer" }),
          finished && /* @__PURE__ */ a4(Button, { small: true, icon: "chevronLeft", onClick: () => ui.wipeView.value = "form", children: t4("action.newRun") })
        ] }),
        /* @__PURE__ */ a4("div", { class: "hero-top", children: [
          /* @__PURE__ */ a4("div", { class: "hero-pct", children: pct === null ? "—" : `${Math.floor(pct)}%` }),
          /* @__PURE__ */ a4("div", { class: "hero-sub", children: [
            stats.total !== null ? t4("run.of", { done: fmt(stats.processed), total: fmt(stats.total) }) : t4("run.unknownTotal"),
            stats.etaMs !== null && !stats.limitedUntil && !finished && /* @__PURE__ */ a4($, { children: [
              " · ",
              t4("run.eta"),
              " ~",
              formatDuration(stats.etaMs)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ a4(Progress, { value: pct, tone: preview2 ? void 0 : "danger", paused: status === "paused" })
      ] }),
      /* @__PURE__ */ a4("div", { class: "stats", children: [
        preview2 ? /* @__PURE__ */ a4(Stat, { label: t4("run.matched"), value: fmt(stats.matched), tone: "success" }) : /* @__PURE__ */ a4(Stat, { label: t4("run.done"), value: fmt(stats.done), tone: "success" }),
        /* @__PURE__ */ a4(Stat, { label: t4("run.failed"), value: fmt(stats.failed), tone: stats.failed ? "danger" : void 0 }),
        /* @__PURE__ */ a4(Stat, { label: t4("run.skipped"), value: fmt(stats.skipped) }),
        /* @__PURE__ */ a4(Stat, { label: t4("run.speed"), value: t4("run.perMin", { n: fmt(stats.speedPerMin) }) }),
        /* @__PURE__ */ a4(Stat, { label: t4("run.delay"), value: `${fmt(stats.delay)} ms` }),
        /* @__PURE__ */ a4(Stat, { label: t4("run.rateLimits"), value: fmt(stats.rateLimits) })
      ] }),
      /* @__PURE__ */ a4("div", { class: "two-col", children: [
        /* @__PURE__ */ a4(JobList, { jobs }),
        /* @__PURE__ */ a4(RecentFeed, { preview: preview2, records: recent, waiting: !finished })
      ] })
    ] });
  }
  function ending(stats, jobs) {
    if (stats.haltReason || jobs.some((j3) => j3.status === "failed")) return "incomplete";
    if (!jobs.every(isOver)) return "stopped";
    return shortfall(stats, jobs) ? "incomplete" : "finished";
  }
  var STATUS_TONE = {
    running: "accent",
    paused: "warn",
    finished: "success",
    stopped: "warn",
    incomplete: "danger"
  };
  function StatusPill({ of }) {
    const { status, stats, jobs } = of ?? { status: run.status.value, stats: run.stats.value, jobs: run.jobs.value };
    const shown = status === "finished" ? ending(stats, jobs) : status;
    return /* @__PURE__ */ a4("span", { class: `pill ${STATUS_TONE[shown] ?? ""}`, children: [
      /* @__PURE__ */ a4("span", { class: `dot${status === "running" ? " pulse" : ""}` }),
      t4(`status.${shown}`)
    ] });
  }
  var JOB_ICON = {
    pending: "clock",
    running: "zap",
    done: "checkCircle",
    skipped: "skip",
    failed: "xCircle",
    stopped: "stop"
  };
  function JobList({ jobs }) {
    const done = jobs.filter(isOver).length;
    return /* @__PURE__ */ a4("div", { class: "card flat", children: [
      /* @__PURE__ */ a4("div", { class: "panel-title", children: [
        /* @__PURE__ */ a4(Icon, { name: "list", size: "sm" }),
        t4("run.jobs"),
        /* @__PURE__ */ a4("span", { class: "pill", children: [
          done,
          "/",
          jobs.length
        ] })
      ] }),
      /* @__PURE__ */ a4("div", { class: "panel-body scroll", children: jobs.map((j3) => {
        const total = j3.total;
        const processed = jobProcessed(j3);
        return /* @__PURE__ */ a4("div", { class: `job${j3.status === "running" ? " running" : ""}`, children: [
          /* @__PURE__ */ a4("div", { class: "row", children: [
            /* @__PURE__ */ a4(Icon, { name: JOB_ICON[j3.status], size: "sm", class: j3.status === "failed" ? "muted" : void 0 }),
            /* @__PURE__ */ a4("b", { class: "priv", title: j3.target.label, children: j3.target.label }),
            /* @__PURE__ */ a4("span", { class: "nums", children: t4(`job.${j3.status}`) })
          ] }),
          (j3.status === "running" || processed > 0) && /* @__PURE__ */ a4($, { children: [
            /* @__PURE__ */ a4(Progress, { small: true, value: total ? processed / total * 100 : j3.status === "running" ? null : isOver(j3) ? 100 : 0 }),
            /* @__PURE__ */ a4("div", { class: "nums", children: [
              total !== null ? `${fmt(processed)} / ${fmt(total)}` : t4("run.scanned", { n: fmt(j3.scanned) }),
              j3.done > 0 && ` · ${t4("run.done").toLowerCase()} ${fmt(j3.done)}`,
              j3.failed > 0 && ` · ${t4("run.failed").toLowerCase()} ${fmt(j3.failed)}`,
              j3.reappeared > 0 && ` · ${t4("run.reappeared", { n: fmt(j3.reappeared) })}`,
              (j3.pass ?? 1) > 1 && ` · ${t4("run.pass", { n: j3.pass })}`
            ] })
          ] }),
          j3.error && j3.status === "failed" && /* @__PURE__ */ a4("div", { class: "hint", children: jobError(j3.error) })
        ] }, j3.id);
      }) })
    ] });
  }
  function RecentFeed({ preview: preview2, records, waiting }) {
    const items = [...records].reverse().slice(0, 30);
    return /* @__PURE__ */ a4("div", { class: "card flat", children: [
      /* @__PURE__ */ a4("div", { class: "panel-title", children: [
        /* @__PURE__ */ a4(Icon, { name: preview2 ? "eye" : "trash", size: "sm" }),
        preview2 ? t4("run.recentPreview") : t4("run.recent")
      ] }),
      /* @__PURE__ */ a4("div", { class: "panel-body scroll", children: items.length === 0 ? /* @__PURE__ */ a4("div", { class: "empty", children: [
        waiting && run.status.value === "running" && /* @__PURE__ */ a4("div", { class: "spinner" }),
        waiting ? t4("run.waiting") : "—"
      ] }) : items.map((r4) => /* @__PURE__ */ a4("div", { class: "feed-item", children: [
        /* @__PURE__ */ a4(Icon, { name: CATEGORY_ICON[r4.category], size: "sm", class: "muted" }),
        /* @__PURE__ */ a4("div", { class: "body", children: [
          /* @__PURE__ */ a4("div", { class: "where", children: [
            /* @__PURE__ */ a4("span", { class: "priv ellipsis", children: r4.owner ? `@${r4.owner}` : r4.where }),
            r4.timestamp && /* @__PURE__ */ a4("span", { class: "nowrap", children: [
              "· ",
              formatDate(r4.timestamp)
            ] })
          ] }),
          /* @__PURE__ */ a4("div", { class: `text priv${r4.status === "done" ? " strike" : ""}`, children: recordText(r4) })
        ] })
      ] }, `${r4.category}:${r4.key}`)) })
    ] });
  }
  var recordText = (r4) => truncate(r4.text || (r4.kind ? t4(`kind.${r4.kind}`) : "") || "—", 300);
  var RESULT_LIMIT = 1500;
  function RecordRow(props) {
    const { r: r4, checkbox } = props;
    const body = /* @__PURE__ */ a4($, { children: [
      checkbox && /* @__PURE__ */ a4("input", { type: "checkbox", class: "check", checked: checkbox.on, onChange: checkbox.onToggle }),
      /* @__PURE__ */ a4(Avatar, { url: safeImage(r4.thumb), name: r4.owner || "?", square: r4.category !== "following" && r4.category !== "followers", icon: r4.thumb ? void 0 : CATEGORY_ICON[r4.category] }),
      /* @__PURE__ */ a4("div", { class: "body", children: [
        /* @__PURE__ */ a4("div", { class: "top", children: [
          /* @__PURE__ */ a4("b", { class: "priv", children: r4.owner ? `@${r4.owner}` : r4.where }),
          /* @__PURE__ */ a4("span", { class: "pill tiny", children: categoryLabel(r4.category) }),
          r4.timestamp && /* @__PURE__ */ a4("span", { class: "nowrap", children: formatDate(r4.timestamp) })
        ] }),
        /* @__PURE__ */ a4("div", { class: "text priv", children: r4.text || /* @__PURE__ */ a4("i", { class: "muted", children: r4.kind ? t4(`kind.${r4.kind}`) : "—" }) }),
        safeLink(r4.url) && /* @__PURE__ */ a4("a", { class: "att", href: safeLink(r4.url), target: "_blank", rel: "noopener noreferrer", onClick: (e4) => e4.stopPropagation(), children: [
          /* @__PURE__ */ a4(Icon, { name: "external", size: "sm" }),
          " ",
          t4("results.open")
        ] })
      ] })
    ] });
    return checkbox ? /* @__PURE__ */ a4("label", { class: `msg-row${checkbox.on ? "" : " off"}`, children: body }) : /* @__PURE__ */ a4("div", { class: "msg-row", children: body });
  }
  function ResultsView() {
    preview.results.version.value;
    const results = preview.results.items;
    const ticks = preview.ticks.value;
    const status = run.status.value;
    const busy2 = status === "running" || status === "paused" || status === "stopping";
    const running = busy2 && run.kind.value === "preview";
    const outcome = preview.outcome.value;
    const selectedCount = results.filter((r4) => isTicked(r4, ticks)).length;
    const shown = results.slice(0, RESULT_LIMIT);
    const allOn = ticks.all && ticks.except.size === 0;
    const unread = !!outcome && (outcome.failed.length > 0 || outcome.halted !== null || outcome.stopped);
    const partial = !!outcome?.stopped && !outcome.halted && preview.dms.value?.complete !== false;
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4("div", { class: "row", children: [
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "chevronLeft", onClick: () => ui.wipeView.value = "form", disabled: running, children: t4("action.back") }),
        /* @__PURE__ */ a4("h3", { style: { margin: 0, fontSize: "16px" }, children: t4("results.title") }),
        run.kind.value === "preview" && /* @__PURE__ */ a4(StatusPill, {}),
        /* @__PURE__ */ a4("div", { class: "spacer" }),
        /* @__PURE__ */ a4(ExportMenu, { records: () => results.filter((r4) => isTicked(r4)), name: "uninstagram-apercu", disabled: !results.length })
      ] }),
      running ? /* @__PURE__ */ a4("div", { class: "stack tight", children: [
        /* @__PURE__ */ a4(Progress, { value: percentDone() }),
        /* @__PURE__ */ a4("span", { class: "hint", children: t4("results.running") })
      ] }) : /* @__PURE__ */ a4("span", { class: "hint", children: t4("results.hint") }),
      running && run.stats.value.limitedUntil && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "clock", title: t4("run.limited", { time: new Date(run.stats.value.limitedUntil).toLocaleTimeString() }), children: t4("run.limitedHint") }),
      outcome && /* @__PURE__ */ a4(Problems, { halted: outcome.halted, failed: outcome.failed }),
      partial && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "stop", title: t4("results.stopped"), children: t4("results.stoppedHint") }),
      /* @__PURE__ */ a4(DmReport, { running }),
      /* @__PURE__ */ a4("div", { class: "card flat", children: [
        /* @__PURE__ */ a4("div", { class: "list-toolbar", children: [
          /* @__PURE__ */ a4(
            "input",
            {
              type: "checkbox",
              class: "check",
              checked: allOn && results.length > 0,
              ref: (el) => {
                if (el) el.indeterminate = selectedCount > 0 && selectedCount < results.length;
              },
              onChange: () => tickAll(!allOn),
              "aria-label": t4("target.all")
            }
          ),
          /* @__PURE__ */ a4("span", { class: "small muted", children: t4("results.selected", { n: fmt(selectedCount), total: fmt(results.length) }) })
        ] }),
        /* @__PURE__ */ a4("div", { class: "scroll", style: { maxHeight: "420px" }, children: [
          results.length === 0 ? running ? /* @__PURE__ */ a4("div", { class: "empty", children: [
            /* @__PURE__ */ a4("div", { class: "spinner" }),
            t4("run.waiting")
          ] }) : /* @__PURE__ */ a4(Empty, { icon: "search", children: t4(unread ? "results.nothingRead" : "results.empty") }) : shown.map((r4) => /* @__PURE__ */ a4(RecordRow, { r: r4, checkbox: { on: isTicked(r4, ticks), onToggle: () => toggleTick(r4) } }, `${r4.category}:${r4.key}`)),
          results.length > RESULT_LIMIT && /* @__PURE__ */ a4("div", { class: "list-foot", children: t4("results.more", { n: fmt(results.length - RESULT_LIMIT) }) })
        ] })
      ] })
    ] });
  }
  function DmReport({ running }) {
    const dms = preview.dms.value;
    if (!dms) return null;
    const outcome = preview.outcome.value;
    const failed = outcome?.failed.some((j3) => j3.target.category === "dms");
    if (dms.source === "page" && running) return /* @__PURE__ */ a4(Banner, { tone: "info", icon: "send", title: t4("run.onScreen"), children: t4("run.onScreenHint") });
    const left = [
      dms.hidden > 0 && t4("results.dmHidden", { n: fmt(dms.hidden) }),
      dms.unclear > 0 && t4("results.dmUnclear", { n: fmt(dms.unclear) })
    ].filter(Boolean).join(" ");
    const read2 = t4("results.dmRead", { mine: fmt(dms.mine), read: fmt(dms.read) });
    if (running) return /* @__PURE__ */ a4("span", { class: "hint", children: read2 });
    if (!dms.complete && failed) return dms.read ? /* @__PURE__ */ a4("span", { class: "hint", children: read2 }) : null;
    if (!dms.complete && (outcome?.stopped || outcome?.halted)) return /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "send", title: t4("results.dmStopped"), children: [
      read2,
      " ",
      left
    ] });
    return dms.complete ? /* @__PURE__ */ a4(Banner, { tone: "info", icon: "checkCircle", title: t4("results.dmExact"), children: [
      read2,
      " ",
      left
    ] }) : /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "send", title: t4("results.dmPartial"), children: [
      read2,
      " ",
      left
    ] });
  }
  function ExportMenu(props) {
    const [open, setOpen] = s2(false);
    const ref = _2(null);
    y2(() => {
      if (!open) return;
      const close = (e4) => {
        if (!e4.composedPath().includes(ref.current)) setOpen(false);
      };
      const root = ref.current.getRootNode();
      root.addEventListener("pointerdown", close);
      return () => root.removeEventListener("pointerdown", close);
    }, [open]);
    return /* @__PURE__ */ a4("div", { ref, style: { position: "relative" }, children: [
      /* @__PURE__ */ a4(Button, { small: true, icon: "download", disabled: props.disabled, onClick: () => setOpen(!open), children: t4("action.export") }),
      open && /* @__PURE__ */ a4("div", { class: "card", style: { position: "absolute", right: 0, top: "36px", zIndex: 5, padding: "6px", display: "flex", flexDirection: "column", gap: "2px", minWidth: "140px", boxShadow: "var(--shadow-sm)" }, children: ["html", "json", "csv"].map((fmtName) => /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", onClick: () => {
        exportRecords(props.records(), fmtName, props.name);
        setOpen(false);
      }, children: fmtName.toUpperCase() })) })
    ] });
  }

  // src/ui/pages/ArchivePage.tsx
  var PAGE = 300;
  function ArchivePage() {
    const version = archive.version.value;
    const [query, setQuery] = s2("");
    const [only, setOnly] = s2(null);
    const [limit, setLimit] = s2(PAGE);
    const all = archive.items;
    const counts = A2(() => {
      const c4 = /* @__PURE__ */ new Map();
      for (const r4 of all) c4.set(r4.category, (c4.get(r4.category) ?? 0) + 1);
      return c4;
    }, [version]);
    const filtered = A2(() => {
      const q = normalizeText(query.trim());
      const list = all.filter((r4) => (!only || r4.category === only) && (!q || normalizeText(`${r4.text} ${r4.owner} ${r4.where}`).includes(q)));
      return [...list].reverse();
    }, [version, query, only]);
    return /* @__PURE__ */ a4($, { children: [
      !settings.value.archive && /* @__PURE__ */ a4(Banner, { tone: "warn", title: t4("archive.disabled") }),
      /* @__PURE__ */ a4("p", { class: "hint", style: { margin: 0 }, children: t4("archive.desc") }),
      /* @__PURE__ */ a4("div", { class: "row wrap", children: [
        /* @__PURE__ */ a4("input", { class: "input grow", style: { minWidth: "180px" }, value: query, placeholder: t4("archive.search"), onInput: (e4) => setQuery(e4.currentTarget.value) }),
        /* @__PURE__ */ a4("span", { class: "pill", children: t4("archive.count", { n: fmt(filtered.length) }) }),
        /* @__PURE__ */ a4(ExportMenu, { records: () => [...filtered].reverse(), name: "uninstagram-archive", disabled: !filtered.length }),
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "trash", disabled: !all.length, onClick: () => archive.clear(), children: t4("action.clear") })
      ] }),
      counts.size > 1 && /* @__PURE__ */ a4("div", { class: "chips", children: [...counts].map(([c4, n3]) => /* @__PURE__ */ a4(Chip, { on: only === c4, icon: CATEGORY_ICON[c4], onClick: () => setOnly(only === c4 ? null : c4), children: [
        categoryLabel(c4),
        " · ",
        fmt(n3)
      ] })) }),
      /* @__PURE__ */ a4("div", { class: "card flat", children: filtered.length === 0 ? /* @__PURE__ */ a4(Empty, { icon: "archive", children: t4("archive.empty") }) : /* @__PURE__ */ a4("div", { class: "scroll", style: { maxHeight: "480px" }, children: [
        filtered.slice(0, limit).map((r4) => /* @__PURE__ */ a4(RecordRow, { r: r4 }, `${r4.category}:${r4.key}`)),
        filtered.length > limit && /* @__PURE__ */ a4("div", { class: "list-foot", children: /* @__PURE__ */ a4(Button, { small: true, onClick: () => setLimit(limit + PAGE), children: t4("archive.showMore") }) })
      ] }) })
    ] });
  }

  // src/ui/pages/LogsPage.tsx
  var LEVELS = ["debug", "info", "success", "warn", "error"];
  var SHOWN = 1200;
  var lineText = (e4) => `${new Date(e4.time).toLocaleTimeString()} [${e4.level}] ${t4(e4.key, e4.params)}`;
  function LogsPage() {
    logs.version.value;
    const [hidden, setHidden] = s2(/* @__PURE__ */ new Set());
    const [auto, setAuto] = s2(true);
    const boxRef = _2(null);
    const entries = logs.items.filter((e4) => !hidden.has(e4.level));
    const shown = entries.slice(-SHOWN);
    y2(() => {
      if (auto && boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
    });
    const toggle = (l4) => {
      const next = new Set(hidden);
      if (!next.delete(l4)) next.add(l4);
      setHidden(next);
    };
    const all = () => logs.items.map(lineText).join("\n");
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4("div", { class: "row wrap", children: [
        /* @__PURE__ */ a4("div", { class: "chips", children: LEVELS.map((l4) => /* @__PURE__ */ a4(Chip, { on: !hidden.has(l4), onClick: () => toggle(l4), children: t4(`level.${l4}`) })) }),
        /* @__PURE__ */ a4("div", { class: "spacer" }),
        /* @__PURE__ */ a4("label", { class: "row small", style: { cursor: "pointer" }, children: [
          /* @__PURE__ */ a4("input", { type: "checkbox", class: "check", checked: auto, onChange: (e4) => setAuto(e4.currentTarget.checked) }),
          t4("logs.autoscroll")
        ] })
      ] }),
      /* @__PURE__ */ a4("div", { class: "row", children: [
        /* @__PURE__ */ a4(Button, { small: true, icon: "copy", onClick: () => copyText(all()), children: t4("action.copy") }),
        /* @__PURE__ */ a4(Button, { small: true, icon: "download", onClick: () => downloadFile(all(), `uninstagram-log-${timestampForFile()}.txt`, "text/plain"), children: t4("action.export") }),
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "trash", onClick: () => logs.clear(), children: t4("action.clear") })
      ] }),
      /* @__PURE__ */ a4("div", { class: "card flat", children: shown.length === 0 ? /* @__PURE__ */ a4(Empty, { icon: "log", children: t4("logs.empty") }) : /* @__PURE__ */ a4("div", { class: "scroll log", style: { maxHeight: "460px" }, ref: boxRef, children: shown.map((e4) => /* @__PURE__ */ a4("div", { class: `log-row ${e4.level}`, children: [
        /* @__PURE__ */ a4("span", { class: "lvl" }),
        /* @__PURE__ */ a4("time", { children: new Date(e4.time).toLocaleTimeString() }),
        /* @__PURE__ */ a4("span", { class: e4.sensitive ? "priv" : void 0, children: t4(e4.key, e4.params) })
      ] }, e4.id)) }) })
    ] });
  }

  // src/ui/describe.ts
  var PRESET_KEYS = { 1: "preset.1d", 7: "preset.7d", 30: "preset.30d", 365: "preset.1y", 730: "preset.2y" };
  var intervalLabel = (hours) => hours >= 48 && hours % 24 === 0 ? t4("auto.days", { n: hours / 24 }) : t4("auto.hours", { n: hours });
  function describeTargets(targets) {
    if (targets.length <= 3) return targets.map((x5) => x5.label).join(", ");
    return t4("auto.nTargets", { n: targets.length });
  }
  function describeFilter(f5) {
    const tags = [];
    if (f5.olderThanDays) {
      const key = PRESET_KEYS[f5.olderThanDays];
      tags.push(`${t4("filters.olderThan")} ${key ? t4(key) : t4("filters.nDays", { n: f5.olderThanDays })}`);
    } else if (f5.beforeDate) {
      tags.push(`${t4("filters.before")} ${formatDay(f5.beforeDate)}`);
    }
    if (f5.afterDate) tags.push(`${t4("filters.after")} ${formatDay(f5.afterDate)}`);
    if (f5.content.trim()) tags.push(`« ${f5.content.trim()} »`);
    if (f5.pattern.trim()) tags.push(`/${f5.pattern.trim()}/`);
    if (f5.kinds.length) tags.push(`${t4("filters.kinds")} : ${f5.kinds.map(kindLabel).join(", ")}`);
    const keep = parseAccounts(f5.keepText);
    if (keep.length) tags.push(t4("filters.keepN", { n: keep.length }));
    const only = parseAccounts(f5.onlyText);
    if (only.length) tags.push(t4("filters.onlyN", { n: only.length }));
    if (f5.notFollowingBack) tags.push(t4("filters.notFollowingBack"));
    if (f5.skipVerified) tags.push(t4("filters.skipVerified"));
    if (f5.oldestFirst) tags.push(t4("filters.oldestFirst"));
    return tags;
  }
  var UNITS2 = [
    ["day", 864e5],
    ["hour", 36e5],
    ["minute", 6e4]
  ];
  function relativeTime(ts, now = Date.now()) {
    const diff = ts - now;
    const rtf = new Intl.RelativeTimeFormat(currentLang.value, { numeric: "auto" });
    for (const [unit, ms] of UNITS2) {
      if (Math.abs(diff) >= ms || unit === "minute") return rtf.format(Math.round(diff / ms), unit);
    }
    return rtf.format(0, "minute");
  }

  // src/ui/pages/AutoPage.tsx
  function useNow(ms) {
    const [now, setNow] = s2(Date.now());
    y2(() => {
      const timer = setInterval(() => setNow(Date.now()), ms);
      return () => clearInterval(timer);
    }, [ms]);
    return now;
  }
  function AutoPage() {
    const s5 = settings.value;
    const rules2 = rules.value;
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4(AccountBanner, {}),
      /* @__PURE__ */ a4("div", { class: "card stack tight", children: [
        /* @__PURE__ */ a4("p", { style: { margin: 0 }, children: t4("auto.intro") }),
        /* @__PURE__ */ a4(Switch, { checked: s5.auto, onChange: (v4) => updateSettings({ auto: v4 }), label: t4("auto.master"), desc: t4("auto.masterDesc") })
      ] }),
      /* @__PURE__ */ a4(Section, { title: t4("auto.rules"), aside: rules2.length > 0 && /* @__PURE__ */ a4("span", { class: "pill", children: rules2.length }), children: rules2.length ? /* @__PURE__ */ a4("div", { class: "stack tight", children: rules2.map((r4) => /* @__PURE__ */ a4(RuleCard, { rule: r4 }, r4.id)) }) : /* @__PURE__ */ a4("div", { class: "card", children: /* @__PURE__ */ a4(Empty, { icon: "clock", children: t4("auto.empty") }) }) }),
      /* @__PURE__ */ a4(Section, { title: t4("auto.new"), children: /* @__PURE__ */ a4(NewRule, {}) })
    ] });
  }
  function RuleCard({ rule }) {
    const now = useNow(3e4);
    const master = settings.value.auto;
    const status = run.status.value;
    const active = status === "running" || status === "paused" || status === "stopping";
    const here = active && run.rule.value?.id === rule.id;
    const running = here || runsElsewhere(rule, now);
    const last = rule.lastResult;
    const next = nextRunAt(rule);
    const tags = describeFilter({ ...defaultUiFilter(), ...rule.filter });
    return /* @__PURE__ */ a4("div", { class: `card rule${rule.enabled ? "" : " off"}`, children: [
      /* @__PURE__ */ a4("div", { class: "row", children: [
        /* @__PURE__ */ a4("label", { class: `switch${rule.enabled ? " on" : ""}`, title: rule.enabled ? t4("auto.master") : t4("auto.paused"), children: [
          /* @__PURE__ */ a4("input", { type: "checkbox", checked: rule.enabled, onChange: () => toggleRule(rule.id), "aria-label": rule.name }),
          /* @__PURE__ */ a4("span", { class: "track" })
        ] }),
        /* @__PURE__ */ a4("div", { class: "grow", children: [
          /* @__PURE__ */ a4("b", { children: rule.name }),
          /* @__PURE__ */ a4("div", { class: "hint", children: [
            describeTargets(ruleTargets(rule)),
            " · ",
            t4("auto.frequency"),
            " : ",
            intervalLabel(rule.intervalHours)
          ] })
        ] }),
        running ? /* @__PURE__ */ a4("span", { class: "pill accent", children: [
          /* @__PURE__ */ a4("span", { class: "dot pulse" }),
          t4("status.running")
        ] }) : /* @__PURE__ */ a4(Button, { small: true, icon: "play", disabled: active, onClick: () => void runRule(rule.id, true), children: t4("auto.runNow") }),
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "trash", title: t4("auto.delete"), "aria-label": t4("auto.delete"), disabled: here, onClick: () => deleteRule(rule.id) })
      ] }),
      /* @__PURE__ */ a4("div", { class: "chips", children: (tags.length ? tags : [t4("auto.noFilter")]).map((tag) => /* @__PURE__ */ a4("span", { class: "pill priv", children: tag })) }),
      rule.account !== ig.me.value?.pk && /* @__PURE__ */ a4("span", { class: "hint", children: t4(rule.account ? "auto.otherAccount" : "auto.needsAccount") }),
      /* @__PURE__ */ a4("div", { class: "rule-meta", children: [
        /* @__PURE__ */ a4("span", { children: [
          /* @__PURE__ */ a4(Icon, { name: "history", size: "sm" }),
          t4("auto.last"),
          " : ",
          running ? t4("status.running").toLowerCase() : last ? /* @__PURE__ */ a4($, { children: [
            relativeTime(last.at, now),
            " — ",
            last.error ?? (last.stopped ? t4("auto.resultStopped", { n: fmt(last.done) }) : last.failed ? t4("auto.resultFailed", { n: fmt(last.done), f: fmt(last.failed) }) : t4("auto.result", { n: fmt(last.done) }))
          ] }) : t4("auto.never")
        ] }),
        /* @__PURE__ */ a4("span", { children: [
          /* @__PURE__ */ a4(Icon, { name: "clock", size: "sm" }),
          rule.enabled && master && rule.account === ig.me.value?.pk ? /* @__PURE__ */ a4($, { children: [
            t4("auto.next"),
            " : ",
            next <= now ? t4("auto.soon") : relativeTime(next, now)
          ] }) : t4("auto.paused")
        ] })
      ] })
    ] });
  }
  function NewRule() {
    const filter2 = filter.value;
    target.categories.value;
    target.postAction.value;
    const draft = currentRuleDraft();
    const draftKey = "error" in draft ? draft.error : JSON.stringify([draft.categories, filter2, target.postAction.value]);
    const [name, setName] = s2("");
    const [hours, setHours] = s2(24);
    const [ack, setAck] = s2(false);
    y2(() => setAck(false), [draftKey, hours]);
    const tags = A2(() => describeFilter(filter2), [filter2]);
    const goToCleanup = () => {
      ui.tab.value = "wipe";
      ui.wipeView.value = "form";
    };
    if ("error" in draft) {
      return /* @__PURE__ */ a4(Banner, { tone: "warn", title: t4(draft.error), actions: /* @__PURE__ */ a4(Button, { small: true, onClick: goToCleanup, children: t4("auto.editInCleanup") }) });
    }
    return /* @__PURE__ */ a4("div", { class: "card stack", children: [
      /* @__PURE__ */ a4("div", { class: "row", children: [
        /* @__PURE__ */ a4("span", { class: "label grow", children: t4("auto.fromCleanup") }),
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "sliders", onClick: goToCleanup, children: t4("auto.editInCleanup") })
      ] }),
      /* @__PURE__ */ a4("dl", { class: "kv", children: [
        /* @__PURE__ */ a4("dt", { children: t4("auto.target") }),
        /* @__PURE__ */ a4("dd", { children: describeTargets(draft.targets) }),
        /* @__PURE__ */ a4("dt", { children: t4("auto.filters") }),
        /* @__PURE__ */ a4("dd", { class: "priv", children: tags.length ? tags.join(" · ") : t4("auto.noFilter") })
      ] }),
      target.categories.value.includes("dms") && /* @__PURE__ */ a4(Banner, { tone: "info", icon: "send", children: t4("auto.noDms") }),
      !filter2.olderThanDays && /* @__PURE__ */ a4(Banner, { tone: "info", icon: "clock", children: t4("auto.tipOlderThan") }),
      /* @__PURE__ */ a4("div", { class: "grid-2", children: [
        /* @__PURE__ */ a4(Field, { label: t4("auto.name"), children: /* @__PURE__ */ a4("input", { class: "input", value: name, maxLength: 40, placeholder: t4("auto.namePh"), onInput: (e4) => setName(e4.currentTarget.value) }) }),
        /* @__PURE__ */ a4(Field, { label: t4("auto.frequency"), children: /* @__PURE__ */ a4(
          Segmented,
          {
            value: String(hours),
            onChange: (v4) => setHours(Number(v4)),
            options: INTERVALS.map((h5) => ({ value: String(h5), label: intervalLabel(h5) }))
          }
        ) })
      ] }),
      /* @__PURE__ */ a4("label", { class: "row small", style: { cursor: "pointer", alignItems: "flex-start" }, children: [
        /* @__PURE__ */ a4("input", { type: "checkbox", class: "check", checked: ack, onChange: (e4) => setAck(e4.currentTarget.checked) }),
        /* @__PURE__ */ a4("span", { children: t4("auto.ack", { every: intervalLabel(hours) }) })
      ] }),
      /* @__PURE__ */ a4("div", { class: "row end", children: /* @__PURE__ */ a4(
        Button,
        {
          variant: "danger",
          icon: "clock",
          disabled: !ack,
          onClick: () => {
            if (createRule(name, hours)) setName("");
          },
          children: t4("auto.create")
        }
      ) })
    ] });
  }

  // src/ui/pages/PackagePage.tsx
  function PackagePage() {
    const data = pkg.data.value;
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4(AccountBanner, {}),
      data ? /* @__PURE__ */ a4(PackageSections, {}) : /* @__PURE__ */ a4(PackageIntro, {})
    ] });
  }
  function PackageIntro() {
    const zipRef = _2(null);
    const dirRef = _2(null);
    const loading = pkg.loading.value;
    const error = pkg.error.value;
    const onFiles = (list) => void loadPackage(list ? [...list] : []);
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4("div", { class: "card stack", children: [
        /* @__PURE__ */ a4("p", { style: { margin: 0 }, children: t4("pkg.intro") }),
        /* @__PURE__ */ a4("div", { children: [
          /* @__PURE__ */ a4("div", { class: "label", style: { marginBottom: "6px" }, children: t4("pkg.howTo") }),
          /* @__PURE__ */ a4("ol", { class: "steps", children: [
            /* @__PURE__ */ a4("li", { children: t4("pkg.step1") }),
            /* @__PURE__ */ a4("li", { children: t4("pkg.step2") }),
            /* @__PURE__ */ a4("li", { children: t4("pkg.step3") }),
            /* @__PURE__ */ a4("li", { children: t4("pkg.step4") })
          ] })
        ] }),
        /* @__PURE__ */ a4("div", { class: "row", children: /* @__PURE__ */ a4("a", { class: "btn sm", href: "https://accountscenter.instagram.com/info_and_permissions/dyi/", target: "_blank", rel: "noopener noreferrer", children: [
          /* @__PURE__ */ a4(Icon, { name: "external", size: "sm" }),
          t4("pkg.openAccountsCenter")
        ] }) })
      ] }),
      /* @__PURE__ */ a4("div", { class: "picker", children: [
        /* @__PURE__ */ a4("div", { class: "big", children: /* @__PURE__ */ a4(Icon, { name: "package", size: "lg" }) }),
        loading ? /* @__PURE__ */ a4("div", { class: "row", children: [
          /* @__PURE__ */ a4("div", { class: "spinner" }),
          t4("pkg.parsing")
        ] }) : /* @__PURE__ */ a4($, { children: [
          /* @__PURE__ */ a4(Button, { variant: "primary", icon: "upload", onClick: () => zipRef.current?.click(), children: t4("pkg.chooseZip") }),
          /* @__PURE__ */ a4("button", { type: "button", class: "link small", onClick: () => dirRef.current?.click(), children: t4("pkg.chooseFolder") })
        ] }),
        /* @__PURE__ */ a4("span", { class: "hint", children: [
          /* @__PURE__ */ a4(Icon, { name: "shield", size: "sm", class: "muted" }),
          " ",
          t4("pkg.local")
        ] }),
        /* @__PURE__ */ a4("input", { ref: zipRef, type: "file", accept: ".zip,application/zip,.json", multiple: true, hidden: true, onChange: (e4) => onFiles(e4.currentTarget.files) }),
        /* @__PURE__ */ a4("input", { ref: dirRef, type: "file", hidden: true, ...{ webkitdirectory: "" }, multiple: true, onChange: (e4) => onFiles(e4.currentTarget.files) })
      ] }),
      error && /* @__PURE__ */ a4(Banner, { tone: "danger", title: t4("pkg.error", { error }) })
    ] });
  }
  var SECTIONS = [
    { id: "likes", action: "pkg.unlike" },
    { id: "saved", action: "pkg.unsave" },
    { id: "following", action: "pkg.unfollow" }
  ];
  function PackageSections() {
    const data = pkg.data.value;
    const sections = pkg.sections.value;
    const filterValue = filter.value;
    const totals = A2(() => exportTotals(data), [data]);
    const matches = A2(() => packageMatches(), [data, filterValue]);
    const built = buildFilter(filterValue);
    const toggle = (id2) => {
      const next = new Set(sections);
      if (!next.delete(id2)) next.add(id2);
      pkg.sections.value = next;
    };
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4("div", { class: "row wrap", children: [
        /* @__PURE__ */ a4("span", { class: "pill accent", children: [
          /* @__PURE__ */ a4(Icon, { name: "package", size: "sm" }),
          t4("pkg.loaded", { files: fmt(data.files) })
        ] }),
        data.username && /* @__PURE__ */ a4("span", { class: "pill priv", children: [
          "@",
          data.username
        ] }),
        /* @__PURE__ */ a4("div", { class: "spacer" }),
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "refresh", onClick: () => pkg.data.value = null, children: t4("pkg.change") })
      ] }),
      /* @__PURE__ */ a4("div", { class: "stats", children: [
        /* @__PURE__ */ a4(Stat, { label: t4("cat.likes"), value: fmt(totals.likes) }),
        /* @__PURE__ */ a4(Stat, { label: t4("cat.saved"), value: fmt(totals.saved) }),
        /* @__PURE__ */ a4(Stat, { label: t4("cat.following"), value: fmt(totals.following) }),
        /* @__PURE__ */ a4(Stat, { label: t4("pkg.followers"), value: fmt(totals.followers) }),
        /* @__PURE__ */ a4(Stat, { label: t4("cat.comments"), value: fmt(totals.comments) }),
        /* @__PURE__ */ a4(Stat, { label: t4("pkg.messages"), value: fmt(totals.messages) })
      ] }),
      "error" in built ? /* @__PURE__ */ a4(Banner, { tone: "danger", icon: "filter", title: t4(built.error) }) : /* @__PURE__ */ a4(Banner, { tone: "info", icon: "filter", children: t4("pkg.filtersNote") }),
      filterValue.notFollowingBack && data.following.length > 0 && !data.followers.length && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "users", children: t4("pkg.noFollowers") }),
      /* @__PURE__ */ a4("div", { class: "card flat", children: SECTIONS.map((s5) => {
        const total = totals[s5.id];
        const n3 = matches?.[s5.id].length ?? 0;
        return /* @__PURE__ */ a4("label", { class: `msg-row${sections.has(s5.id) ? "" : " off"}`, children: [
          /* @__PURE__ */ a4("input", { type: "checkbox", class: "check", checked: sections.has(s5.id), disabled: !total, onChange: () => toggle(s5.id) }),
          /* @__PURE__ */ a4(Icon, { name: CATEGORY_ICON[s5.id], class: "muted" }),
          /* @__PURE__ */ a4("div", { class: "body", children: [
            /* @__PURE__ */ a4("div", { class: "top", children: /* @__PURE__ */ a4("b", { children: t4(s5.action) }) }),
            /* @__PURE__ */ a4("div", { class: "hint", children: t4(`pkg.${s5.id}Desc`) })
          ] }),
          /* @__PURE__ */ a4("div", { class: "nums", style: { textAlign: "right" }, children: [
            /* @__PURE__ */ a4("b", { children: fmt(n3) }),
            /* @__PURE__ */ a4("div", { class: "muted small", children: [
              "/ ",
              fmt(total)
            ] })
          ] })
        ] }, s5.id);
      }) }),
      /* @__PURE__ */ a4("div", { class: "card stack tight", children: /* @__PURE__ */ a4("div", { class: "row", children: [
        /* @__PURE__ */ a4(Icon, { name: "chart", class: "muted" }),
        /* @__PURE__ */ a4("span", { class: "grow", children: t4("pkg.statsOnly") }),
        /* @__PURE__ */ a4(Button, { small: true, icon: "sparkles", onClick: () => ui.tab.value = "stats", children: t4("nav.stats") })
      ] }) })
    ] });
  }

  // src/core/stats.ts
  var STOPWORDS = new Set(
    // fr
    "les des une est pas que qui dans pour sur avec mais plus tout tous toute toutes son ses aux ont été être fait faire comme bien très aussi peu non oui elle ils elles nous vous leur leurs lui moi toi mon ton ta mes tes nos vos ces cet cette ceux par ici là quoi quand alors donc car comment où après avant encore jamais rien même autre autres sans sous chez entre vers ouais bah euh juste trop ça cest c’est j’ai jai suis es sont était avais avait vais vas va peut faut dit fais etc lol mdr ptdr the and for you that this with have are was not but all can just like get got your what out its it’s dont don’t yeah yes they them then than there their from will would should could about what’s when where who how why which one too also some any been were did does doing has had him her his she our ours i’m im i’ll ill you’re youre lmao haha sent attachment liked message reacted replied story reel shared vous avez envoyé une pièce jointe".split(/\s+/)
  );
  var URL_RE = /https?:\/\/\S+/gi;
  var MENTION_RE = /@[\w.]+/g;
  var WORD_RE = /[\p{L}][\p{L}\p{N}'’-]*/gu;
  var EMOJI_RE = new RegExp("\\p{Extended_Pictographic}(?:️|‍\\p{Extended_Pictographic}|[\\u{1F3FB}-\\u{1F3FF}])*", "gu");
  var SYSTEM_RE = /^(liked a message|a aimé un message|you sent an attachment\.?|vous avez envoyé une pièce jointe\.?|reacted .* to your message|.* sent an attachment\.?)$/i;
  var pad = (n3) => String(n3).padStart(2, "0");
  var dayKey = (d4) => `${d4.getFullYear()}-${pad(d4.getMonth() + 1)}-${pad(d4.getDate())}`;
  var monthKey = (d4) => `${d4.getFullYear()}-${pad(d4.getMonth() + 1)}`;
  function computeExportStats(data, topN = 10) {
    const byHour = new Array(24).fill(0);
    const byWeekday = new Array(7).fill(0);
    const months = /* @__PURE__ */ new Map();
    const days = /* @__PURE__ */ new Map();
    const words = /* @__PURE__ */ new Map();
    const emojis = /* @__PURE__ */ new Map();
    let first2 = null;
    let last = null;
    let textChars = 0;
    let textCount = 0;
    let night = 0;
    let total = 0;
    let shared = 0;
    const count = (ts, field) => {
      if (ts === null) return;
      const d4 = new Date(ts);
      if (Number.isNaN(d4.getTime())) return;
      total++;
      if (!first2 || d4 < first2) first2 = d4;
      if (!last || d4 > last) last = d4;
      const h5 = d4.getHours();
      byHour[h5]++;
      if (h5 < 5) night++;
      byWeekday[(d4.getDay() + 6) % 7]++;
      const mk = monthKey(d4);
      const m5 = months.get(mk) ?? { messages: 0, comments: 0, likes: 0 };
      m5[field]++;
      months.set(mk, m5);
      const dk = dayKey(d4);
      days.set(dk, (days.get(dk) ?? 0) + 1);
    };
    const readText = (text2) => {
      if (!text2 || SYSTEM_RE.test(text2.trim())) return;
      textChars += text2.length;
      textCount++;
      for (const e4 of text2.match(EMOJI_RE) ?? []) emojis.set(e4, (emojis.get(e4) ?? 0) + 1);
      for (const raw of text2.replace(URL_RE, " ").replace(MENTION_RE, " ").match(WORD_RE) ?? []) {
        const w4 = raw.toLowerCase().replace(/['’-]+$/, "");
        if (w4.length < 3 || STOPWORDS.has(w4)) continue;
        words.set(w4, (words.get(w4) ?? 0) + 1);
      }
    };
    let messages = 0;
    for (const thread of data.threads) {
      for (const m5 of thread.mine) {
        messages++;
        count(m5.timestamp, "messages");
        if (m5.kind === "reel" || m5.kind === "link") shared++;
        readText(m5.text);
      }
    }
    for (const c4 of data.comments) {
      count(c4.timestamp, "comments");
      readText(c4.text);
    }
    for (const l4 of data.likes) count(l4.timestamp, "likes");
    const byMonth = [];
    if (first2 && last) {
      const cursor = new Date(first2.getFullYear(), first2.getMonth(), 1);
      const end = new Date(last.getFullYear(), last.getMonth(), 1);
      while (cursor <= end) {
        const key = monthKey(cursor);
        byMonth.push({ month: key, ...months.get(key) ?? { messages: 0, comments: 0, likes: 0 } });
        cursor.setMonth(cursor.getMonth() + 1);
      }
    }
    let busiestDay = null;
    for (const [day, n3] of days) if (!busiestDay || n3 > busiestDay.count) busiestDay = { day, count: n3 };
    const tally = (names) => {
      const map = /* @__PURE__ */ new Map();
      for (const n3 of names) if (n3) map.set(n3, (map.get(n3) ?? 0) + 1);
      return [...map].sort((a5, b3) => b3[1] - a5[1]).slice(0, topN).map(([name, n3]) => ({ name, count: n3 }));
    };
    const followerSet = new Set(data.followers.map((f5) => f5.username));
    return {
      messages,
      comments: data.comments.length,
      likes: data.likes.length,
      saved: data.saved.length,
      following: data.following.length,
      followers: data.followers.length,
      notFollowingBack: data.followers.length ? data.following.filter((f5) => !followerSet.has(f5.owner)).length : 0,
      conversations: data.threads.filter((t5) => t5.mine.length).length,
      first: first2,
      last,
      activeDays: days.size,
      busiestDay,
      byMonth,
      byHour,
      byWeekday,
      topConversations: data.threads.filter((t5) => t5.mine.length).slice(0, topN).map((t5) => ({ id: t5.id, name: t5.title, group: t5.group, count: t5.mine.length })),
      topLiked: tally(data.likes.map((l4) => l4.owner)),
      topCommented: tally(data.comments.map((c4) => c4.owner)),
      topWords: [...words].sort((a5, b3) => b3[1] - a5[1]).slice(0, 30).map(([word, n3]) => ({ word, count: n3 })),
      topEmojis: [...emojis].sort((a5, b3) => b3[1] - a5[1]).slice(0, 12).map(([emoji, n3]) => ({ emoji, count: n3 })),
      avgLength: textCount ? Math.round(textChars / textCount) : 0,
      nightOwl: total ? Math.round(night / total * 100) : 0,
      shared
    };
  }

  // src/ui/components/Charts.tsx
  function niceCeil(n3) {
    if (n3 <= 0) return 1;
    const pow = 10 ** Math.floor(Math.log10(n3));
    const step = [1, 2, 2.5, 5, 10].find((s5) => s5 * pow >= n3);
    return step * pow;
  }
  function ColumnChart(props) {
    const { items } = props;
    const [active, setActive] = s2(null);
    const top = niceCeil(Math.max(0, ...items.map((i5) => i5.value)));
    const peak = items.reduce((best, it, i5) => it.value > items[best].value ? i5 : best, 0);
    const pct = (v4) => v4 / top * 100;
    const tipLeft = active === null ? 0 : Math.min(90, Math.max(10, (active + 0.5) / items.length * 100));
    return /* @__PURE__ */ a4("figure", { class: "chart", "aria-label": props.title, children: [
      /* @__PURE__ */ a4("div", { class: "chart-plot", style: { height: `${props.height ?? 150}px` }, onPointerLeave: () => setActive(null), children: [
        [1, 0.5, 0].map((f5) => /* @__PURE__ */ a4("div", { class: "chart-grid", style: { bottom: `${f5 * 100}%` }, children: /* @__PURE__ */ a4("span", { children: fmt(top * f5) }) }, f5)),
        /* @__PURE__ */ a4("div", { class: "chart-cols", children: items.map((it, i5) => /* @__PURE__ */ a4(
          "button",
          {
            type: "button",
            class: `col${active === i5 ? " on" : ""}`,
            "aria-label": `${it.label} : ${props.unit(it.value)}`,
            onPointerEnter: () => setActive(i5),
            onFocus: () => setActive(i5),
            onBlur: () => setActive(null),
            children: [
              /* @__PURE__ */ a4("i", { style: { height: `${pct(it.value)}%` } }),
              i5 === peak && it.value > 0 && /* @__PURE__ */ a4("em", { style: { bottom: `calc(${pct(it.value)}% + 4px)` }, children: fmt(it.value) })
            ]
          },
          it.label
        )) }),
        active !== null && /* @__PURE__ */ a4("div", { class: "chart-tip", style: { left: `${tipLeft}%` }, role: "status", children: [
          /* @__PURE__ */ a4("b", { children: props.unit(items[active].value) }),
          /* @__PURE__ */ a4("span", { children: items[active].label })
        ] })
      ] }),
      /* @__PURE__ */ a4("div", { class: "chart-x", "aria-hidden": "true", children: items.map((it) => /* @__PURE__ */ a4("span", { children: it.tick ?? "" }, it.label)) })
    ] });
  }
  function RankList({ items }) {
    const max2 = Math.max(1, ...items.map((i5) => i5.value));
    return /* @__PURE__ */ a4("div", { class: "rank", children: items.map((it) => /* @__PURE__ */ a4("div", { class: "rank-row", children: [
      /* @__PURE__ */ a4("div", { class: "rank-label", children: [
        /* @__PURE__ */ a4("span", { class: "ellipsis priv", children: it.label }),
        it.sub && /* @__PURE__ */ a4("span", { class: "muted small ellipsis", children: it.sub })
      ] }),
      /* @__PURE__ */ a4("div", { class: "rank-bar", children: [
        /* @__PURE__ */ a4("i", { style: { width: `calc((100% - 64px) * ${it.value / max2})` } }),
        /* @__PURE__ */ a4("span", { children: fmt(it.value) })
      ] }),
      it.action
    ] }, it.key)) });
  }

  // src/ui/pages/StatsPage.tsx
  function StatsPage() {
    const data = pkg.data.value;
    const lang = currentLang.value;
    const stats = A2(() => data ? computeExportStats(data) : null, [data]);
    const charts = A2(() => {
      if (!stats) return null;
      const monthName = (key) => (/* @__PURE__ */ new Date(`${key}-01T12:00:00`)).toLocaleDateString(lang, { month: "long", year: "numeric" });
      const months = stats.byMonth.map((m5, i5) => ({
        label: monthName(m5.month),
        value: m5.messages + m5.comments + m5.likes,
        tick: i5 === 0 || m5.month.endsWith("-01") ? m5.month.slice(0, 4) : void 0
      }));
      const hours = stats.byHour.map((count, h5) => ({
        label: `${h5} h – ${h5 + 1} h`,
        value: count,
        tick: h5 % 6 === 0 ? `${h5} h` : void 0
      }));
      const short = t4("stats.weekdays").split(",");
      const long = t4("stats.weekdaysLong").split(",");
      const weekdays = stats.byWeekday.map((count, d4) => ({ label: long[d4], value: count, tick: short[d4] }));
      return { months, hours, weekdays };
    }, [stats, lang]);
    if (!data || !stats || !charts) {
      return /* @__PURE__ */ a4("div", { class: "card", children: /* @__PURE__ */ a4(Empty, { icon: "sparkles", children: [
        /* @__PURE__ */ a4("p", { style: { margin: "0 0 12px" }, children: t4("stats.noPackage") }),
        /* @__PURE__ */ a4(Button, { variant: "primary", icon: "package", onClick: () => ui.tab.value = "package", children: t4("stats.load") })
      ] }) });
    }
    const actions = (n3) => t4("stats.actionCount", { n: fmt(n3) });
    const msgs = (n3) => t4("stats.msgCount", { n: fmt(n3) });
    const at = (name) => name.startsWith("@") || name.includes(" ") ? name : `@${name}`;
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4("p", { class: "hint", style: { margin: 0 }, children: [
        /* @__PURE__ */ a4(Icon, { name: "shield", size: "sm", class: "muted" }),
        " ",
        t4("stats.intro")
      ] }),
      /* @__PURE__ */ a4("div", { class: "stats", children: [
        /* @__PURE__ */ a4(Stat, { label: t4("stats.messages"), value: fmt(stats.messages) }),
        /* @__PURE__ */ a4(Stat, { label: t4("cat.comments"), value: fmt(stats.comments) }),
        /* @__PURE__ */ a4(Stat, { label: t4("cat.likes"), value: fmt(stats.likes) }),
        /* @__PURE__ */ a4(Stat, { label: t4("stats.conversations"), value: fmt(stats.conversations) }),
        /* @__PURE__ */ a4(Stat, { label: t4("stats.since"), value: stats.first ? formatMonth(stats.first) : "—" }),
        /* @__PURE__ */ a4(Stat, { label: t4("stats.record"), value: stats.busiestDay ? fmt(stats.busiestDay.count) : "—" })
      ] }),
      stats.busiestDay && /* @__PURE__ */ a4("p", { class: "hint", style: { margin: 0 }, children: [
        t4("stats.record"),
        " : ",
        formatDay(`${stats.busiestDay.day}T12:00:00`),
        " · ",
        t4("stats.activeDays", { n: fmt(stats.activeDays) })
      ] }),
      /* @__PURE__ */ a4(Section, { title: t4("stats.byMonth"), children: /* @__PURE__ */ a4("div", { class: "card", children: /* @__PURE__ */ a4(ColumnChart, { items: charts.months, title: t4("stats.byMonth"), unit: actions, height: 170 }) }) }),
      /* @__PURE__ */ a4("div", { class: "two-col", children: [
        /* @__PURE__ */ a4(Section, { title: t4("stats.byHour"), children: /* @__PURE__ */ a4("div", { class: "card", children: /* @__PURE__ */ a4(ColumnChart, { items: charts.hours, title: t4("stats.byHour"), unit: actions, height: 120 }) }) }),
        /* @__PURE__ */ a4(Section, { title: t4("stats.byWeekday"), children: /* @__PURE__ */ a4("div", { class: "card", children: /* @__PURE__ */ a4(ColumnChart, { items: charts.weekdays, title: t4("stats.byWeekday"), unit: actions, height: 120 }) }) })
      ] }),
      stats.topConversations.length > 0 && /* @__PURE__ */ a4(Section, { title: t4("stats.topConversations"), children: /* @__PURE__ */ a4("div", { class: "card", children: [
        /* @__PURE__ */ a4(
          RankList,
          {
            items: stats.topConversations.map((c4) => ({
              key: c4.id,
              label: /* @__PURE__ */ a4($, { children: [
                /* @__PURE__ */ a4(Icon, { name: c4.group ? "users" : "send", size: "sm", class: "muted" }),
                " ",
                /* @__PURE__ */ a4("span", { class: "priv", children: c4.name })
              ] }),
              value: c4.count
            }))
          }
        ),
        /* @__PURE__ */ a4("p", { class: "hint", style: { margin: "8px 0 0" }, children: t4("stats.dmHint") })
      ] }) }),
      /* @__PURE__ */ a4("div", { class: "two-col", children: [
        stats.topLiked.length > 0 && /* @__PURE__ */ a4(Section, { title: t4("stats.topLiked"), children: /* @__PURE__ */ a4("div", { class: "card", children: /* @__PURE__ */ a4(RankList, { items: stats.topLiked.map((x5) => ({ key: x5.name, label: /* @__PURE__ */ a4("span", { class: "priv", children: at(x5.name) }), value: x5.count })) }) }) }),
        stats.topCommented.length > 0 && /* @__PURE__ */ a4(Section, { title: t4("stats.topCommented"), children: /* @__PURE__ */ a4("div", { class: "card", children: /* @__PURE__ */ a4(RankList, { items: stats.topCommented.map((x5) => ({ key: x5.name, label: /* @__PURE__ */ a4("span", { class: "priv", children: at(x5.name) }), value: x5.count })) }) }) })
      ] }),
      stats.topEmojis.length > 0 && /* @__PURE__ */ a4(Section, { title: t4("stats.topEmojis"), children: /* @__PURE__ */ a4("div", { class: "card chips", children: stats.topEmojis.map((e4) => /* @__PURE__ */ a4("span", { class: "word", children: [
        e4.emoji,
        /* @__PURE__ */ a4("b", { children: fmt(e4.count) })
      ] }, e4.emoji)) }) }),
      stats.topWords.length > 0 && /* @__PURE__ */ a4(Section, { title: t4("stats.topWords"), children: /* @__PURE__ */ a4("div", { class: "card chips", children: stats.topWords.map((w4) => /* @__PURE__ */ a4("span", { class: "word priv", children: [
        w4.word,
        /* @__PURE__ */ a4("b", { children: fmt(w4.count) })
      ] }, w4.word)) }) }),
      /* @__PURE__ */ a4(Section, { title: t4("stats.facts"), children: /* @__PURE__ */ a4("div", { class: "card chips", children: [
        /* @__PURE__ */ a4("span", { class: "pill", children: [
          /* @__PURE__ */ a4(Icon, { name: "message", size: "sm" }),
          t4("stats.avgLength", { n: fmt(stats.avgLength) })
        ] }),
        /* @__PURE__ */ a4("span", { class: "pill", children: [
          /* @__PURE__ */ a4(Icon, { name: "clock", size: "sm" }),
          t4("stats.nightOwl", { p: stats.nightOwl })
        ] }),
        /* @__PURE__ */ a4("span", { class: "pill", children: [
          /* @__PURE__ */ a4(Icon, { name: "film", size: "sm" }),
          msgs(stats.shared),
          " ",
          t4("stats.sharedSuffix")
        ] }),
        /* @__PURE__ */ a4("span", { class: "pill", children: [
          /* @__PURE__ */ a4(Icon, { name: "bookmark", size: "sm" }),
          t4("stats.savedN", { n: fmt(stats.saved) })
        ] }),
        /* @__PURE__ */ a4("span", { class: "pill", children: [
          /* @__PURE__ */ a4(Icon, { name: "users", size: "sm" }),
          t4("stats.follows", { following: fmt(stats.following), followers: fmt(stats.followers) })
        ] }),
        stats.followers > 0 && /* @__PURE__ */ a4("span", { class: "pill warn", children: [
          /* @__PURE__ */ a4(Icon, { name: "userMinus", size: "sm" }),
          t4("stats.notFollowingBack", { n: fmt(stats.notFollowingBack) })
        ] })
      ] }) })
    ] });
  }

  // src/ui/pages/SettingsPage.tsx
  function SettingsPage() {
    const s5 = settings.value;
    const set = updateSettings;
    const speed = speedValues();
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4(Section, { title: t4("settings.account"), children: /* @__PURE__ */ a4(AccountCard, {}) }),
      /* @__PURE__ */ a4(Section, { title: t4("settings.speed"), children: /* @__PURE__ */ a4("div", { class: "card stack", children: [
        /* @__PURE__ */ a4(
          Segmented,
          {
            full: true,
            value: s5.speed,
            onChange: (v4) => set(v4 === "custom" ? { speed: v4, ...speed } : { speed: v4 }),
            options: [
              { value: "safe", label: t4("speed.safe"), icon: "shield" },
              { value: "balanced", label: t4("speed.balanced") },
              { value: "fast", label: t4("speed.fast"), icon: "zap" },
              { value: "custom", label: t4("speed.custom"), icon: "sliders" }
            ]
          }
        ),
        /* @__PURE__ */ a4("div", { class: "grid-2", children: [
          /* @__PURE__ */ a4(
            RangeField,
            {
              label: t4("settings.listDelay"),
              value: speed.listDelay,
              min: 500,
              max: 2e4,
              step: 100,
              onChange: (v4) => set({ speed: "custom", listDelay: v4, actionDelay: speed.actionDelay })
            }
          ),
          /* @__PURE__ */ a4(
            RangeField,
            {
              label: t4("settings.actionDelay"),
              value: speed.actionDelay,
              min: 500,
              max: 3e4,
              step: 100,
              onChange: (v4) => set({ speed: "custom", actionDelay: v4, listDelay: speed.listDelay })
            }
          )
        ] }),
        speed.actionDelay < 1500 && /* @__PURE__ */ a4(Banner, { tone: "warn", title: t4("settings.speedWarning") }),
        /* @__PURE__ */ a4(Switch, { checked: s5.adaptive, onChange: (v4) => set({ adaptive: v4 }), label: t4("settings.adaptive"), desc: t4("settings.adaptiveDesc") }),
        /* @__PURE__ */ a4("div", { class: "grid-2", children: [
          /* @__PURE__ */ a4(RangeField, { label: t4("settings.maxAttempts"), value: s5.maxAttempts, min: 1, max: 8, step: 1, unit: "", onChange: (v4) => set({ maxAttempts: v4 }) }),
          /* @__PURE__ */ a4(RangeField, { label: t4("settings.maxPasses"), value: s5.maxPasses, min: 1, max: 6, step: 1, unit: "", onChange: (v4) => set({ maxPasses: v4 }) })
        ] }),
        /* @__PURE__ */ a4("span", { class: "hint", children: t4("settings.maxPassesDesc") })
      ] }) }),
      /* @__PURE__ */ a4(Section, { title: t4("settings.cooldown"), children: /* @__PURE__ */ a4("div", { class: "card stack", children: [
        /* @__PURE__ */ a4("p", { class: "hint", style: { margin: 0 }, children: t4("settings.cooldownDesc") }),
        /* @__PURE__ */ a4("div", { class: "grid-2", children: [
          /* @__PURE__ */ a4(RangeField, { label: t4("settings.cooldownEvery"), value: s5.cooldownEvery, min: 0, max: 1e3, step: 10, unit: "", onChange: (v4) => set({ cooldownEvery: v4 }) }),
          /* @__PURE__ */ a4(RangeField, { label: t4("settings.cooldownMinutes"), value: s5.cooldownMinutes, min: 1, max: 120, step: 1, unit: " min", onChange: (v4) => set({ cooldownMinutes: v4 }) })
        ] }),
        s5.cooldownEvery === 0 && /* @__PURE__ */ a4(Banner, { tone: "warn", title: t4("settings.cooldownOff") })
      ] }) }),
      /* @__PURE__ */ a4(Section, { title: t4("settings.safety"), children: /* @__PURE__ */ a4("div", { class: "card stack tight", children: [
        /* @__PURE__ */ a4(Switch, { checked: s5.confirm, onChange: (v4) => set({ confirm: v4 }), label: t4("settings.confirm") }),
        /* @__PURE__ */ a4(Switch, { checked: s5.privacy, onChange: (v4) => set({ privacy: v4 }), label: t4("settings.privacy"), desc: t4("settings.privacyDesc") }),
        /* @__PURE__ */ a4(Switch, { checked: s5.archive, onChange: (v4) => set({ archive: v4 }), label: t4("settings.archive"), desc: t4("settings.archiveDesc") })
      ] }) }),
      /* @__PURE__ */ a4(Section, { title: t4("settings.end"), children: /* @__PURE__ */ a4("div", { class: "card stack tight", children: [
        /* @__PURE__ */ a4(
          Switch,
          {
            checked: s5.notify,
            onChange: async (v4) => {
              set({ notify: v4 });
              if (v4) await requestNotificationPermission();
            },
            label: t4("settings.notify"),
            desc: t4("settings.notifyDesc")
          }
        ),
        /* @__PURE__ */ a4(Switch, { checked: s5.sound, onChange: (v4) => set({ sound: v4 }), label: t4("settings.sound") })
      ] }) }),
      /* @__PURE__ */ a4(Section, { title: t4("settings.general"), children: /* @__PURE__ */ a4("div", { class: "card stack", children: [
        /* @__PURE__ */ a4("div", { class: "grid-2", children: [
          /* @__PURE__ */ a4(Field, { label: t4("settings.lang"), children: /* @__PURE__ */ a4(
            Segmented,
            {
              value: s5.lang,
              onChange: (v4) => set({ lang: v4 }),
              options: [
                { value: "auto", label: t4("lang.auto") },
                { value: "fr", label: "Français" },
                { value: "en", label: "English" }
              ]
            }
          ) }),
          /* @__PURE__ */ a4(Field, { label: t4("settings.theme"), children: /* @__PURE__ */ a4(
            Segmented,
            {
              value: s5.theme,
              onChange: (v4) => set({ theme: v4 }),
              options: [
                { value: "auto", label: t4("theme.auto") },
                { value: "dark", label: t4("theme.dark") },
                { value: "light", label: t4("theme.light") }
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ a4(Switch, { checked: s5.fab, onChange: (v4) => set({ fab: v4 }), label: t4("settings.fab"), desc: t4("settings.fabDesc") }),
        /* @__PURE__ */ a4("div", { class: "row", children: [
          /* @__PURE__ */ a4("span", { class: "grow", children: t4("settings.shortcutDesc") }),
          /* @__PURE__ */ a4("kbd", { children: SHORTCUT_LABEL })
        ] })
      ] }) }),
      /* @__PURE__ */ a4(Section, { title: t4("settings.about"), children: /* @__PURE__ */ a4("div", { class: "card stack tight", children: [
        /* @__PURE__ */ a4("div", { class: "row", children: [
          /* @__PURE__ */ a4("div", { class: "logo", children: /* @__PURE__ */ a4(Icon, { name: "trash", size: "sm" }) }),
          /* @__PURE__ */ a4("div", { class: "grow", children: [
            /* @__PURE__ */ a4("b", { children: APP_NAME }),
            " ",
            /* @__PURE__ */ a4("span", { class: "muted small", children: [
              "v",
              VERSION
            ] }),
            /* @__PURE__ */ a4("div", { class: "small", children: t4("settings.madeBy", { author: AUTHOR }) }),
            /* @__PURE__ */ a4("div", { class: "hint", children: t4("settings.aboutDesc") })
          ] })
        ] }),
        /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "shield", children: t4("settings.tos") }),
        /* @__PURE__ */ a4("div", { class: "row end", children: [
          /* @__PURE__ */ a4("a", { class: "btn sm ghost", href: REPO_URL, target: "_blank", rel: "noopener noreferrer", children: [
            /* @__PURE__ */ a4(Icon, { name: "external", size: "sm" }),
            "GitHub"
          ] }),
          /* @__PURE__ */ a4(
            Button,
            {
              small: true,
              variant: "ghost",
              icon: "refresh",
              onClick: () => {
                resetSettings();
                toast("success", "toast.resetDone");
              },
              children: t4("settings.reset")
            }
          )
        ] })
      ] }) })
    ] });
  }
  function AccountCard() {
    const me = ig.me.value;
    const state = ig.state.value;
    return /* @__PURE__ */ a4("div", { class: "card stack", children: [
      /* @__PURE__ */ a4("div", { class: "row", children: [
        /* @__PURE__ */ a4(Avatar, { url: safeImage(me?.profile_pic_url), name: me?.username || "?", size: "lg", icon: me ? void 0 : "user" }),
        /* @__PURE__ */ a4("div", { class: "grow", children: [
          /* @__PURE__ */ a4("b", { class: "priv", children: accountName(me) }),
          me?.full_name && /* @__PURE__ */ a4("div", { class: "small priv", children: me.full_name }),
          /* @__PURE__ */ a4("div", { class: "hint", children: [
            state === "ok" ? /* @__PURE__ */ a4("span", { class: "pill success", children: [
              /* @__PURE__ */ a4(Icon, { name: "check", size: "sm" }),
              t4("account.ok")
            ] }) : state === "missing" ? /* @__PURE__ */ a4("span", { class: "pill warn", children: t4("account.missing") }) : /* @__PURE__ */ a4("span", { class: "pill", children: t4("account.detecting") }),
            me?.follower_count !== void 0 && /* @__PURE__ */ a4("span", { class: "muted", children: [
              " · ",
              t4("account.counts", { followers: fmt(me.follower_count), following: fmt(me.following_count ?? 0) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ a4(Button, { small: true, icon: "refresh", onClick: () => void refreshAccount(true), children: t4("settings.redetect") })
      ] }),
      /* @__PURE__ */ a4("p", { class: "hint", style: { margin: 0 }, children: [
        /* @__PURE__ */ a4(Icon, { name: "shield", size: "sm", class: "muted" }),
        " ",
        t4("settings.accountDesc")
      ] })
    ] });
  }

  // src/ui/App.tsx
  function App() {
    const s5 = settings.value;
    const rect = ui.rect.value;
    const classes = ["root", rect.w < 680 && "compact", rect.w < 600 && "narrow", s5.privacy && "privacy"].filter(Boolean).join(" ");
    return /* @__PURE__ */ a4("div", { class: classes, "data-theme": isLight.value ? "light" : "dark", children: [
      ui.open.value && /* @__PURE__ */ a4(Window, {}),
      /* @__PURE__ */ a4(Fab, {}),
      /* @__PURE__ */ a4(Toasts, {})
    ] });
  }
  var toggleWindow = () => ui.open.value = !ui.open.value;
  var NAV = [
    { tab: "wipe", icon: "trash", label: "nav.wipe" },
    { tab: "auto", icon: "clock", label: "nav.auto" },
    { tab: "package", icon: "package", label: "nav.package" },
    { tab: "stats", icon: "chart", label: "nav.stats" },
    { tab: "archive", icon: "archive", label: "nav.archive" },
    { tab: "logs", icon: "log", label: "nav.logs" },
    { tab: "settings", icon: "sliders", label: "nav.settings" }
  ];
  function startPointerDrag(e4, onMove) {
    const el = e4.currentTarget;
    const x0 = e4.clientX;
    const y0 = e4.clientY;
    el.setPointerCapture(e4.pointerId);
    const move = (ev) => onMove(ev.clientX - x0, ev.clientY - y0);
    const end = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      saveRect();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }
  function Window() {
    const rect = ui.rect.value;
    const tab = ui.tab.value;
    y2(() => {
      const onResize = () => ui.rect.value = clampRect(ui.rect.value);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, []);
    const onHeaderDown = (e4) => {
      if (e4.button !== 0 || e4.target.closest("button")) return;
      const start = ui.rect.value;
      startPointerDrag(e4, (dx, dy) => ui.rect.value = clampRect({ ...start, x: start.x + dx, y: start.y + dy }));
    };
    const onResizeDown = (e4) => {
      if (e4.button !== 0) return;
      const start = ui.rect.value;
      startPointerDrag(e4, (dx, dy) => ui.rect.value = clampRect({ ...start, w: start.w + dx, h: start.h + dy }));
    };
    return /* @__PURE__ */ a4("div", { class: "win", style: { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` }, role: "dialog", "aria-label": BRAND, children: [
      /* @__PURE__ */ a4("header", { class: "win-header", onPointerDown: onHeaderDown, children: [
        /* @__PURE__ */ a4("div", { class: "logo", children: /* @__PURE__ */ a4(Icon, { name: "trash", size: "sm" }) }),
        /* @__PURE__ */ a4("div", { class: "win-title", children: [
          /* @__PURE__ */ a4("b", { children: APP_NAME }),
          /* @__PURE__ */ a4("span", { children: [
            "by ",
            AUTHOR,
            " · ",
            t4("app.tagline")
          ] })
        ] }),
        /* @__PURE__ */ a4(StatusPill, {}),
        /* @__PURE__ */ a4("div", { class: "spacer" }),
        /* @__PURE__ */ a4("kbd", { title: t4("settings.shortcutDesc"), class: "muted", style: { fontSize: "11px" }, children: SHORTCUT_LABEL }),
        /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", icon: "x", title: t4("action.close"), "aria-label": t4("action.close"), onClick: () => ui.open.value = false })
      ] }),
      /* @__PURE__ */ a4("div", { class: "win-body", children: [
        /* @__PURE__ */ a4("nav", { class: "nav", "aria-label": APP_NAME, children: [
          NAV.map((n3) => /* @__PURE__ */ a4("button", { type: "button", class: `nav-item${tab === n3.tab ? " active" : ""}`, onClick: () => ui.tab.value = n3.tab, title: t4(n3.label), "aria-current": tab === n3.tab ? "page" : void 0, children: [
            /* @__PURE__ */ a4(Icon, { name: n3.icon }),
            /* @__PURE__ */ a4("span", { class: "nav-label", children: t4(n3.label) }),
            /* @__PURE__ */ a4(NavCount, { tab: n3.tab })
          ] })),
          /* @__PURE__ */ a4(AccountChip, {})
        ] }),
        /* @__PURE__ */ a4("main", { class: "content scroll", children: [
          tab === "wipe" && /* @__PURE__ */ a4(WipePage, {}),
          tab === "auto" && /* @__PURE__ */ a4(AutoPage, {}),
          tab === "package" && /* @__PURE__ */ a4(PackagePage, {}),
          tab === "stats" && /* @__PURE__ */ a4(StatsPage, {}),
          tab === "archive" && /* @__PURE__ */ a4(ArchivePage, {}),
          tab === "logs" && /* @__PURE__ */ a4(LogsPage, {}),
          tab === "settings" && /* @__PURE__ */ a4(SettingsPage, {})
        ] }, tab)
      ] }),
      /* @__PURE__ */ a4(Footer, {}),
      /* @__PURE__ */ a4("div", { class: "resize", onPointerDown: onResizeDown, "aria-hidden": "true" }),
      /* @__PURE__ */ a4(ConfirmDialog, {})
    ] });
  }
  function NavCount({ tab }) {
    if (tab === "archive") {
      archive.version.value;
      const n3 = archive.items.length;
      return n3 ? /* @__PURE__ */ a4("span", { class: "count", children: n3 > 999 ? `${Math.floor(n3 / 1e3)}k` : n3 }) : null;
    }
    if (tab === "logs") {
      logs.version.value;
      const errors = logs.items.filter((e4) => e4.level === "error").length;
      return errors ? /* @__PURE__ */ a4("span", { class: "count", style: { background: "var(--danger-soft)", color: "var(--danger-text)" }, children: errors }) : null;
    }
    return null;
  }
  function AccountChip() {
    const me = ig.me.value;
    const state = ig.state.value;
    const color = state === "ok" ? "var(--success)" : state === "missing" ? "var(--danger)" : "var(--warn)";
    const name = accountName(me);
    return /* @__PURE__ */ a4("div", { class: "account", onClick: () => ui.tab.value = "settings", title: me ? t4("account.as", { name }) : t4(`account.${state}`), children: [
      /* @__PURE__ */ a4(Avatar, { url: safeImage(me?.profile_pic_url), name: me?.username || "?", size: "sm", icon: me ? void 0 : "user" }),
      /* @__PURE__ */ a4("div", { class: "who", children: [
        /* @__PURE__ */ a4("b", { class: "priv", children: name }),
        /* @__PURE__ */ a4("span", { children: [
          /* @__PURE__ */ a4("span", { class: "dot", style: { display: "inline-block", color, marginRight: "5px", width: "7px", height: "7px" } }),
          state === "ok" ? "Instagram" : t4(`account.${state}`)
        ] })
      ] })
    ] });
  }
  function Footer() {
    const status = run.status.value;
    const active = status === "running" || status === "paused" || status === "stopping";
    const tab = ui.tab.value;
    const view = ui.wipeView.value;
    let content = null;
    if (active) content = /* @__PURE__ */ a4(RunBar, {});
    else if (tab === "wipe" && view === "form") content = /* @__PURE__ */ a4(WipeActions, {});
    else if (tab === "wipe" && view === "results") content = /* @__PURE__ */ a4(ResultsActions, {});
    else if (tab === "package" && pkg.data.value) content = /* @__PURE__ */ a4(PackageActions, {});
    if (!content) return null;
    return /* @__PURE__ */ a4("footer", { class: "win-footer", children: content });
  }
  function RunBar() {
    const status = run.status.value;
    const stats = run.stats.value;
    const pct = percentDone(stats);
    const preview2 = run.kind.value === "preview";
    return /* @__PURE__ */ a4("div", { class: "runbar", children: [
      run.rule.value && /* @__PURE__ */ a4("span", { class: "pill accent nowrap", children: t4("auto.running", { name: run.rule.value.name }) }),
      /* @__PURE__ */ a4(Progress, { value: pct, tone: preview2 ? void 0 : "danger", paused: status === "paused" }),
      /* @__PURE__ */ a4("span", { class: "txt", children: [
        fmt(stats.total !== null ? stats.processed : preview2 ? stats.matched : stats.done),
        stats.total !== null && ` / ${fmt(stats.total)}`,
        stats.limitedUntil !== null ? ` · ${t4("run.limitedShort")}` : stats.etaMs !== null && ` · ~${formatDuration(stats.etaMs)}`
      ] }),
      status === "paused" ? /* @__PURE__ */ a4(Button, { small: true, variant: "primary", icon: "play", onClick: resume, children: t4("action.resume") }) : /* @__PURE__ */ a4(Button, { small: true, icon: "pause", onClick: pause, disabled: status !== "running", children: t4("action.pause") }),
      /* @__PURE__ */ a4(Button, { small: true, variant: "danger", icon: "stop", onClick: stop, disabled: status === "stopping", children: t4("action.stop") }),
      (ui.tab.value !== "wipe" || ui.wipeView.value === "form") && /* @__PURE__ */ a4(Button, { small: true, variant: "ghost", title: t4("action.details"), icon: "chevronLeft", onClick: () => {
        ui.tab.value = "wipe";
        ui.wipeView.value = preview2 ? "results" : "run";
        run.showRule.value = !!run.rule.value;
      } })
    ] });
  }
  function WipeActions() {
    const targets = buildTargets();
    const ready = ig.state.value === "ok";
    const summary = targets.length === 0 ? t4(target.categories.value.includes("dms") ? "toast.openConversation" : "toast.noTarget") : targets.map((x5) => x5.label).join(" · ");
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4(Icon, { name: targets.length ? "checkCircle" : "info", class: "muted" }),
      /* @__PURE__ */ a4("span", { class: "summary grow priv", children: summary }),
      /* @__PURE__ */ a4(Button, { icon: "eye", disabled: !ready || !targets.length, onClick: () => void startClean("preview"), children: t4("action.preview") }),
      /* @__PURE__ */ a4(Button, { variant: "danger", icon: "trash", disabled: !ready || !targets.length, onClick: () => void startClean("delete"), children: t4("action.clean") })
    ] });
  }
  function ResultsActions() {
    preview.results.version.value;
    const ticks = preview.ticks.value;
    const n3 = preview.results.items.filter((r4) => isTicked(r4, ticks)).length;
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4(Button, { variant: "ghost", icon: "chevronLeft", onClick: () => ui.wipeView.value = "form", children: t4("action.back") }),
      /* @__PURE__ */ a4("div", { class: "spacer" }),
      /* @__PURE__ */ a4(Button, { variant: "danger", icon: "trash", disabled: !n3 || ig.state.value !== "ok", onClick: () => void deletePreviewSelection(), children: t4("action.cleanSelection", { n: fmt(n3) }) })
    ] });
  }
  function PackageActions() {
    filter.value;
    const sections = pkg.sections.value;
    const matches = packageMatches();
    const n3 = matches ? [...sections].reduce((sum, s5) => sum + matches[s5].length, 0) : 0;
    const ready = ig.state.value === "ok";
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4(Icon, { name: "package", class: "muted" }),
      /* @__PURE__ */ a4("span", { class: "summary grow", children: t4("pkg.selectedN", { n: fmt(n3) }) }),
      /* @__PURE__ */ a4(Button, { icon: "eye", disabled: !ready || !n3, onClick: () => void startPackageClean("preview"), children: t4("action.preview") }),
      /* @__PURE__ */ a4(Button, { variant: "danger", icon: "trash", disabled: !ready || !n3, onClick: () => void startPackageClean("delete"), children: t4("action.cleanN", { n: fmt(n3) }) })
    ] });
  }
  function consequences({ categories, postAction }) {
    const out = [];
    if (categories.some((c4) => c4 !== "posts" && c4 !== "dms")) out.push("confirm.irreversible");
    if (categories.includes("dms")) out.push("confirm.irreversibleDms");
    if (categories.includes("posts")) out.push(postAction === "delete" ? "confirm.irreversiblePosts" : "confirm.archivedPosts");
    return out;
  }
  function ConfirmDialog() {
    const d4 = confirmDialog.value;
    const [typed, setTyped] = s2("");
    const cancelRef = _2(null);
    y2(() => {
      setTyped("");
      if (d4) cancelRef.current?.focus();
    }, [!!d4]);
    if (!d4) return null;
    const heavy = !!d4.exportOf || d4.categories.includes("following") || d4.categories.includes("followers") || d4.categories.includes("posts") && d4.postAction === "delete";
    const needsWord = heavy || d4.count === null || d4.count > TYPE_TO_CONFIRM_ABOVE;
    const word = t4("confirm.word");
    const canConfirm = !needsWord || typed.trim().toUpperCase() === word;
    return /* @__PURE__ */ a4("div", { class: "overlay", onClick: (e4) => e4.target === e4.currentTarget && d4.resolve(false), onKeyDown: (e4) => e4.key === "Escape" && d4.resolve(false), children: /* @__PURE__ */ a4("div", { class: "dialog", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "uig-confirm-title", children: [
      /* @__PURE__ */ a4("h2", { id: "uig-confirm-title", children: [
        /* @__PURE__ */ a4("span", { class: "danger-icon", children: /* @__PURE__ */ a4(Icon, { name: "trash" }) }),
        t4("confirm.title")
      ] }),
      /* @__PURE__ */ a4("div", { class: "chips", children: d4.categories.map((c4) => /* @__PURE__ */ a4("span", { class: "pill", children: [
        /* @__PURE__ */ a4(Icon, { name: CATEGORY_ICON[c4], size: "sm" }),
        c4 === "posts" && d4.postAction === "archive" ? t4("cat.postsArchive") : categoryLabel(c4)
      ] })) }),
      d4.conversations.map((name) => /* @__PURE__ */ a4("p", { class: "priv", children: /* @__PURE__ */ a4("b", { children: name }) })),
      d4.exportOf && /* @__PURE__ */ a4(Banner, { tone: "danger", icon: "alert", title: t4(d4.exportOf.sure ? "confirm.otherExport" : "confirm.unsureExport"), children: t4(d4.exportOf.sure ? "confirm.otherExportHint" : "confirm.unsureExportHint", {
        owner: d4.exportOf.owner,
        me: d4.exportOf.sure ? ig.me.value?.username ?? "" : accountName(ig.me.value)
      }) }),
      d4.relists.length > 0 && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "history", children: t4("confirm.relists", { what: d4.relists.join(", ") }) }),
      d4.forgets > 0 && /* @__PURE__ */ a4(Banner, { tone: "warn", icon: "history", children: t4("confirm.forgets", { n: d4.forgets }) }),
      /* @__PURE__ */ a4("p", { class: "big-num", children: d4.count !== null ? t4("confirm.count", { count: fmt(d4.count) }) : t4("confirm.countUnknown") }),
      consequences(d4).map((key) => /* @__PURE__ */ a4("p", { children: t4(key) }, key)),
      /* @__PURE__ */ a4("label", { class: "row small", style: { cursor: "pointer" }, children: [
        /* @__PURE__ */ a4("input", { type: "checkbox", class: "check", checked: settings.value.archive, onChange: (e4) => updateSettings({ archive: e4.currentTarget.checked }) }),
        t4("confirm.archive")
      ] }),
      needsWord && /* @__PURE__ */ a4("div", { class: "field", children: [
        /* @__PURE__ */ a4("label", { children: t4("confirm.typeToConfirm") }),
        /* @__PURE__ */ a4("input", { class: "input mono", value: typed, placeholder: word, onInput: (e4) => setTyped(e4.currentTarget.value), onKeyDown: (e4) => e4.key === "Enter" && canConfirm && d4.resolve(true) })
      ] }),
      /* @__PURE__ */ a4("div", { class: "row end", children: [
        /* @__PURE__ */ a4("button", { type: "button", ref: cancelRef, class: "btn", onClick: () => d4.resolve(false), children: t4("action.cancel") }),
        /* @__PURE__ */ a4(Button, { variant: "danger", icon: "trash", disabled: !canConfirm, onClick: () => d4.resolve(true), children: t4("action.clean") })
      ] })
    ] }) });
  }
  function Fab() {
    if (!settings.value.fab) return null;
    const status = run.status.value;
    const active = status === "running" || status === "paused";
    const pct = active ? percentDone() : null;
    const r4 = 26;
    const c4 = 2 * Math.PI * r4;
    return /* @__PURE__ */ a4("button", { type: "button", class: "fab", title: `${BRAND} (${SHORTCUT_LABEL})`, "aria-label": BRAND, onClick: toggleWindow, children: [
      /* @__PURE__ */ a4(Icon, { name: "trash" }),
      active && /* @__PURE__ */ a4("svg", { class: "ring", viewBox: "0 0 56 56", "aria-hidden": "true", children: [
        /* @__PURE__ */ a4("circle", { cx: "28", cy: "28", r: r4, stroke: "rgba(255,255,255,.18)" }),
        /* @__PURE__ */ a4(
          "circle",
          {
            cx: "28",
            cy: "28",
            r: r4,
            stroke: "#fff",
            "stroke-linecap": "round",
            transform: "rotate(-90 28 28)",
            "stroke-dasharray": `${c4}`,
            "stroke-dashoffset": `${c4 * (1 - (pct ?? 15) / 100)}`,
            children: pct === null && /* @__PURE__ */ a4("animateTransform", { attributeName: "transform", type: "rotate", from: "0 28 28", to: "360 28 28", dur: "1.2s", repeatCount: "indefinite" })
          }
        )
      ] })
    ] });
  }
  var TOAST_ICON = { info: "info", success: "checkCircle", warn: "alert", error: "xCircle" };
  function Toasts() {
    return /* @__PURE__ */ a4("div", { class: "toasts", role: "status", "aria-live": "polite", children: toasts.value.map((x5) => /* @__PURE__ */ a4("div", { class: `toast ${x5.kind}`, onClick: () => dismissToast(x5.id), children: [
      /* @__PURE__ */ a4(Icon, { name: TOAST_ICON[x5.kind] }),
      x5.text
    ] }, x5.id)) });
  }

  // src/ui/styles.css
  var styles_default = '/* Lives inside a shadow root: nothing here leaks into Instagram and vice versa. */\n\n:host { all: initial; }\n\n.root {\n  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", Helvetica, Arial, system-ui, sans-serif;\n  --mono: "JetBrains Mono", "SF Mono", Consolas, "Courier New", monospace;\n  --radius: 10px;\n  --radius-lg: 14px;\n  font: 400 14px/1.45 var(--font);\n  color: var(--text);\n  -webkit-font-smoothing: antialiased;\n}\n\n.root[data-theme="dark"] {\n  color-scheme: dark;\n  --bg: #1b1c1f;\n  --bg-2: #222327;\n  --bg-3: #2b2d31;\n  --bg-4: #35373c;\n  --line: rgba(255, 255, 255, 0.07);\n  --line-strong: rgba(255, 255, 255, 0.13);\n  --text: #f2f3f5;\n  --text-2: #b5bac1;\n  --text-3: #80848e;\n  --accent: #0095f6;\n  --accent-2: #1877f2;\n  --accent-soft: rgba(0, 149, 246, 0.16);\n  --accent-text: #9fd3ff;\n  --danger: #e5484d;\n  --danger-2: #c93d42;\n  --danger-soft: rgba(229, 72, 77, 0.14);\n  --danger-text: #ff9b9e;\n  --success: #2bb673;\n  --success-soft: rgba(43, 182, 115, 0.15);\n  --success-text: #7ee2ae;\n  --warn: #f0b232;\n  --warn-soft: rgba(240, 178, 50, 0.14);\n  --warn-text: #f8d48a;\n  --shadow: 0 24px 70px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.07);\n  --shadow-sm: 0 6px 18px rgba(0, 0, 0, 0.35);\n  --overlay: rgba(10, 10, 12, 0.6);\n}\n\n.root[data-theme="light"] {\n  color-scheme: light;\n  --bg: #ffffff;\n  --bg-2: #f6f7f9;\n  --bg-3: #ebedf0;\n  --bg-4: #dfe1e6;\n  --line: rgba(0, 0, 0, 0.07);\n  --line-strong: rgba(0, 0, 0, 0.13);\n  --text: #1d1f23;\n  --text-2: #4e5058;\n  --text-3: #7b7e86;\n  --accent: #0095f6;\n  --accent-2: #1877f2;\n  --accent-soft: rgba(0, 149, 246, 0.12);\n  --accent-text: #00589c;\n  --danger: #da373c;\n  --danger-2: #b92d31;\n  --danger-soft: rgba(218, 55, 60, 0.1);\n  --danger-text: #b3262b;\n  --success: #1f9d5f;\n  --success-soft: rgba(31, 157, 95, 0.12);\n  --success-text: #157046;\n  --warn: #c98a0b;\n  --warn-soft: rgba(201, 138, 11, 0.12);\n  --warn-text: #8a5d00;\n  --shadow: 0 24px 70px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(0, 0, 0, 0.08);\n  --shadow-sm: 0 6px 18px rgba(0, 0, 0, 0.12);\n  --overlay: rgba(30, 31, 34, 0.35);\n}\n\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, select, textarea { font: inherit; color: inherit; }\nbutton { cursor: pointer; }\n:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n::selection { background: var(--accent-soft); }\n\n.scroll { overflow: auto; scrollbar-width: thin; scrollbar-color: var(--bg-4) transparent; }\n.scroll::-webkit-scrollbar { width: 10px; height: 10px; }\n.scroll::-webkit-scrollbar-thumb { background: var(--bg-4); border-radius: 10px; border: 3px solid transparent; background-clip: padding-box; }\n\n/* ---- window ---------------------------------------------------------- */\n\n.win {\n  position: fixed;\n  z-index: 2147483000;\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr) auto;\n  background: var(--bg);\n  border-radius: var(--radius-lg);\n  box-shadow: var(--shadow);\n  overflow: hidden;\n  animation: win-in 0.16s ease-out;\n}\n@keyframes win-in { from { opacity: 0; transform: translateY(6px) scale(0.99); } }\n\n.win-header {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  height: 52px;\n  padding: 0 8px 0 14px;\n  border-bottom: 1px solid var(--line);\n  cursor: grab;\n  user-select: none;\n  touch-action: none;\n}\n.win-header:active { cursor: grabbing; }\n.win-title { display: flex; flex-direction: column; line-height: 1.15; min-width: 0; }\n.win-title b { font-size: 15px; font-weight: 700; letter-spacing: -0.01em; }\n.win-title span { font-size: 12px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.win-header kbd { white-space: nowrap; }\n.root.compact .win-header kbd { display: none; }\n.logo {\n  width: 30px; height: 30px; border-radius: 9px; flex: none;\n  display: grid; place-items: center; color: #fff;\n  background: linear-gradient(45deg, #feda75 0%, #fa7e1e 25%, #d62976 55%, #962fbf 80%, #4f5bd5 100%);\n  box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 4px 12px rgba(88,101,242,.35);\n}\n.spacer { flex: 1; }\n\n.win-body { display: grid; grid-template-columns: 196px minmax(0, 1fr); min-height: 0; }\n.root.compact .win-body { grid-template-columns: 58px minmax(0, 1fr); }\n\n.nav {\n  display: flex; flex-direction: column; gap: 2px;\n  padding: 10px 8px; background: var(--bg-2); border-right: 1px solid var(--line); min-height: 0;\n}\n.nav-item {\n  all: unset; box-sizing: border-box; cursor: pointer;\n  display: flex; align-items: center; gap: 10px; height: 38px; padding: 0 11px;\n  border-radius: 9px; color: var(--text-2); font-weight: 500; position: relative;\n}\n.nav-item:hover { background: var(--bg-3); color: var(--text); }\n.nav-item.active { background: var(--accent-soft); color: var(--text); }\n.nav-item.active svg { color: var(--accent); }\n.nav-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.nav-item .count {\n  margin-left: auto; font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 99px;\n  background: var(--bg-4); color: var(--text-2);\n}\n.root.compact .nav-item { justify-content: center; padding: 0; }\n.root.compact .nav-item .nav-label, .root.compact .nav-item .count, .root.compact .account .who { display: none; }\n\n.account {\n  margin-top: auto; display: flex; align-items: center; gap: 9px; padding: 8px;\n  border-radius: 10px; background: var(--bg-3); min-width: 0; cursor: pointer;\n}\n.account:hover { background: var(--bg-4); }\n.root.compact .account { justify-content: center; padding: 6px 0; background: none; }\n.account .who { min-width: 0; display: flex; flex-direction: column; line-height: 1.2; }\n.account .who b { font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.account .who span { font-size: 11px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n.content { padding: 18px 20px 28px; min-height: 0; }\n.content > * + * { margin-top: 18px; }\n\n.win-footer {\n  display: flex; align-items: center; gap: 10px; padding: 10px 14px;\n  border-top: 1px solid var(--line); background: var(--bg); min-height: 58px;\n}\n.win-footer .summary { min-width: 0; color: var(--text-2); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n\n.resize {\n  position: absolute; right: 0; bottom: 0; width: 18px; height: 18px; cursor: nwse-resize; touch-action: none;\n  background: linear-gradient(135deg, transparent 50%, var(--line-strong) 50%, var(--line-strong) 58%, transparent 58%, transparent 70%, var(--line-strong) 70%, var(--line-strong) 78%, transparent 78%);\n}\n\n/* ---- primitives ---------------------------------------------------------- */\n\n.icon { width: 18px; height: 18px; flex: none; display: block; }\n.icon.sm { width: 15px; height: 15px; }\n.icon.lg { width: 22px; height: 22px; }\n\n.btn {\n  all: unset; box-sizing: border-box; cursor: pointer; user-select: none;\n  display: inline-flex; align-items: center; justify-content: center; gap: 7px;\n  height: 36px; padding: 0 14px; border-radius: 9px; font-weight: 600; font-size: 14px; white-space: nowrap;\n  background: var(--bg-3); color: var(--text); transition: background 0.12s, transform 0.06s, opacity 0.12s;\n}\n.btn:hover { background: var(--bg-4); }\n.btn:active { transform: translateY(1px); }\n.btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n.btn[disabled] { opacity: 0.45; pointer-events: none; }\n.btn.primary { background: var(--accent); color: #fff; }\n.btn.primary:hover { background: var(--accent-2); }\n.btn.danger { background: var(--danger); color: #fff; }\n.btn.danger:hover { background: var(--danger-2); }\n.btn.ghost { background: transparent; color: var(--text-2); }\n.btn.ghost:hover { background: var(--bg-3); color: var(--text); }\n.btn.sm { height: 30px; padding: 0 10px; font-size: 13px; border-radius: 8px; gap: 6px; }\n.btn.icon-only { width: 36px; padding: 0; }\n.btn.sm.icon-only { width: 30px; }\n\n.input, .textarea, .select {\n  width: 100%; height: 36px; padding: 0 11px; border-radius: 9px; border: 1px solid var(--line);\n  background: var(--bg-2); color: var(--text); outline: none; transition: border-color 0.12s, box-shadow 0.12s;\n}\n.textarea { height: auto; min-height: 92px; padding: 9px 11px; resize: vertical; font-family: var(--mono); font-size: 13px; }\n.input:hover, .textarea:hover { border-color: var(--line-strong); }\n.input:focus, .textarea:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }\n.input.invalid { border-color: var(--danger); box-shadow: 0 0 0 3px var(--danger-soft); }\n.input::placeholder, .textarea::placeholder { color: var(--text-3); }\n.input-wrap { position: relative; display: flex; align-items: center; }\n.input-wrap > .icon { position: absolute; left: 10px; color: var(--text-3); pointer-events: none; }\n.input-wrap > .input { padding-left: 34px; }\n.input.mono { font-family: var(--mono); font-size: 13px; }\n\n.field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }\n.field > label, .label {\n  font-size: 12px; font-weight: 700; color: var(--text-2); text-transform: uppercase; letter-spacing: 0.04em;\n}\n.hint { font-size: 12.5px; color: var(--text-3); line-height: 1.4; }\n.hint.error { color: var(--danger-text); }\n.grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }\n.row { display: flex; align-items: center; gap: 8px; min-width: 0; }\n.row.wrap { flex-wrap: wrap; }\n.row.end { justify-content: flex-end; }\n.root.narrow .grid-2 { grid-template-columns: minmax(0, 1fr); }\n\n.seg {\n  display: inline-flex; flex-wrap: wrap; gap: 3px; padding: 3px; border-radius: 11px; background: var(--bg-2);\n  border: 1px solid var(--line);\n}\n.seg button {\n  all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 7px;\n  height: 32px; padding: 0 12px; border-radius: 8px; font-weight: 600; font-size: 13px; color: var(--text-2);\n}\n.seg button:hover { color: var(--text); background: var(--bg-3); }\n.seg button.on { background: var(--bg-4); color: var(--text); box-shadow: var(--shadow-sm); }\n.root[data-theme="light"] .seg button.on { background: var(--bg); }\n.seg button:focus-visible { outline: 2px solid var(--accent); }\n.seg.full { display: flex; }\n.seg.full button { flex: 1; justify-content: center; }\n\n.chips { display: flex; flex-wrap: wrap; gap: 6px; }\n.chip {\n  all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;\n  height: 30px; padding: 0 11px; border-radius: 99px; border: 1px solid var(--line-strong);\n  font-size: 13px; font-weight: 500; color: var(--text-2); transition: all 0.12s;\n}\n.chip:hover { color: var(--text); border-color: var(--text-3); }\n.chip.on { background: var(--accent-soft); border-color: var(--accent); color: var(--text); }\n.chip.on.neg { background: var(--danger-soft); border-color: var(--danger); }\n.chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n\n.switch { display: flex; align-items: flex-start; gap: 12px; cursor: pointer; padding: 4px 0; }\n.switch .track {\n  position: relative; flex: none; width: 38px; height: 22px; border-radius: 99px; margin-top: 1px;\n  background: var(--bg-4); transition: background 0.15s;\n}\n.switch .track::after {\n  content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;\n  background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform 0.15s;\n}\n.switch.on .track { background: var(--accent); }\n.switch.on .track::after { transform: translateX(16px); }\n.switch input { position: absolute; opacity: 0; pointer-events: none; }\n.switch .text { display: flex; flex-direction: column; gap: 2px; }\n.switch .text b { font-weight: 600; font-size: 14px; }\n.switch:focus-within .track { box-shadow: 0 0 0 3px var(--accent-soft); }\n\n.check {\n  appearance: none; -webkit-appearance: none; flex: none; width: 18px; height: 18px; margin: 0; border-radius: 5px;\n  border: 2px solid var(--text-3); display: grid; place-items: center; cursor: pointer; transition: all 0.1s;\n}\n.check:checked { background: var(--accent); border-color: var(--accent); }\n.check:checked::after {\n  content: ""; width: 9px; height: 5px; border: 2px solid #fff; border-top: 0; border-right: 0;\n  transform: translateY(-1px) rotate(-45deg);\n}\n.check:indeterminate { background: var(--accent); border-color: var(--accent); }\n.check:indeterminate::after { content: ""; width: 8px; height: 2px; background: #fff; border-radius: 2px; }\n\n.section { display: flex; flex-direction: column; gap: 12px; }\n.section-head { display: flex; align-items: center; gap: 8px; min-height: 26px; }\n.section-head h3 {\n  margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-3);\n}\n.section-head .toggle { all: unset; cursor: pointer; display: flex; align-items: center; gap: 8px; }\n.section-head .toggle .icon { color: var(--text-3); transition: transform 0.15s; }\n.section-head .toggle.closed .icon { transform: rotate(-90deg); }\n\n.card {\n  background: var(--bg-2); border: 1px solid var(--line); border-radius: 12px; padding: 14px;\n}\n.card.flat { padding: 0; overflow: hidden; }\n.stack { display: flex; flex-direction: column; gap: 14px; }\n.stack.tight { gap: 8px; }\n\n.pill {\n  display: inline-flex; align-items: center; gap: 6px; height: 22px; padding: 0 9px; border-radius: 99px;\n  font-size: 12px; font-weight: 700; background: var(--bg-3); color: var(--text-2); white-space: nowrap;\n}\n.pill.accent { background: var(--accent-soft); color: var(--accent-text); }\n.pill.success { background: var(--success-soft); color: var(--success-text); }\n.pill.warn { background: var(--warn-soft); color: var(--warn-text); }\n.pill.danger { background: var(--danger-soft); color: var(--danger-text); }\n.dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; flex: none; }\n.dot.pulse { animation: pulse 1.4s ease-in-out infinite; }\n@keyframes pulse { 50% { opacity: 0.35; } }\n\n.avatar {\n  width: 32px; height: 32px; border-radius: 50%; flex: none; overflow: hidden; display: grid; place-items: center;\n  background: var(--bg-4); color: var(--text-2); font-size: 12px; font-weight: 700;\n}\n.avatar.square { border-radius: 10px; }\n.avatar.sm { width: 26px; height: 26px; font-size: 11px; }\n.avatar.lg { width: 44px; height: 44px; font-size: 15px; }\n.avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }\n\n.banner { display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; border-radius: 12px; border: 1px solid; }\n.banner .icon { margin-top: 1px; }\n.banner > div { flex: 1; min-width: 0; }\n.banner b { display: block; margin-bottom: 2px; }\n.banner.warn { background: var(--warn-soft); border-color: color-mix(in srgb, var(--warn) 35%, transparent); color: var(--warn-text); }\n.banner.info { background: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 35%, transparent); color: var(--accent-text); }\n.banner.danger { background: var(--danger-soft); border-color: color-mix(in srgb, var(--danger) 35%, transparent); color: var(--danger-text); }\n.banner .hint { color: inherit; opacity: 0.85; }\n\n.empty {\n  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px;\n  padding: 28px 16px; color: var(--text-3);\n}\n.empty .icon { width: 30px; height: 30px; opacity: 0.6; }\n\n.spinner {\n  width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--bg-4); border-top-color: var(--accent);\n  animation: spin 0.7s linear infinite; flex: none;\n}\n@keyframes spin { to { transform: rotate(360deg); } }\n\n/* ---- target ---------------------------------------------------------------- */\n\n.current {\n  display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 12px;\n  background: var(--bg-2); border: 1px solid var(--line);\n}\n.current .meta { min-width: 0; flex: 1; }\n.current .meta b { display: block; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.current .meta span { font-size: 13px; color: var(--text-3); }\n\n.list { max-height: 280px; }\n.list-toolbar { display: flex; gap: 6px; padding: 8px; border-bottom: 1px solid var(--line); flex-wrap: wrap; align-items: center; }\n.list-toolbar .input-wrap { flex: 1; min-width: 160px; }\n.list-toolbar .input { height: 32px; }\n.list-row {\n  display: flex; align-items: center; gap: 11px; padding: 7px 12px; cursor: pointer; min-height: 46px;\n  border-bottom: 1px solid var(--line);\n}\n.list-row:last-child { border-bottom: 0; }\n.list-row:hover { background: var(--bg-3); }\n.list-row.on { background: var(--accent-soft); }\n.list-row .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }\n.list-row .sub { font-size: 12px; color: var(--text-3); }\n.list-row .num { font-variant-numeric: tabular-nums; font-size: 12.5px; font-weight: 700; color: var(--text-2); }\n.list-row.sub-row { min-height: 38px; padding-left: 30px; }\n.list-row.off .name { color: var(--text-3); text-decoration: line-through; }\n.list-group {\n  display: flex; align-items: center; gap: 11px; padding: 10px 12px 6px; cursor: pointer;\n  font-size: 11.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--text-3);\n}\n.icon.rot { transform: rotate(-90deg); }\n.list-foot { padding: 7px 12px; font-size: 12px; color: var(--text-3); border-top: 1px solid var(--line); display: flex; gap: 8px; align-items: center; }\n\n.presets {\n  display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px 10px;\n  border-radius: 12px; background: var(--bg-2); border: 1px solid var(--line);\n}\n.presets > .label { display: inline-flex; align-items: center; gap: 6px; margin-right: 4px; }\n.preset-chip {\n  display: inline-flex; align-items: center; height: 30px; border-radius: 99px; overflow: hidden;\n  background: var(--accent-soft); border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);\n}\n.preset-chip button {\n  all: unset; box-sizing: border-box; cursor: pointer; height: 100%; display: inline-flex; align-items: center;\n  padding: 0 4px 0 12px; font-size: 13px; font-weight: 600; color: var(--text);\n}\n.preset-chip button:hover { color: var(--accent-text); }\n.preset-chip button[disabled] { opacity: 0.5; pointer-events: none; }\n.preset-chip button.x { padding: 0 9px 0 6px; color: var(--text-3); }\n.preset-chip button.x:hover { color: var(--danger-text); }\n.preset-chip button:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }\n.input.sm { height: 30px; width: 190px; }\n\n.mode-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }\n.root.narrow .mode-cards { grid-template-columns: minmax(0, 1fr); }\n.mode-card {\n  all: unset; box-sizing: border-box; cursor: pointer; display: flex; gap: 11px; align-items: flex-start;\n  padding: 12px 13px; border-radius: 12px; border: 1px solid var(--line-strong); background: var(--bg-2);\n}\n.mode-card:hover { border-color: var(--text-3); }\n.mode-card.on { border-color: var(--accent); background: var(--accent-soft); }\n.mode-card.on > .icon { color: var(--accent); }\n.mode-card b { display: block; font-size: 14px; }\n.mode-card span { font-size: 12.5px; color: var(--text-3); }\n.mode-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n.mode-card > div { flex: 1; min-width: 0; }\n.mode-card:disabled { cursor: default; opacity: 0.6; }\n.mode-card b .pill { margin-left: 6px; vertical-align: 1px; }\n.mode-cards.cats { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }\n.root.narrow .mode-cards.cats { grid-template-columns: minmax(0, 1fr); }\n.mode-card .tick {\n  flex: 0 0 auto; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 6px;\n  border: 1.5px solid var(--line-strong); color: transparent;\n}\n.mode-card .tick.on { background: var(--accent); border-color: var(--accent); color: #fff; }\n.pill.tiny { font-size: 10.5px; padding: 1px 6px; text-transform: uppercase; letter-spacing: .03em; }\n\n/* ---- run dashboard ------------------------------------------------------------- */\n\n.hero { display: flex; flex-direction: column; gap: 12px; }\n.hero-top { display: flex; align-items: flex-end; gap: 14px; }\n.hero-pct { font-size: 40px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; font-variant-numeric: tabular-nums; }\n.hero-sub { color: var(--text-2); font-size: 13px; padding-bottom: 4px; }\n.progress { height: 10px; border-radius: 99px; background: var(--bg-3); overflow: hidden; position: relative; }\n.progress > i {\n  display: block; height: 100%; border-radius: inherit; transition: width 0.4s ease;\n  background: linear-gradient(90deg, var(--accent) 0%, #8b93ff 100%);\n}\n.progress.danger > i { background: linear-gradient(90deg, #e5484d 0%, #ff7b6b 100%); }\n.progress.indeterminate > i { width: 35% !important; animation: indet 1.3s ease-in-out infinite; }\n.progress.paused > i { background: var(--warn); animation: none; }\n.progress.sm { height: 6px; }\n@keyframes indet { 0% { transform: translateX(-100%); } 100% { transform: translateX(290%); } }\n\n.stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 10px; }\n.stat { padding: 11px 13px; border-radius: 12px; background: var(--bg-2); border: 1px solid var(--line); min-width: 0; }\n.stat span { display: block; font-size: 11.5px; font-weight: 700; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.04em; }\n.stat b { display: block; margin-top: 3px; font-size: 20px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.stat.success b { color: var(--success-text); }\n.stat.danger b { color: var(--danger-text); }\n\n.two-col { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 14px; }\n.root.narrow .two-col { grid-template-columns: minmax(0, 1fr); }\n\n.job { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-bottom: 1px solid var(--line); }\n.job:last-child { border-bottom: 0; }\n.job .row b { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; font-size: 13.5px; }\n.job .nums { font-size: 12px; color: var(--text-3); font-variant-numeric: tabular-nums; }\n.job.running { background: var(--accent-soft); }\n\n.feed-item { display: flex; gap: 10px; padding: 9px 12px; border-bottom: 1px solid var(--line); animation: feed-in 0.25s ease-out; }\n.feed-item:last-child { border-bottom: 0; }\n@keyframes feed-in { from { opacity: 0; transform: translateY(-4px); } }\n.feed-item .body { min-width: 0; flex: 1; }\n.feed-item .where { font-size: 12px; color: var(--text-3); display: flex; gap: 6px; }\n.feed-item .text { font-size: 13.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.feed-item .text.strike { text-decoration: line-through; text-decoration-color: var(--danger); color: var(--text-2); }\n.feed-item .icon { margin-top: 2px; }\n\n.panel-title { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--line); font-weight: 700; font-size: 13px; }\n.panel-title .pill { margin-left: auto; }\n.panel-body { max-height: 300px; }\n\n/* ---- footer run bar -------------------------------------------------------------- */\n\n.runbar { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }\n.runbar .progress { flex: 1; min-width: 60px; }\n.runbar .txt { font-size: 13px; color: var(--text-2); white-space: nowrap; font-variant-numeric: tabular-nums; }\n\n/* ---- results / archive / logs ------------------------------------------------------ */\n\n.msg-row { display: flex; gap: 11px; align-items: flex-start; padding: 9px 12px; border-bottom: 1px solid var(--line); }\n.msg-row:last-child { border-bottom: 0; }\n.msg-row:hover { background: var(--bg-3); }\n.msg-row.off { opacity: 0.5; }\n.msg-row .check { margin-top: 2px; }\n.msg-row .body { flex: 1; min-width: 0; }\n.msg-row .top { display: flex; gap: 8px; font-size: 12px; color: var(--text-3); }\n.msg-row .top b { color: var(--text-2); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.msg-row .text { white-space: pre-wrap; word-break: break-word; font-size: 13.5px; max-height: 4.4em; overflow: hidden; }\n.msg-row .att { font-size: 12px; color: var(--accent-text); margin-top: 2px; }\na.att { display: inline-flex; gap: 4px; align-items: center; text-decoration: none; }\na.att:hover { text-decoration: underline; }\n.msg-row .avatar { flex: 0 0 auto; }\n.msg-row > .icon { flex: 0 0 auto; margin-top: 2px; }\n.root.privacy .msg-row .avatar img { filter: blur(6px); }\n\n.log { font-family: var(--mono); font-size: 12.5px; }\n.log-row { display: flex; gap: 10px; padding: 4px 12px; border-bottom: 1px solid var(--line); line-height: 1.5; }\n.log-row time { color: var(--text-3); flex: none; }\n.log-row .lvl { flex: none; width: 8px; height: 8px; border-radius: 50%; margin-top: 6px; }\n.log-row.debug { color: var(--text-2); }\n.log-row.debug .lvl { background: var(--text-3); }\n.log-row.info .lvl { background: var(--accent); }\n.log-row.success { color: var(--success-text); }\n.log-row.success .lvl { background: var(--success); }\n.log-row.warn { color: var(--warn-text); }\n.log-row.warn .lvl { background: var(--warn); }\n.log-row.error { color: var(--danger-text); }\n.log-row.error .lvl { background: var(--danger); }\n.log-row span { word-break: break-word; }\n\n.table { width: 100%; border-collapse: collapse; font-size: 13.5px; }\n.table th {\n  position: sticky; top: 0; z-index: 1; background: var(--bg-2); text-align: left; font-size: 11.5px; font-weight: 700;\n  text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-3); padding: 9px 10px; border-bottom: 1px solid var(--line);\n}\n.table td { padding: 8px 10px; border-bottom: 1px solid var(--line); vertical-align: middle; }\n.table tr:hover td { background: var(--bg-3); }\n.table td.num, .table th.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.table .name { max-width: 0; width: 100%; }\n.table .name > div { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.table .muted { color: var(--text-3); font-size: 12px; }\n\n.steps { margin: 0; padding-left: 20px; color: var(--text-2); display: flex; flex-direction: column; gap: 4px; }\n.picker {\n  display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 26px 16px; text-align: center;\n  border: 2px dashed var(--line-strong); border-radius: 14px; background: var(--bg-2);\n}\n.picker .big { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }\n\n.kv { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; font-size: 13px; }\n.kv dt { color: var(--text-3); }\n.kv dd { margin: 0; }\n\n/* ---- range ---------------------------------------------------------------------- */\n\n.range { display: flex; align-items: center; gap: 12px; }\n.range input[type="range"] { flex: 1; accent-color: var(--accent); }\n.range output { width: 70px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; font-size: 13px; }\n\n/* ---- overlays ---------------------------------------------------------------------- */\n\n.overlay {\n  position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; padding: 16px;\n  background: var(--overlay); backdrop-filter: blur(3px); animation: fade 0.12s ease-out;\n}\n@keyframes fade { from { opacity: 0; } }\n.dialog {\n  width: min(460px, 100%); background: var(--bg); border-radius: 16px; box-shadow: var(--shadow); padding: 20px;\n  display: flex; flex-direction: column; gap: 14px; animation: win-in 0.16s ease-out;\n}\n.dialog h2 { margin: 0; font-size: 18px; display: flex; align-items: center; gap: 10px; }\n.dialog .danger-icon { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--danger-soft); color: var(--danger); }\n.dialog p { margin: 0; color: var(--text-2); }\n.dialog .big-num { font-size: 15px; color: var(--text); font-weight: 600; }\n\n.toasts { position: fixed; right: 20px; bottom: 20px; z-index: 2147483600; display: flex; flex-direction: column; gap: 8px; align-items: flex-end; pointer-events: none; }\n.toast {\n  pointer-events: auto; display: flex; align-items: center; gap: 10px; max-width: 360px; padding: 10px 14px;\n  border-radius: 12px; background: var(--bg); box-shadow: var(--shadow); font-weight: 500; cursor: pointer;\n  animation: toast-in 0.2s ease-out; border-left: 4px solid var(--accent);\n}\n.toast.success { border-left-color: var(--success); }\n.toast.warn { border-left-color: var(--warn); }\n.toast.error { border-left-color: var(--danger); }\n@keyframes toast-in { from { opacity: 0; transform: translateX(12px); } }\n\n.fab {\n  all: unset; box-sizing: border-box; cursor: pointer; position: fixed; right: 22px; bottom: 92px; z-index: 2147482999;\n  width: 48px; height: 48px; border-radius: 16px; display: grid; place-items: center; color: #fff;\n  background: linear-gradient(45deg, #feda75 0%, #fa7e1e 25%, #d62976 55%, #962fbf 80%, #4f5bd5 100%);\n  box-shadow: 0 10px 28px rgba(214, 41, 118, 0.45), inset 0 1px 0 rgba(255,255,255,.25);\n  transition: transform 0.15s;\n}\n.fab:hover { transform: translateY(-2px) scale(1.04); }\n.fab .ring { position: absolute; inset: -4px; }\n.fab .ring circle { fill: none; stroke-width: 3; }\n\n/* ---- privacy -------------------------------------------------------------------------- */\n\n.root.privacy .priv { filter: blur(6px); transition: filter 0.15s; }\n.root.privacy .priv:hover { filter: none; }\n\n.muted { color: var(--text-3); }\n.small { font-size: 12.5px; }\n.nowrap { white-space: nowrap; }\n.tabular { font-variant-numeric: tabular-nums; }\n.grow { flex: 1; min-width: 0; }\n.ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.link { all: unset; cursor: pointer; color: var(--accent-text); font-weight: 600; }\n.link:hover { text-decoration: underline; }\nhr.sep { border: 0; border-top: 1px solid var(--line); margin: 4px 0; }\nkbd {\n  font-family: var(--mono); font-size: 12px; padding: 2px 7px; border-radius: 6px;\n  background: var(--bg-3); border: 1px solid var(--line-strong); border-bottom-width: 2px;\n}\n\n/* ---- charts (single series: thin columns, 2px gaps, recessive axes) ---------------- */\n\n.chart { margin: 0; }\n.chart-plot { position: relative; margin: 20px 4px 0 44px; }\n.chart-grid { position: absolute; left: 0; right: 0; height: 0; border-top: 1px solid var(--line); pointer-events: none; }\n.chart-grid span {\n  position: absolute; right: calc(100% + 8px); top: 0; transform: translateY(-50%);\n  font-size: 11px; color: var(--text-3); font-variant-numeric: tabular-nums; white-space: nowrap;\n}\n.chart-cols { position: absolute; inset: 0; display: flex; align-items: flex-end; gap: 2px; }\n.chart-cols .col {\n  all: unset; position: relative; flex: 1; min-width: 0; height: 100%;\n  display: flex; align-items: flex-end; justify-content: center;\n}\n.chart-cols .col i {\n  display: block; width: 100%; max-width: 24px; background: var(--accent);\n  border-radius: 4px 4px 0 0; transition: background 0.12s;\n}\n.chart-cols .col.on i { background: #8b93ff; }\n.chart-cols .col:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; border-radius: 4px; }\n.chart-cols .col em {\n  position: absolute; font-style: normal; font-size: 11px; font-weight: 700; color: var(--text-2);\n  white-space: nowrap; font-variant-numeric: tabular-nums;\n}\n.chart-tip {\n  position: absolute; top: 4px; transform: translateX(-50%); z-index: 3; pointer-events: none;\n  display: flex; flex-direction: column; padding: 6px 10px; border-radius: 8px; white-space: nowrap;\n  background: var(--bg); border: 1px solid var(--line-strong); box-shadow: var(--shadow-sm);\n  font-size: 12px; color: var(--text-2);\n}\n.chart-tip b { font-size: 14px; color: var(--text); font-variant-numeric: tabular-nums; }\n.chart-x { display: flex; gap: 2px; margin: 6px 4px 0 44px; }\n.chart-x span { flex: 1; min-width: 0; text-align: center; white-space: nowrap; font-size: 11px; color: var(--text-3); }\n\n.rank { display: flex; flex-direction: column; gap: 8px; }\n.rank-row { display: grid; grid-template-columns: minmax(0, 220px) minmax(0, 1fr) auto; gap: 12px; align-items: center; min-height: 32px; }\n.root.narrow .rank-row { grid-template-columns: minmax(0, 130px) minmax(0, 1fr) auto; }\n.rank-label { display: flex; flex-direction: column; min-width: 0; font-size: 13.5px; font-weight: 500; }\n.rank-label .icon { display: inline-block; vertical-align: -3px; margin-right: 6px; }\n.rank-bar { display: flex; align-items: center; gap: 8px; min-width: 0; }\n.rank-bar i { display: block; height: 12px; min-width: 2px; background: var(--accent); border-radius: 0 4px 4px 0; }\n.rank-bar span { font-size: 12.5px; font-weight: 700; color: var(--text-2); font-variant-numeric: tabular-nums; white-space: nowrap; }\n\n.word {\n  display: inline-flex; align-items: center; gap: 7px; height: 30px; padding: 0 4px 0 12px;\n  border-radius: 99px; background: var(--bg-3); font-weight: 600; font-size: 13.5px;\n}\n.word b { font-size: 11.5px; padding: 2px 7px; border-radius: 99px; background: var(--bg); color: var(--text-2); font-variant-numeric: tabular-nums; }\n\n/* ---- automatic rules ---------------------------------------------------------------- */\n\n.rule { display: flex; flex-direction: column; gap: 10px; }\n.rule.off { opacity: 0.6; }\n.rule .switch { padding: 0; }\n.rule-meta { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 12.5px; color: var(--text-3); }\n.rule-meta span { display: inline-flex; align-items: center; gap: 6px; }\n';

  // src/main.tsx
  function boot(setHost) {
    initState();
    const host = document.createElement("div");
    host.id = "uninstagram";
    setHost(host);
    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = styles_default;
    const mount = document.createElement("div");
    shadow.append(style, mount);
    document.body.appendChild(host);
    stopBubblingFrom(host);
    J(/* @__PURE__ */ a4(App, {}), mount);
    setInterval(() => {
      if (!host.isConnected) document.body.appendChild(host);
    }, 2e3);
    injectGlobalStyle(DM_CSS);
    watchInstagramTheme((light) => ui.igLight.value = light);
    window.addEventListener("keydown", (e4) => {
      if (!isShortcut(e4)) return;
      e4.preventDefault();
      e4.stopPropagation();
      toggleWindow();
    }, true);
    initInstagram();
    startScheduler();
    log("info", "log.ready", { brand: BRAND, version: VERSION, shortcut: SHORTCUT_LABEL });
    console.info(
      `%c ${APP_NAME} %c by ${AUTHOR} %c v${VERSION} · ${REPO_URL}`,
      "background:linear-gradient(45deg,#fa7e1e,#d62976,#962fbf);color:#fff;font-weight:700;border-radius:4px 0 0 4px;padding:2px 4px",
      "background:#262626;color:#fff;border-radius:0 4px 4px 0;padding:2px 4px",
      "color:#8e8e8e"
    );
  }
  var flag2 = window;
  if (!flag2.__uninstagram) {
    flag2.__uninstagram = true;
    initStorage();
    let host = null;
    shieldEventsFrom((e4) => !!host && e4.composedPath().includes(host));
    const start = () => boot((el) => host = el);
    if (document.body) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  }
})();
