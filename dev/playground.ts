/**
 * Playground: a fake instagram.com to try the userscript locally, with no account.
 * Mocks the API in memory (dev/fakeInstagram.ts) and mimics the bits of DOM the
 * script uses (the direct messages conversation), plus Instagram's global handlers.
 */

import { strToU8, zipSync } from 'fflate';
import { codeOf, createFakeInstagram } from './fakeInstagram';

const params = new URLSearchParams(location.search);
const fake = createFakeInstagram({
  latency: Number(params.get('latency') ?? 40),
  rateLimitEvery: Number(params.get('rl') ?? 17),
  flakyEvery: Number(params.get('flaky') ?? 4),
  uncertainEvery: Number(params.get('uncertain') ?? 3),
  blockAfter: Number(params.get('block') ?? 0),
  // Like many real accounts: the profile routes answer 429 for good. ?profiles=ok to let them through.
  profileRoutes: params.get('profiles') === 'ok' ? 'ok' : 'throttled',
  accountForm: (params.get('account') ?? 'ok') as 'ok' | 'throttled' | 'silent' | 'loggedOut',
});

// The session cookies the script reads (sessionid itself is HttpOnly on the real site).
document.cookie = `ds_user_id=${fake.state.me.pk}; path=/`;
document.cookie = 'csrftoken=playgroundCsrfToken; path=/';

// Route same-origin API calls to the fake server, before the userscript captures fetch.
const realFetch = window.fetch.bind(window);
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, location.origin);
  const ours = url.origin === location.origin && /^\/(api\/|async\/|your_activity\/)/.test(url.pathname);
  return ours ? fake.fetch(input, init) : realFetch(input, init);
};

// ---- sample data export -------------------------------------------------------------------

/** Instagram writes UTF-8 bytes as separate \u00XX characters: reproduce that. */
const mojibake = (s: string) => String.fromCharCode(...new TextEncoder().encode(s));

function makeSampleExport(): File {
  const files: Record<string, Uint8Array> = {};
  const put = (path: string, data: unknown) => (files[`instagram-moi.demo-2026-12-01/${path}`] = strToU8(JSON.stringify(data, null, 1)));
  const ts = (daysAgo: number) => Math.floor((Date.now() - daysAgo * 86_400_000) / 1000);
  const st = fake.state;

  put('personal_information/personal_information/personal_information.json', {
    profile_user: [{ string_map_data: { Username: { value: st.me.username }, Name: { value: mojibake('Moi Démo') } } }],
  });
  // Every post liked, plus older ones "Your activity" no longer shows.
  const liked = [...st.likes.map(l => ({ code: l.code, owner: l.owner, at: Math.floor(l.likedAt / 1000) })),
    ...Array.from({ length: 30 }, (_, i) => ({ code: codeOf((3_500_000_000_000_000_000n + BigInt(i * 997)).toString()), owner: 'ancien.compte', at: ts(900 + i * 20) }))];
  put('your_instagram_activity/likes/liked_posts.json', {
    likes_media_likes: liked.map(l => ({ title: l.owner, string_list_data: [{ href: `https://www.instagram.com/p/${l.code}/`, value: '👍', timestamp: l.at }] })),
  });
  put('your_instagram_activity/saved/saved_posts.json', {
    saved_saved_media: st.posts.filter(p => st.saved.has(p.pk)).map((p, i) => ({
      title: p.owner.username, string_map_data: { 'Saved on': { href: `https://www.instagram.com/p/${p.code}/`, timestamp: ts(i * 11 + 3) } },
    })),
  });
  put('connections/followers_and_following/following.json', {
    relationships_following: st.users.filter(u => st.following.has(u.pk)).map((u, i) => ({
      title: u.username, string_list_data: [{ href: `https://www.instagram.com/_u/${u.username}`, timestamp: ts(i * 60 + 10) }],
    })),
  });
  put('connections/followers_and_following/followers_1.json', st.users.filter(u => st.followers.has(u.pk)).map((u, i) => ({
    title: '', media_list_data: [], string_list_data: [{ href: `https://www.instagram.com/${u.username}`, value: u.username, timestamp: ts(i * 50 + 5) }],
  })));
  put('your_instagram_activity/comments/post_comments_1.json', st.comments.filter(c => c.mine).map(c => ({
    media_list_data: [], string_map_data: { Comment: { value: mojibake(c.text) }, 'Media Owner': { value: c.owner }, Time: { timestamp: Math.floor(c.time / 1000) } },
  })));
  const threads = [['tom_travel', 'Tom'], ['lea.photo', 'Léa'], ['ju.lie', 'Julie']];
  threads.forEach(([handle, name], t) => {
    const messages = Array.from({ length: 40 + t * 25 }, (_, i) => ({
      sender_name: mojibake(i % 3 === 0 ? name : 'Moi Démo'),
      timestamp_ms: Date.now() - (i * 13 + t) * 3_600_000,
      content: mojibake(['salut ça va ?', 'grave 😂', 'on se voit demain ?', 'regarde ce reel', 'trop bien', 'ok ça marche 👍'][i % 6]),
      ...(i % 7 === 0 ? { share: { link: 'https://www.instagram.com/reel/C0ffee12345/' } } : {}),
    }));
    put(`your_instagram_activity/messages/inbox/${handle.replace(/\W/g, '')}_${1000 + t}/message_1.json`, {
      participants: [{ name: mojibake(name) }, { name: mojibake('Moi Démo') }], messages, title: mojibake(name), thread_path: `inbox/${handle}_${1000 + t}`,
    });
  });
  return new File([zipSync(files)], 'instagram-moi.demo-2026-12-01.zip', { type: 'application/zip' });
}

