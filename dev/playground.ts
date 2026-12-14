/**
 * Playground: a fake instagram.com to try the userscript locally, with no account.
 * Mocks the API in memory (dev/fakeInstagram.ts) and mimics the bits of DOM the
 * script uses (the direct messages conversation), plus Instagram's global handlers.
 */

import { strToU8, zipSync } from 'fflate';
import type { FakeMessage, UnsendResult } from './fakeDirect';
import { codeOf, createFakeInstagram, viewerScript } from './fakeInstagram';
import { mountMessenger, type FakeMessenger } from './fakeMessenger';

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
  pageViewer: params.get('viewer') !== 'none',
  // ?dm=down: the messenger's operations are refused, the script falls back on clicking in the page.
  // ?dm=limit, refuse, keep, blocked…: what the 6th unsend and the next ones answer (?dmat=N to change when).
  direct: params.get('dm') === 'down' ? 'down' : { onUnsend: unsendScript('dm') },
});
const screenResult = unsendScript('screen');

function unsendScript(param: 'dm' | 'screen') {
  const result = params.get(param) as UnsendResult | null;
  const from = Number(params.get('dmat') ?? 6);
  let n = 0;
  return () => (result && ++n >= from ? result : 'ok');
}

// The session cookies the script reads (sessionid itself is HttpOnly on the real site).
document.cookie = `ds_user_id=${fake.state.me.pk}; path=/`;
document.cookie = 'csrftoken=playgroundCsrfToken; path=/';

// Route same-origin API calls to the fake server, before the userscript captures fetch.
const realFetch = window.fetch.bind(window);
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, location.origin);
  const ours = url.origin === location.origin && /^\/(api\/|async\/|your_activity\/|$)/.test(url.pathname) && init !== undefined;
  return ours ? fake.fetch(input, init) : realFetch(input, init);
};

// Pictures of Instagram's servers are drawn locally: the playground never touches the network.
const imageSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!;
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  ...imageSrc,
  set(this: HTMLImageElement, url: string) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#f7b267"/><circle cx="20" cy="16" r="7" fill="#fff"/><path d="M6 40a14 14 0 0 1 28 0" fill="#fff"/></svg>';
    imageSrc.set!.call(this, /\.cdninstagram\.com\//.test(url) ? `data:image/svg+xml,${encodeURIComponent(svg)}` : url);
  },
});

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

// ---- direct messages (the page itself: dev/fakeMessenger.ts) --------------------------------

const direct = fake.state.direct;
const isMine = (m: FakeMessage) => m.senderId === fake.state.me.pk;
let messenger: FakeMessenger | null = null;

// Like the real page: what is unsent elsewhere, by the script for instance, leaves the screen.
let drawn = '';
setInterval(() => {
  const now = direct.threads.map(t => t.messages.length).join();
  if (now !== drawn) messenger?.refresh();
  drawn = now;
}, 400);

function renderConversation(main: HTMLElement, threadId: string) {
  const thread = direct.threads.find(t => t.key === threadId);
  if (!thread) {
    main.innerHTML = '<div class="empty">Conversation introuvable</div>';
    return;
  }
  messenger = mountMessenger(main, thread, {
    me: fake.state.me,
    // ?screen=refuse: what is unsent by clicking comes back, from the Nth one (?dmat=N).
    unsend: () => screenResult() === 'ok',
    unsendMs: Number(params.get('slow') ?? 400),
    // ?delta=ms: an unsent message shows up again for that long, like on the real page.
    deltaMs: params.has('delta') ? Number(params.get('delta')) : undefined,
    react: (params.get('react') ?? 'full') as 'full' | 'none' | 'vague',
    openAt: params.has('open') ? Number(params.get('open')) : undefined,
  });
  Object.assign(window, { messenger });
}

// ---- page shell ------------------------------------------------------------------------------

function render() {
  const app = document.getElementById('app')!;
  const main = app.querySelector<HTMLElement>('main')!;
  messenger?.close();
  messenger = null;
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
    `messages (à moi) : ${direct.threads.map(t => `${t.users[0].username} ${t.messages.filter(isMine).length}/${t.messages.length}`).join(', ')}`,
    `publications : ${st.own.length - st.archived.size - st.deletedPosts.size} (archivées : ${st.archived.size}, supprimées : ${st.deletedPosts.size})`, '', ...st.log.slice(-8),
  ].join('\n');
}

function alertDev(text: string) {
  const el = document.getElementById('dev-alerts');
  if (el) el.textContent = `⚠ ${text} (${new Date().toLocaleTimeString()})`;
}

// The block every signed-in page carries: name and picture of the account.
if (params.get('viewer') !== 'none') document.documentElement.insertAdjacentHTML('beforeend', viewerScript(fake.state.me));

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
