import { useMemo } from 'preact/hooks';
import { computeExportStats } from '../../core/stats';
import { currentLang, fmt, t } from '../../i18n';
import { formatDay, formatMonth } from '../format';
import * as S from '../state';
import { ColumnChart, RankList, type ColumnItem } from '../components/Charts';
import { Icon } from '../components/Icon';
import { Button, Empty, Section, Stat } from '../components/primitives';

export function StatsPage() {
  const data = S.pkg.data.value;
  const lang = currentLang.value;
  const stats = useMemo(() => (data ? computeExportStats(data) : null), [data]);

  const charts = useMemo(() => {
    if (!stats) return null;
    const monthName = (key: string) => new Date(`${key}-01T12:00:00`).toLocaleDateString(lang, { month: 'long', year: 'numeric' });
    const months: ColumnItem[] = stats.byMonth.map((m, i) => ({
      label: monthName(m.month),
      value: m.messages + m.comments + m.likes,
      tick: i === 0 || m.month.endsWith('-01') ? m.month.slice(0, 4) : undefined,
    }));
    const hours: ColumnItem[] = stats.byHour.map((count, h) => ({
      label: `${h} h – ${h + 1} h`,
      value: count,
      tick: h % 6 === 0 ? `${h} h` : undefined,
    }));
    const short = t('stats.weekdays').split(',');
    const long = t('stats.weekdaysLong').split(',');
    const weekdays: ColumnItem[] = stats.byWeekday.map((count, d) => ({ label: long[d], value: count, tick: short[d] }));
    return { months, hours, weekdays };
  }, [stats, lang]);

  if (!data || !stats || !charts) {
    return (
      <div class="card">
        <Empty icon="sparkles">
          <p style={{ margin: '0 0 12px' }}>{t('stats.noPackage')}</p>
          <Button variant="primary" icon="package" onClick={() => (S.ui.tab.value = 'package')}>{t('stats.load')}</Button>
        </Empty>
      </div>
    );
  }

  const actions = (n: number) => t('stats.actionCount', { n: fmt(n) });
  const msgs = (n: number) => t('stats.msgCount', { n: fmt(n) });
  const at = (name: string) => (name.startsWith('@') || name.includes(' ') ? name : `@${name}`);

  return (
    <>
      <p class="hint" style={{ margin: 0 }}><Icon name="shield" size="sm" class="muted" /> {t('stats.intro')}</p>

      <div class="stats">
        <Stat label={t('stats.messages')} value={fmt(stats.messages)} />
        <Stat label={t('cat.comments')} value={fmt(stats.comments)} />
        <Stat label={t('cat.likes')} value={fmt(stats.likes)} />
        <Stat label={t('stats.conversations')} value={fmt(stats.conversations)} />
        <Stat label={t('stats.since')} value={stats.first ? formatMonth(stats.first) : '—'} />
        <Stat label={t('stats.record')} value={stats.busiestDay ? fmt(stats.busiestDay.count) : '—'} />
      </div>
      {stats.busiestDay && (
        <p class="hint" style={{ margin: 0 }}>
          {t('stats.record')} : {formatDay(`${stats.busiestDay.day}T12:00:00`)} · {t('stats.activeDays', { n: fmt(stats.activeDays) })}
        </p>
      )}

      <Section title={t('stats.byMonth')}>
        <div class="card"><ColumnChart items={charts.months} title={t('stats.byMonth')} unit={actions} height={170} /></div>
      </Section>

      <div class="two-col">
        <Section title={t('stats.byHour')}>
          <div class="card"><ColumnChart items={charts.hours} title={t('stats.byHour')} unit={actions} height={120} /></div>
        </Section>
        <Section title={t('stats.byWeekday')}>
          <div class="card"><ColumnChart items={charts.weekdays} title={t('stats.byWeekday')} unit={actions} height={120} /></div>
        </Section>
      </div>

      {stats.topConversations.length > 0 && (
        <Section title={t('stats.topConversations')}>
          <div class="card">
            <RankList
              items={stats.topConversations.map(c => ({
                key: c.id,
                label: <><Icon name={c.group ? 'users' : 'send'} size="sm" class="muted" /> <span class="priv">{c.name}</span></>,
                value: c.count,
              }))}
            />
            <p class="hint" style={{ margin: '8px 0 0' }}>{t('stats.dmHint')}</p>
          </div>
        </Section>
      )}

      <div class="two-col">
        {stats.topLiked.length > 0 && (
          <Section title={t('stats.topLiked')}>
            <div class="card">
              <RankList items={stats.topLiked.map(x => ({ key: x.name, label: <span class="priv">{at(x.name)}</span>, value: x.count }))} />
            </div>
          </Section>
        )}
        {stats.topCommented.length > 0 && (
          <Section title={t('stats.topCommented')}>
            <div class="card">
              <RankList items={stats.topCommented.map(x => ({ key: x.name, label: <span class="priv">{at(x.name)}</span>, value: x.count }))} />
            </div>
          </Section>
        )}
      </div>

      {stats.topEmojis.length > 0 && (
        <Section title={t('stats.topEmojis')}>
          <div class="card chips">
            {stats.topEmojis.map(e => <span class="word" key={e.emoji}>{e.emoji}<b>{fmt(e.count)}</b></span>)}
          </div>
        </Section>
      )}

      {stats.topWords.length > 0 && (
        <Section title={t('stats.topWords')}>
          <div class="card chips">
            {stats.topWords.map(w => <span class="word priv" key={w.word}>{w.word}<b>{fmt(w.count)}</b></span>)}
          </div>
        </Section>
      )}

      <Section title={t('stats.facts')}>
        <div class="card chips">
          <span class="pill"><Icon name="message" size="sm" />{t('stats.avgLength', { n: fmt(stats.avgLength) })}</span>
          <span class="pill"><Icon name="clock" size="sm" />{t('stats.nightOwl', { p: stats.nightOwl })}</span>
          <span class="pill"><Icon name="film" size="sm" />{msgs(stats.shared)} {t('stats.sharedSuffix')}</span>
          <span class="pill"><Icon name="bookmark" size="sm" />{t('stats.savedN', { n: fmt(stats.saved) })}</span>
          <span class="pill"><Icon name="users" size="sm" />{t('stats.follows', { following: fmt(stats.following), followers: fmt(stats.followers) })}</span>
          {stats.followers > 0 && <span class="pill warn"><Icon name="userMinus" size="sm" />{t('stats.notFollowingBack', { n: fmt(stats.notFollowingBack) })}</span>}
        </div>
      </Section>
    </>
  );
}
