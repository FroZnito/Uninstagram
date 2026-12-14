import { useEffect, useRef, useState } from 'preact/hooks';
import { formatDuration } from '../core/util';
import { fmt, t, type I18nKey } from '../i18n';
import {
  buildTargets, deletePreviewSelection, dismissToast, packageMatches, pause, resume, startClean, startPackageClean, stop,
  TYPE_TO_CONFIRM_ABOVE,
} from './controller';
import { accountName, CATEGORY_ICON, categoryLabel, safeImage } from './format';
import * as S from './state';
import { APP_NAME, AUTHOR, BRAND, SHORTCUT_LABEL } from './constants';
import { Icon, type IconName } from './components/Icon';
import { Avatar, Banner, Button, Progress } from './components/primitives';
import { ArchivePage } from './pages/ArchivePage';
import { LogsPage } from './pages/LogsPage';
import { AutoPage } from './pages/AutoPage';
import { PackagePage } from './pages/PackagePage';
import { StatsPage } from './pages/StatsPage';
import { SettingsPage } from './pages/SettingsPage';
import { percentDone, StatusPill, WipePage } from './pages/WipePage';

export function App() {
  const s = S.settings.value;
  const rect = S.ui.rect.value;
  const classes = ['root', rect.w < 680 && 'compact', rect.w < 600 && 'narrow', s.privacy && 'privacy'].filter(Boolean).join(' ');
  return (
    <div class={classes} data-theme={S.isLight.value ? 'light' : 'dark'}>
      {S.ui.open.value && <Window />}
      <Fab />
      <Toasts />
    </div>
  );
}

export const toggleWindow = () => (S.ui.open.value = !S.ui.open.value);

// ---- window shell ------------------------------------------------------------------

const NAV: { tab: S.Tab; icon: IconName; label: string }[] = [
  { tab: 'wipe', icon: 'trash', label: 'nav.wipe' },
  { tab: 'auto', icon: 'clock', label: 'nav.auto' },
  { tab: 'package', icon: 'package', label: 'nav.package' },
  { tab: 'stats', icon: 'chart', label: 'nav.stats' },
  { tab: 'archive', icon: 'archive', label: 'nav.archive' },
  { tab: 'logs', icon: 'log', label: 'nav.logs' },
  { tab: 'settings', icon: 'sliders', label: 'nav.settings' },
];

