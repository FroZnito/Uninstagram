import { useMemo, useState } from 'preact/hooks';
import { normalizeText } from '../../core/filters';
import type { Category } from '../../core/types';
import { fmt, t } from '../../i18n';
import { CATEGORY_ICON, categoryLabel } from '../format';
import * as S from '../state';
import { Banner, Button, Chip, Empty } from '../components/primitives';
import { ExportMenu, RecordRow } from './WipePage';

const PAGE = 300;

export function ArchivePage() {
  const version = S.archive.version.value;
  const [query, setQuery] = useState('');
  const [only, setOnly] = useState<Category | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const all = S.archive.items;

  const counts = useMemo(() => {
    const c = new Map<Category, number>();
    for (const r of all) c.set(r.category, (c.get(r.category) ?? 0) + 1);
    return c;
  }, [version]);

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    const list = all.filter(r => (!only || r.category === only) && (!q || normalizeText(`${r.text} ${r.owner} ${r.where}`).includes(q)));
    return [...list].reverse();
  }, [version, query, only]);

  return (
    <>
      {!S.settings.value.archive && <Banner tone="warn" title={t('archive.disabled')} />}
      <p class="hint" style={{ margin: 0 }}>{t('archive.desc')}</p>
      <div class="row wrap">
        <input class="input grow" style={{ minWidth: '180px' }} value={query} placeholder={t('archive.search')} onInput={e => setQuery(e.currentTarget.value)} />
        <span class="pill">{t('archive.count', { n: fmt(filtered.length) })}</span>
        <ExportMenu records={() => [...filtered].reverse()} name="uninstagram-archive" disabled={!filtered.length} />
        <Button small variant="ghost" icon="trash" disabled={!all.length} onClick={() => S.archive.clear()}>{t('action.clear')}</Button>
      </div>
      {counts.size > 1 && (
        <div class="chips">
          {[...counts].map(([c, n]) => (
            <Chip on={only === c} icon={CATEGORY_ICON[c]} onClick={() => setOnly(only === c ? null : c)}>{categoryLabel(c)} · {fmt(n)}</Chip>
          ))}
        </div>
      )}
      <div class="card flat">
        {filtered.length === 0 ? <Empty icon="archive">{t('archive.empty')}</Empty> : (
          <div class="scroll" style={{ maxHeight: '480px' }}>
            {filtered.slice(0, limit).map(r => <RecordRow r={r} key={`${r.category}:${r.key}`} />)}
            {filtered.length > limit && (
              <div class="list-foot"><Button small onClick={() => setLimit(limit + PAGE)}>{t('archive.showMore')}</Button></div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
