import { compileRegex, KIND_FILTERS, readAccounts } from '../../core/filters';
import type { MediaKind } from '../../core/types';
import { t } from '../../i18n';
import { daysAgoLocal, kindLabel, truncate } from '../format';
import * as S from '../state';
import { Button, Chip, Field, Switch } from '../components/primitives';
import type { IconName } from '../components/Icon';

const KIND_ICONS: Partial<Record<MediaKind, IconName>> = { photo: 'image', video: 'play', reel: 'film', carousel: 'grid' };

/** What could not be read would not be protected: say so right away. */
const unreadable = (entries: string[]) => (entries.length ? t('filters.unreadable', { list: entries.map(e => truncate(e, 60)).join(', ') }) : null);

const PRESETS: [string, number][] = [['preset.7d', 7], ['preset.30d', 30], ['preset.1y', 365], ['preset.2y', 730]];

export function FilterForm() {
  const f = S.filter.value;
  const set = S.updateFilter;
  const cats = S.target.categories.value;
  const regexError = compileRegex(f.pattern).error;
  const keep = readAccounts(f.keepText);
  const only = readAccounts(f.onlyText);
  const activity = cats.includes('comments') || cats.includes('likes');
  const media = cats.includes('likes') || cats.includes('posts') || cats.includes('saved');
  const follows = cats.includes('following') || cats.includes('followers');

  const toggleKind = (k: MediaKind) => set({ kinds: f.kinds.includes(k) ? f.kinds.filter(x => x !== k) : [...f.kinds, k] });

  return (
    <div class="card stack">
      <div class="grid-2">
        <Field label={t('filters.content')} hint={t('filters.contentHint')}>
          <input class="input priv" value={f.content} placeholder={t('filters.contentPh')} onInput={e => set({ content: e.currentTarget.value })} />
        </Field>
        <Field
          label={t('filters.pattern')}
          error={regexError ? t('filters.patternInvalid', { error: regexError }) : null}
          hint={t('filters.patternHint')}
        >
          <input
            class={`input mono priv${regexError ? ' invalid' : ''}`}
            value={f.pattern}
            spellcheck={false}
            placeholder={t('filters.patternPh')}
            onInput={e => set({ pattern: e.currentTarget.value })}
          />
        </Field>
      </div>

      <div class="grid-2">
        <Field
          label={t('filters.keep')}
          error={unreadable(keep.unreadable)}
          hint={keep.names.length ? t('filters.accountsN', { n: keep.names.length }) : t('filters.keepHint')}
        >
          <input class={`input priv${keep.unreadable.length ? ' invalid' : ''}`} value={f.keepText} placeholder={t('filters.accountsPh')} onInput={e => set({ keepText: e.currentTarget.value })} />
        </Field>
        <Field
          label={t('filters.only')}
          error={unreadable(only.unreadable)}
          hint={only.names.length ? t('filters.accountsN', { n: only.names.length }) : t('filters.onlyHint')}
        >
          <input class={`input priv${only.unreadable.length ? ' invalid' : ''}`} value={f.onlyText} placeholder={t('filters.accountsPh')} onInput={e => set({ onlyText: e.currentTarget.value })} />
        </Field>
      </div>

      {media && (
        <Field label={t('filters.kinds')} hint={t('filters.kindsHint')}>
          <div class="chips">
            {KIND_FILTERS.map(k => (
              <Chip on={f.kinds.includes(k)} icon={KIND_ICONS[k]} onClick={() => toggleKind(k)}>{kindLabel(k)}</Chip>
            ))}
          </div>
        </Field>
      )}

      <hr class="sep" />

      <Field label={t('filters.period')} hint={activity ? t('filters.periodActivity') : t('filters.periodHint')}>
        <div class="grid-2">
          <div class="field">
            <span class="hint">{t('filters.after')}</span>
            <input type="datetime-local" class="input" value={f.afterDate} onInput={e => set({ afterDate: e.currentTarget.value })} />
          </div>
          <div class="field">
            <span class="hint">{t('filters.before')}</span>
            <input
              type="datetime-local"
              class="input"
              value={f.olderThanDays ? daysAgoLocal(f.olderThanDays) : f.beforeDate}
              disabled={!!f.olderThanDays}
              onInput={e => set({ beforeDate: e.currentTarget.value, olderThanDays: null })}
            />
          </div>
        </div>
        <div class="row wrap">
          <span class="hint">{t('filters.olderThan')}</span>
          {PRESETS.map(([key, days]) => (
            <Chip
              on={f.olderThanDays === days}
              icon="clock"
              onClick={() => set({ olderThanDays: f.olderThanDays === days ? null : days, beforeDate: '' })}
            >
              {t(key)}
            </Chip>
          ))}
          {(f.afterDate || f.beforeDate || f.olderThanDays) && (
            <Button small variant="ghost" icon="x" onClick={() => set({ afterDate: '', beforeDate: '', olderThanDays: null })}>{t('action.clear')}</Button>
          )}
        </div>
        {f.olderThanDays && <span class="hint">{t('filters.relativeHint')}</span>}
      </Field>

      {(activity || follows) && <hr class="sep" />}
      {activity && (
        <Switch checked={f.oldestFirst} onChange={v => set({ oldestFirst: v })} label={t('filters.oldestFirst')} desc={t('filters.oldestFirstDesc')} />
      )}
      {cats.includes('following') && (
        <Switch checked={f.notFollowingBack} onChange={v => set({ notFollowingBack: v })} label={t('filters.notFollowingBack')} desc={t('filters.notFollowingBackDesc')} />
      )}
      {follows && (
        <Switch checked={f.skipVerified} onChange={v => set({ skipVerified: v })} label={t('filters.skipVerified')} />
      )}
    </div>
  );
}