Object.assign(window, { fake, makeSampleExport });

// ---- direct messages (DOM shaped like Instagram's) ----------------------------------------

interface Dm { id: number; mine: boolean; text: string }
const conversations = new Map<string, { name: string; messages: Dm[]; older: number }>();
let dmSeq = 0;
for (const [id, name, count] of [['1001', 'tom_travel', 45], ['1002', 'lea.photo', 12]] as const) {
  const messages: Dm[] = Array.from({ length: count }, (_, i) => ({
    id: ++dmSeq, mine: i % 3 !== 0, text: ['salut !', 'tu fais quoi ce soir ?', 'mdr', 'regarde ça', 'ok', 'à plus 👋'][i % 6],
  }));
  conversations.set(id, { name, messages, older: Math.floor(count * 0.6) });
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function rowHtml(m: Dm) {
  return `<div class="dm-row" data-dm="${m.id}">
    <div class="dm-line" style="display:flex;justify-content:${m.mine ? 'flex-end' : 'flex-start'}">
      <div role="none" class="bubble ${m.mine ? 'mine' : ''}"><span dir="auto">${esc(m.text)}</span></div>
    </div></div>`;
}

function renderConversation(main: HTMLElement, threadId: string) {
  const conv = conversations.get(threadId);
  if (!conv) {
    main.innerHTML = '<div class="empty">Conversation introuvable</div>';
    return;
  }
  const visible = conv.messages.slice(conv.older);
  main.innerHTML = `
    <div data-pagelet="IGDThreadHeader" class="dm-header"><a href="/${esc(conv.name)}/"><h2><span dir="auto">${esc(conv.name)}</span></h2></a></div>
    <div data-pagelet="IGDMessagesList" class="dm-list">
      <div class="dm-scroll"><div class="dm-rows">${visible.map(rowHtml).join('')}</div></div>
    </div>
    <div class="composer" contenteditable="true" role="textbox">Votre message…</div>`;
  const scroller = main.querySelector<HTMLElement>('.dm-scroll')!;
  const rows = main.querySelector<HTMLElement>('.dm-rows')!;
  scroller.scrollTop = scroller.scrollHeight;
  let loading = false;
  scroller.addEventListener('scroll', () => {
    if (loading || scroller.scrollTop > 40 || conv.older === 0) return;
    loading = true;
    const bar = document.createElement('div');
    bar.setAttribute('role', 'progressbar');
    bar.className = 'progress';
    rows.prepend(bar);
    setTimeout(() => {
      bar.remove();
      const from = Math.max(0, conv.older - 15);
      const older = conv.messages.slice(from, conv.older);
      conv.older = from;
      const before = scroller.scrollHeight;
      rows.insertAdjacentHTML('afterbegin', older.map(rowHtml).join(''));
      scroller.scrollTop += scroller.scrollHeight - before;
      loading = false;
    }, 700);
  });

  // Hovering a message shows its toolbar, like Instagram (React renders it on hover only).
  rows.addEventListener('mouseover', e => {
    const row = (e.target as Element).closest<HTMLElement>('.dm-row');
    if (!row || row.querySelector('.dm-more')) return;
    rows.querySelectorAll('.dm-more').forEach(x => x.remove());
    const m = conv.messages.find(x => x.id === Number(row.dataset.dm));
    row.querySelector('.dm-line')!.insertAdjacentHTML(m?.mine ? 'afterbegin' : 'beforeend',
      `<div class="dm-more" role="button" tabindex="0" aria-label="See more options for message from ${m?.mine ? fake.state.me.username : conv.name}">⋯</div>`);
  });

  main.onclick = e => {
    const target = e.target as HTMLElement;
    const more = target.closest<HTMLElement>('.dm-more');
    if (more) {
      closePopups();
      const row = more.closest<HTMLElement>('.dm-row')!;
      const m = conv.messages.find(x => x.id === Number(row.dataset.dm))!;
      const menu = document.createElement('div');
      menu.setAttribute('role', 'menu');
      menu.className = 'dm-menu';
      menu.innerHTML = `<div role="menuitem" tabindex="0"><span>Forward</span></div><div role="menuitem" tabindex="0"><span>Copy</span></div>`
        + (m.mine ? `<div role="menuitem" tabindex="0" data-unsend="${m.id}"><span>Unsend</span></div>` : '<div role="menuitem" tabindex="0"><span>Report</span></div>');
      document.body.appendChild(menu);
      const r = more.getBoundingClientRect();
      Object.assign(menu.style, { left: `${Math.max(8, r.left - 140)}px`, top: `${r.bottom + 4}px` });
    }
  };
}

function closePopups() {
  document.querySelectorAll('.dm-menu, .dm-dialog-wrap').forEach(x => x.remove());
}

document.addEventListener('click', e => {
  const target = e.target as HTMLElement;
  const item = target.closest<HTMLElement>('[data-unsend]');
  if (item) {
    const id = Number(item.dataset.unsend);
    closePopups();
    const wrap = document.createElement('div');
    wrap.className = 'dm-dialog-wrap';
    wrap.innerHTML = `<div role="dialog" class="dm-dialog"><h3>Unsend message?</h3><p>This will remove the message for everyone.</p>
      <button type="button" data-confirm="${id}">Unsend</button><button type="button" data-cancel>Cancel</button></div>`;
    document.body.appendChild(wrap);
    return;
  }
  const confirm = target.closest<HTMLElement>('[data-confirm]');
  if (confirm) {
    const id = Number(confirm.dataset.confirm);
    setTimeout(() => {
      for (const conv of conversations.values()) {
        const i = conv.messages.findIndex(m => m.id === id);
        if (i >= 0) {
          conv.messages.splice(i, 1);
          if (i < conv.older) conv.older--;
        }
      }
      document.querySelector(`.dm-row[data-dm="${id}"]`)?.remove();
      closePopups();
    }, 250);
    return;
  }
  if (target.closest('[data-cancel]')) closePopups();
  else if (!target.closest('.dm-menu, .dm-more, #uninstagram')) closePopups();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePopups();
});

// ---- page shell ------------------------------------------------------------------------------

function render() {
  const app = document.getElementById('app')!;
  const main = app.querySelector<HTMLElement>('main')!;
  const thread = /^\/direct\/t\/([^/]+)/.exec(location.pathname)?.[1];
  app.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === location.pathname
    || (a.getAttribute('href')!.startsWith('/direct/t/') && location.pathname === a.getAttribute('href'))));
  if (thread) return renderConversation(main, thread);
  main.innerHTML = `<div class="feed"><h1>Accueil</h1><p>Faux Instagram en mémoire pour essayer Uninstagram sans compte.</p>
    <p>Ouvre une conversation à gauche pour tester les messages privés, ou appuie sur <kbd>Alt + Shift + U</kbd>.</p>
    <pre id="dev-state"></pre></div>`;
}