function startPointerDrag(e: PointerEvent, onMove: (dx: number, dy: number) => void) {
  const el = e.currentTarget as HTMLElement;
  const x0 = e.clientX;
  const y0 = e.clientY;
  el.setPointerCapture(e.pointerId);
  const move = (ev: PointerEvent) => onMove(ev.clientX - x0, ev.clientY - y0);
  const end = () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', end);
    el.removeEventListener('pointercancel', end);
    S.saveRect();
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

function Window() {
  const rect = S.ui.rect.value;
  const tab = S.ui.tab.value;

  useEffect(() => {
    const onResize = () => (S.ui.rect.value = S.clampRect(S.ui.rect.value));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const onHeaderDown = (e: PointerEvent) => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    const start = S.ui.rect.value;
    startPointerDrag(e, (dx, dy) => (S.ui.rect.value = S.clampRect({ ...start, x: start.x + dx, y: start.y + dy })));
  };
  const onResizeDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const start = S.ui.rect.value;
    startPointerDrag(e, (dx, dy) => (S.ui.rect.value = S.clampRect({ ...start, w: start.w + dx, h: start.h + dy })));
  };

  return (
    <div class="win" style={{ left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` }} role="dialog" aria-label={BRAND}>
      <header class="win-header" onPointerDown={onHeaderDown}>
        <div class="logo"><Icon name="trash" size="sm" /></div>
        <div class="win-title">
          <b>{APP_NAME}</b>
          <span>by {AUTHOR} · {t('app.tagline')}</span>
        </div>
        <StatusPill />
        <div class="spacer" />
        <kbd title={t('settings.shortcutDesc')} class="muted" style={{ fontSize: '11px' }}>{SHORTCUT_LABEL}</kbd>
        <Button small variant="ghost" icon="x" title={t('action.close')} aria-label={t('action.close')} onClick={() => (S.ui.open.value = false)} />
      </header>

      <div class="win-body">
        <nav class="nav" aria-label={APP_NAME}>
          {NAV.map(n => (
            <button type="button" class={`nav-item${tab === n.tab ? ' active' : ''}`} onClick={() => (S.ui.tab.value = n.tab)} title={t(n.label)} aria-current={tab === n.tab ? 'page' : undefined}>
              <Icon name={n.icon} />
              <span class="nav-label">{t(n.label)}</span>
              <NavCount tab={n.tab} />
            </button>
          ))}
          <AccountChip />
        </nav>
        <main class="content scroll" key={tab}>
          {tab === 'wipe' && <WipePage />}
          {tab === 'auto' && <AutoPage />}
          {tab === 'package' && <PackagePage />}
          {tab === 'stats' && <StatsPage />}
          {tab === 'archive' && <ArchivePage />}
          {tab === 'logs' && <LogsPage />}
          {tab === 'settings' && <SettingsPage />}
        </main>
      </div>

      <Footer />
      <div class="resize" onPointerDown={onResizeDown} aria-hidden="true" />
      <ConfirmDialog />
    </div>
  );
}

function NavCount({ tab }: { tab: S.Tab }) {
  if (tab === 'archive') {
    S.archive.version.value;
    const n = S.archive.items.length;
    return n ? <span class="count">{n > 999 ? `${Math.floor(n / 1000)}k` : n}</span> : null;
  }
  if (tab === 'logs') {
    S.logs.version.value;
    const errors = S.logs.items.filter(e => e.level === 'error').length;
    return errors ? <span class="count" style={{ background: 'var(--danger-soft)', color: 'var(--danger-text)' }}>{errors}</span> : null;
  }
  return null;
}

function AccountChip() {
  const me = S.ig.me.value;
  const state = S.ig.state.value;
  const color = state === 'ok' ? 'var(--success)' : state === 'missing' ? 'var(--danger)' : 'var(--warn)';
  const name = accountName(me);
  return (
    <div class="account" onClick={() => (S.ui.tab.value = 'settings')} title={me ? t('account.as', { name }) : t(`account.${state}`)}>
      <Avatar url={safeImage(me?.profile_pic_url)} name={me?.username || '?'} size="sm" icon={me ? undefined : 'user'} />
      <div class="who">
        <b class="priv">{name}</b>
        <span><span class="dot" style={{ display: 'inline-block', color, marginRight: '5px', width: '7px', height: '7px' }} />
          {state === 'ok' ? 'Instagram' : t(`account.${state}`)}</span>
      </div>
    </div>
  );
}

// ---- footer ------------------------------------------------------------------------

function Footer() {
  const status = S.run.status.value;
  const active = status === 'running' || status === 'paused' || status === 'stopping';
  const tab = S.ui.tab.value;
  const view = S.ui.wipeView.value;
  let content = null;
  if (active) content = <RunBar />;
  else if (tab === 'wipe' && view === 'form') content = <WipeActions />;
  else if (tab === 'wipe' && view === 'results') content = <ResultsActions />;
  else if (tab === 'package' && S.pkg.data.value) content = <PackageActions />;
  if (!content) return null;
  return <footer class="win-footer">{content}</footer>;
}

function RunBar() {
  const status = S.run.status.value;
  const stats = S.run.stats.value;
  const pct = percentDone(stats);
  const preview = S.run.kind.value === 'preview';
  return (
    <div class="runbar">
      {S.run.rule.value && <span class="pill accent nowrap">{t('auto.running', { name: S.run.rule.value.name })}</span>}
      <Progress value={pct} tone={preview ? undefined : 'danger'} paused={status === 'paused'} />
      <span class="txt">
        {/* Same figures as the bar: what was dealt with, whatever came out of it. */}
        {fmt(stats.total !== null ? stats.processed : preview ? stats.matched : stats.done)}
        {stats.total !== null && ` / ${fmt(stats.total)}`}
        {stats.limitedUntil !== null ? ` · ${t('run.limitedShort')}` : stats.etaMs !== null && ` · ~${formatDuration(stats.etaMs)}`}
      </span>
      {status === 'paused'
        ? <Button small variant="primary" icon="play" onClick={resume}>{t('action.resume')}</Button>
        : <Button small icon="pause" onClick={pause} disabled={status !== 'running'}>{t('action.pause')}</Button>}
      <Button small variant="danger" icon="stop" onClick={stop} disabled={status === 'stopping'}>{t('action.stop')}</Button>
      {(S.ui.tab.value !== 'wipe' || S.ui.wipeView.value === 'form') && (
        <Button small variant="ghost" title={t('action.details')} icon="chevronLeft" onClick={() => {
          S.ui.tab.value = 'wipe';
          S.ui.wipeView.value = preview ? 'results' : 'run';
          S.run.showRule.value = !!S.run.rule.value;
        }} />
      )}
    </div>
  );
}

function WipeActions() {
  const targets = buildTargets();
  const ready = S.ig.state.value === 'ok';
  const summary = targets.length === 0
    ? t(S.target.categories.value.includes('dms') ? 'toast.openConversation' : 'toast.noTarget')
    : targets.map(x => x.label).join(' · ');
  return (
    <>
      <Icon name={targets.length ? 'checkCircle' : 'info'} class="muted" />
      <span class="summary grow priv">{summary}</span>
      <Button icon="eye" disabled={!ready || !targets.length} onClick={() => void startClean('preview')}>{t('action.preview')}</Button>
      <Button variant="danger" icon="trash" disabled={!ready || !targets.length} onClick={() => void startClean('delete')}>{t('action.clean')}</Button>
    </>
  );
}

function ResultsActions() {
  S.preview.results.version.value;
  const ticks = S.preview.ticks.value;
  const n = S.preview.results.items.filter(r => S.isTicked(r, ticks)).length;
  return (
    <>
      <Button variant="ghost" icon="chevronLeft" onClick={() => (S.ui.wipeView.value = 'form')}>{t('action.back')}</Button>
      <div class="spacer" />
      <Button variant="danger" icon="trash" disabled={!n || S.ig.state.value !== 'ok'} onClick={() => void deletePreviewSelection()}>
        {t('action.cleanSelection', { n: fmt(n) })}
      </Button>
    </>
  );
}

function PackageActions() {
  S.filter.value;
  const sections = S.pkg.sections.value;
  const matches = packageMatches();
  const n = matches ? [...sections].reduce((sum, s) => sum + matches[s].length, 0) : 0;
  const ready = S.ig.state.value === 'ok';
  return (
    <>
      <Icon name="package" class="muted" />
      <span class="summary grow">{t('pkg.selectedN', { n: fmt(n) })}</span>
      <Button icon="eye" disabled={!ready || !n} onClick={() => void startPackageClean('preview')}>{t('action.preview')}</Button>
      <Button variant="danger" icon="trash" disabled={!ready || !n} onClick={() => void startPackageClean('delete')}>
        {t('action.cleanN', { n: fmt(n) })}
      </Button>
    </>
  );
}

// ---- confirm dialog -----------------------------------------------------------------------

/** What becomes of each kind of item. */
export function consequences({ categories, postAction }: Pick<S.ConfirmDialog, 'categories' | 'postAction'>): I18nKey[] {
  const out: I18nKey[] = [];
  if (categories.some(c => c !== 'posts' && c !== 'dms')) out.push('confirm.irreversible');
  if (categories.includes('dms')) out.push('confirm.irreversibleDms');
  if (categories.includes('posts')) out.push(postAction === 'delete' ? 'confirm.irreversiblePosts' : 'confirm.archivedPosts');
  return out;
}

function ConfirmDialog() {
  const d = S.confirmDialog.value;
  const [typed, setTyped] = useState('');
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setTyped('');
    if (d) cancelRef.current?.focus();
  }, [!!d]);
  if (!d) return null;
  // Unfollowing everyone or deleting posts can't be undone: always ask for the word there.
  const heavy = !!d.exportOf || d.categories.includes('following') || d.categories.includes('followers') || (d.categories.includes('posts') && d.postAction === 'delete');
  const needsWord = heavy || d.count === null || d.count > TYPE_TO_CONFIRM_ABOVE;
  const word = t('confirm.word');
  const canConfirm = !needsWord || typed.trim().toUpperCase() === word;
  return (
    <div class="overlay" onClick={e => e.target === e.currentTarget && d.resolve(false)} onKeyDown={e => e.key === 'Escape' && d.resolve(false)}>
      <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="uig-confirm-title">
        <h2 id="uig-confirm-title"><span class="danger-icon"><Icon name="trash" /></span>{t('confirm.title')}</h2>
        <div class="chips">
          {d.categories.map(c => (
            <span class="pill"><Icon name={CATEGORY_ICON[c]} size="sm" />{c === 'posts' && d.postAction === 'archive' ? t('cat.postsArchive') : categoryLabel(c)}</span>
          ))}
        </div>
        {d.conversations.map(name => <p class="priv"><b>{name}</b></p>)}
        {d.exportOf && (
          <Banner tone="danger" icon="alert" title={t(d.exportOf.sure ? 'confirm.otherExport' : 'confirm.unsureExport')}>
            {t(d.exportOf.sure ? 'confirm.otherExportHint' : 'confirm.unsureExportHint', {
              owner: d.exportOf.owner, me: d.exportOf.sure ? S.ig.me.value?.username ?? '' : accountName(S.ig.me.value),
            })}
          </Banner>
        )}
        {d.relists.length > 0 && <Banner tone="warn" icon="history">{t('confirm.relists', { what: d.relists.join(', ') })}</Banner>}
        {d.forgets > 0 && <Banner tone="warn" icon="history">{t('confirm.forgets', { n: d.forgets })}</Banner>}
        <p class="big-num">
          {d.count !== null ? t('confirm.count', { count: fmt(d.count) }) : t('confirm.countUnknown')}
        </p>
        {consequences(d).map(key => <p key={key}>{t(key)}</p>)}
        <label class="row small" style={{ cursor: 'pointer' }}>
          <input type="checkbox" class="check" checked={S.settings.value.archive} onChange={e => S.updateSettings({ archive: e.currentTarget.checked })} />
          {t('confirm.archive')}
        </label>
        {needsWord && (
          <div class="field">
            <label>{t('confirm.typeToConfirm')}</label>
            <input class="input mono" value={typed} placeholder={word} onInput={e => setTyped(e.currentTarget.value)} onKeyDown={e => e.key === 'Enter' && canConfirm && d.resolve(true)} />
          </div>
        )}
        <div class="row end">
          <button type="button" ref={cancelRef} class="btn" onClick={() => d.resolve(false)}>{t('action.cancel')}</button>
          <Button variant="danger" icon="trash" disabled={!canConfirm} onClick={() => d.resolve(true)}>{t('action.clean')}</Button>
        </div>
      </div>
    </div>
  );
}

// ---- floating button & toasts ----------------------------------------------------------------

function Fab() {
  if (!S.settings.value.fab) return null;
  const status = S.run.status.value;
  const active = status === 'running' || status === 'paused';
  const pct = active ? percentDone() : null;
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <button type="button" class="fab" title={`${BRAND} (${SHORTCUT_LABEL})`} aria-label={BRAND} onClick={toggleWindow}>
      <Icon name="trash" />
      {active && (
        <svg class="ring" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r={r} stroke="rgba(255,255,255,.18)" />
          <circle
            cx="28" cy="28" r={r} stroke="#fff" stroke-linecap="round" transform="rotate(-90 28 28)"
            stroke-dasharray={`${c}`} stroke-dashoffset={`${c * (1 - (pct ?? 15) / 100)}`}
          >
            {pct === null && <animateTransform attributeName="transform" type="rotate" from="0 28 28" to="360 28 28" dur="1.2s" repeatCount="indefinite" />}
          </circle>
        </svg>
      )}
    </button>
  );
}

const TOAST_ICON: Record<S.Toast['kind'], IconName> = { info: 'info', success: 'checkCircle', warn: 'alert', error: 'xCircle' };

function Toasts() {
  return (
    <div class="toasts" role="status" aria-live="polite">
      {S.toasts.value.map(x => (
        <div class={`toast ${x.kind}`} key={x.id} onClick={() => dismissToast(x.id)}>
          <Icon name={TOAST_ICON[x.kind]} />
          {x.text}
        </div>
      ))}
    </div>
  );
}
