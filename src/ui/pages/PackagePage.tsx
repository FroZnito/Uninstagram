import { useMemo, useRef } from 'preact/hooks';
import { exportTotals } from '../../core/datapackage';
import { fmt, t } from '../../i18n';
import { buildFilter, loadPackage, packageMatches } from '../controller';
import { CATEGORY_ICON } from '../format';
import * as S from '../state';
import { Icon } from '../components/Icon';
import { Banner, Button, Stat } from '../components/primitives';
import { AccountBanner } from './WipePage';

export function PackagePage() {
  const data = S.pkg.data.value;
  return (
    <>
      <AccountBanner />
      {data ? <PackageSections /> : <PackageIntro />}
    </>
  );
}

function PackageIntro() {
  const zipRef = useRef<HTMLInputElement>(null);
  const dirRef = useRef<HTMLInputElement>(null);
  const loading = S.pkg.loading.value;
  const error = S.pkg.error.value;
  const onFiles = (list: FileList | null) => void loadPackage(list ? [...list] : []);

  return (
    <>
      <div class="card stack">
        <p style={{ margin: 0 }}>{t('pkg.intro')}</p>
        <div>
          <div class="label" style={{ marginBottom: '6px' }}>{t('pkg.howTo')}</div>
          <ol class="steps">
            <li>{t('pkg.step1')}</li>
            <li>{t('pkg.step2')}</li>
            <li>{t('pkg.step3')}</li>
            <li>{t('pkg.step4')}</li>
          </ol>
        </div>
        <div class="row">
          <a class="btn sm" href="https://accountscenter.instagram.com/info_and_permissions/dyi/" target="_blank" rel="noopener noreferrer">
            <Icon name="external" size="sm" />{t('pkg.openAccountsCenter')}
          </a>
        </div>
      </div>

      {/* File pickers only, no drag & drop: a file dropped slightly off target would land in Instagram's uploader. */}
      <div class="picker">
        <div class="big"><Icon name="package" size="lg" /></div>
        {loading ? (
          <div class="row"><div class="spinner" />{t('pkg.parsing')}</div>
        ) : (
          <>
            <Button variant="primary" icon="upload" onClick={() => zipRef.current?.click()}>{t('pkg.chooseZip')}</Button>
            <button type="button" class="link small" onClick={() => dirRef.current?.click()}>{t('pkg.chooseFolder')}</button>
          </>
        )}
        <span class="hint"><Icon name="shield" size="sm" class="muted" /> {t('pkg.local')}</span>
        <input ref={zipRef} type="file" accept=".zip,application/zip,.json" multiple hidden onChange={e => onFiles(e.currentTarget.files)} />
        <input ref={dirRef} type="file" hidden {...{ webkitdirectory: '' }} multiple onChange={e => onFiles(e.currentTarget.files)} />
      </div>
      {error && <Banner tone="danger" title={t('pkg.error', { error })} />}
    </>
  );
}

const SECTIONS: { id: S.PackageSection; action: string }[] = [
  { id: 'likes', action: 'pkg.unlike' },
  { id: 'saved', action: 'pkg.unsave' },
  { id: 'following', action: 'pkg.unfollow' },
];

function PackageSections() {
  const data = S.pkg.data.value!;
  const sections = S.pkg.sections.value;
  const filterValue = S.filter.value;
  const totals = useMemo(() => exportTotals(data), [data]);
  const matches = useMemo(() => packageMatches(), [data, filterValue]);
  const built = buildFilter(filterValue);

  const toggle = (id: S.PackageSection) => {
    const next = new Set(sections);
    if (!next.delete(id)) next.add(id);
    S.pkg.sections.value = next;
  };

  return (
    <>
      <div class="row wrap">
        <span class="pill accent"><Icon name="package" size="sm" />{t('pkg.loaded', { files: fmt(data.files) })}</span>
        {data.username && <span class="pill priv">@{data.username}</span>}
        <div class="spacer" />
        <Button small variant="ghost" icon="refresh" onClick={() => (S.pkg.data.value = null)}>{t('pkg.change')}</Button>
      </div>

      <div class="stats">
        <Stat label={t('cat.likes')} value={fmt(totals.likes)} />
        <Stat label={t('cat.saved')} value={fmt(totals.saved)} />
        <Stat label={t('cat.following')} value={fmt(totals.following)} />
        <Stat label={t('pkg.followers')} value={fmt(totals.followers)} />
        <Stat label={t('cat.comments')} value={fmt(totals.comments)} />
        <Stat label={t('pkg.messages')} value={fmt(totals.messages)} />
      </div>

      {'error' in built
        ? <Banner tone="danger" icon="filter" title={t(built.error)} />
        : <Banner tone="info" icon="filter">{t('pkg.filtersNote')}</Banner>}
      {filterValue.notFollowingBack && data.following.length > 0 && !data.followers.length && (
        <Banner tone="warn" icon="users">{t('pkg.noFollowers')}</Banner>
      )}

      <div class="card flat">
        {SECTIONS.map(s => {
          const total = totals[s.id];
          const n = matches?.[s.id].length ?? 0;
          return (
            <label class={`msg-row${sections.has(s.id) ? '' : ' off'}`} key={s.id}>
              <input type="checkbox" class="check" checked={sections.has(s.id)} disabled={!total} onChange={() => toggle(s.id)} />
              <Icon name={CATEGORY_ICON[s.id]} class="muted" />
              <div class="body">
                <div class="top"><b>{t(s.action)}</b></div>
                <div class="hint">{t(`pkg.${s.id}Desc`)}</div>
              </div>
              <div class="nums" style={{ textAlign: 'right' }}>
                <b>{fmt(n)}</b>
                <div class="muted small">/ {fmt(total)}</div>
              </div>
            </label>
          );
        })}
      </div>

      <div class="card stack tight">
        <div class="row">
          <Icon name="chart" class="muted" />
          <span class="grow">{t('pkg.statsOnly')}</span>
          <Button small icon="sparkles" onClick={() => (S.ui.tab.value = 'stats')}>{t('nav.stats')}</Button>
        </div>
      </div>
    </>
  );
}
