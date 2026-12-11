import { render } from 'preact';
import { DM_CSS, injectGlobalStyle, shieldEventsFrom, stopBubblingFrom, watchInstagramTheme } from './platform/igDom';
import { initStorage } from './platform/storage';
import { App, toggleWindow } from './ui/App';
import { APP_NAME, AUTHOR, BRAND, isShortcut, REPO_URL, SHORTCUT_LABEL, VERSION } from './ui/constants';
import { startScheduler } from './ui/auto';
import { initInstagram, log } from './ui/controller';
import * as S from './ui/state';
import css from './ui/styles.css';

function boot(setHost: (el: HTMLElement) => void) {
  S.initState();

  const host = document.createElement('div');
  host.id = 'uninstagram';
  setHost(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = css;
  const mount = document.createElement('div');
  shadow.append(style, mount);
  document.body.appendChild(host);
  stopBubblingFrom(host);
  render(<App />, mount);

  // Instagram occasionally re-renders <body> children; make sure we stay attached.
  setInterval(() => {
    if (!host.isConnected) document.body.appendChild(host);
  }, 2000);

  injectGlobalStyle(DM_CSS);
  watchInstagramTheme(light => (S.ui.igLight.value = light));

  window.addEventListener('keydown', e => {
    if (!isShortcut(e)) return;
    e.preventDefault();
    e.stopPropagation();
    toggleWindow();
  }, true);

  initInstagram();
  startScheduler();
  log('info', 'log.ready', { brand: BRAND, version: VERSION, shortcut: SHORTCUT_LABEL });
  console.info(
    `%c ${APP_NAME} %c by ${AUTHOR} %c v${VERSION} · ${REPO_URL}`,
    'background:linear-gradient(45deg,#fa7e1e,#d62976,#962fbf);color:#fff;font-weight:700;border-radius:4px 0 0 4px;padding:2px 4px',
    'background:#262626;color:#fff;border-radius:0 4px 4px 0;padding:2px 4px',
    'color:#8e8e8e',
  );
}

const flag = window as unknown as { __uninstagram?: boolean };

if (!flag.__uninstagram) {
  flag.__uninstagram = true;
  // Runs at document-start, before Instagram's scripts: grab storage and the native fetch first.
  initStorage();

  let host: HTMLElement | null = null;
  shieldEventsFrom(e => !!host && e.composedPath().includes(host));

  const start = () => boot(el => (host = el));
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
}