function showState() {
  const el = document.getElementById('dev-state');
  if (!el) return;
  const st = fake.state;
  el.textContent = [
    `commentaires (à moi) : ${st.comments.filter(c => c.mine && !st.deletedComments.has(c.id)).length}`,
    `j’aime : ${st.likes.length}`, `enregistrés : ${st.saved.size}`, `abonnements : ${st.following.size}`, `abonnés : ${st.followers.size}`,
    `publications : ${st.own.length - st.archived.size - st.deletedPosts.size} (archivées : ${st.archived.size}, supprimées : ${st.deletedPosts.size})`, '', ...st.log.slice(-8),
  ].join('\n');
}

function alertDev(text: string) {
  const el = document.getElementById('dev-alerts');
  if (el) el.textContent = `⚠ ${text} (${new Date().toLocaleTimeString()})`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (location.pathname === '/dev/playground.html') history.replaceState(null, '', '/');
  render();
  setInterval(showState, 700);
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest?.('a[data-nav]') as HTMLAnchorElement | null;
    if (!a) return;
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    render();
  });
  document.getElementById('dev-theme')!.onclick = () => {
    const root = document.documentElement;
    const dark = root.classList.toggle('__fb-dark-mode');
    root.classList.toggle('__fb-light-mode', !dark);
  };
  document.getElementById('dev-reset')!.onclick = () => location.reload();
  document.getElementById('dev-export')!.onclick = () => {
    const url = URL.createObjectURL(makeSampleExport());
    const a = Object.assign(document.createElement('a'), { href: url, download: 'instagram-export-exemple.zip' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  // Like Instagram: global shortcuts, paste and drop handlers must never see our window's events.
  window.addEventListener('keydown', e => {
    const active = document.activeElement as HTMLElement | null;
    const editing = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
    if (!editing && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) alertDev(`Instagram a capté la touche « ${e.key} »`);
  });
  document.addEventListener('paste', () => alertDev('Instagram a reçu un collage'));
  window.addEventListener('drop', e => {
    e.preventDefault();
    alertDev('Instagram a reçu un fichier déposé');
  });
  window.addEventListener('dragover', e => e.preventDefault());
});

window.addEventListener('popstate', render);
