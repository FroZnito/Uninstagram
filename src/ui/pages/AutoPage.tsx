import { useEffect, useMemo, useState } from 'preact/hooks';
import { nextRunAt } from '../../core/schedule';
import { fmt, t } from '../../i18n';
import { INTERVALS, createRule, currentRuleDraft, deleteRule, ruleTargets, runRule, runsElsewhere, toggleRule } from '../auto';
import { describeFilter, describeTargets, intervalLabel, relativeTime } from '../describe';
import * as S from '../state';
import { Icon } from '../components/Icon';
import { Banner, Button, Empty, Field, Section, Segmented, Switch } from '../components/primitives';
import { AccountBanner } from './WipePage';

/** Re-renders every `ms` so relative times stay fresh. */
function useNow(ms: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return now;
}

export function AutoPage() {
  const s = S.settings.value;
  const rules = S.rules.value;
  return (
    <>
      <AccountBanner />
      <div class="card stack tight">
        <p style={{ margin: 0 }}>{t('auto.intro')}</p>
        <Switch checked={s.auto} onChange={v => S.updateSettings({ auto: v })} label={t('auto.master')} desc={t('auto.masterDesc')} />
      </div>
      <Section title={t('auto.rules')} aside={rules.length > 0 && <span class="pill">{rules.length}</span>}>
        {rules.length ? (
          <div class="stack tight">{rules.map(r => <RuleCard rule={r} key={r.id} />)}</div>
        ) : (
          <div class="card"><Empty icon="clock">{t('auto.empty')}</Empty></div>
        )}
      </Section>
      <Section title={t('auto.new')}>
        <NewRule />
      </Section>
    </>
  );
}

function RuleCard({ rule }: { rule: S.AutoRule }) {
  const now = useNow(30_000);
  const master = S.settings.value.auto;
  const status = S.run.status.value;
  const active = status === 'running' || status === 'paused' || status === 'stopping';
  const here = active && S.run.rule.value?.id === rule.id;
  const running = here || runsElsewhere(rule, now);
  const last = rule.lastResult;
  const next = nextRunAt(rule);
  const tags = describeFilter({ ...S.defaultUiFilter(), ...rule.filter });

  return (
    <div class={`card rule${rule.enabled ? '' : ' off'}`}>
      <div class="row">
        <label class={`switch${rule.enabled ? ' on' : ''}`} title={rule.enabled ? t('auto.master') : t('auto.paused')}>
          <input type="checkbox" checked={rule.enabled} onChange={() => toggleRule(rule.id)} aria-label={rule.name} />
          <span class="track" />
        </label>
        <div class="grow">
          <b>{rule.name}</b>
          <div class="hint">
            {describeTargets(ruleTargets(rule))} · {t('auto.frequency')} : {intervalLabel(rule.intervalHours)}
          </div>
        </div>
        {running ? (
          <span class="pill accent"><span class="dot pulse" />{t('status.running')}</span>
        ) : (
          <Button small icon="play" disabled={active} onClick={() => void runRule(rule.id, true)}>{t('auto.runNow')}</Button>
        )}
        <Button small variant="ghost" icon="trash" title={t('auto.delete')} aria-label={t('auto.delete')} disabled={here} onClick={() => deleteRule(rule.id)} />
      </div>
      <div class="chips">
        {(tags.length ? tags : [t('auto.noFilter')]).map(tag => <span class="pill priv">{tag}</span>)}
      </div>
      {rule.account !== S.ig.me.value?.pk && (
        <span class="hint">{t(rule.account ? 'auto.otherAccount' : 'auto.needsAccount')}</span>
      )}
      <div class="rule-meta">
        <span>
          <Icon name="history" size="sm" />
          {t('auto.last')} : {running ? t('status.running').toLowerCase() : last ? (
            <>
              {relativeTime(last.at, now)} — {last.error ?? (last.stopped ? t('auto.resultStopped', { n: fmt(last.done) })
                : last.failed ? t('auto.resultFailed', { n: fmt(last.done), f: fmt(last.failed) })
                : t('auto.result', { n: fmt(last.done) }))}
            </>
          ) : t('auto.never')}
        </span>
        <span>
          <Icon name="clock" size="sm" />
          {rule.enabled && master && rule.account === S.ig.me.value?.pk
            ? <>{t('auto.next')} : {next <= now ? t('auto.soon') : relativeTime(next, now)}</>
            : t('auto.paused')}
        </span>
      </div>
    </div>
  );
}

function NewRule() {
  // Subscribe to everything the draft is built from.
  const filter = S.filter.value;
  S.target.categories.value;
  S.target.postAction.value;
  const draft = currentRuleDraft();
  const draftKey = 'error' in draft ? draft.error : JSON.stringify([draft.categories, filter, S.target.postAction.value]);

  const [name, setName] = useState('');
  const [hours, setHours] = useState(24);
  const [ack, setAck] = useState(false);
  // Anything that changes the setup invalidates the acknowledgment.
  useEffect(() => setAck(false), [draftKey, hours]);

  const tags = useMemo(() => describeFilter(filter), [filter]);
  const goToCleanup = () => {
    S.ui.tab.value = 'wipe';
    S.ui.wipeView.value = 'form';
  };

  if ('error' in draft) {
    return (
      <Banner tone="warn" title={t(draft.error)} actions={<Button small onClick={goToCleanup}>{t('auto.editInCleanup')}</Button>} />
    );
  }

  return (
    <div class="card stack">
      <div class="row">
        <span class="label grow">{t('auto.fromCleanup')}</span>
        <Button small variant="ghost" icon="sliders" onClick={goToCleanup}>{t('auto.editInCleanup')}</Button>
      </div>
      <dl class="kv">
        <dt>{t('auto.target')}</dt>
        <dd>{describeTargets(draft.targets)}</dd>
        <dt>{t('auto.filters')}</dt>
        <dd class="priv">{tags.length ? tags.join(' · ') : t('auto.noFilter')}</dd>
      </dl>
      {S.target.categories.value.includes('dms') && <Banner tone="info" icon="send">{t('auto.noDms')}</Banner>}
      {!filter.olderThanDays && <Banner tone="info" icon="clock">{t('auto.tipOlderThan')}</Banner>}
      <div class="grid-2">
        <Field label={t('auto.name')}>
          <input class="input" value={name} maxLength={40} placeholder={t('auto.namePh')} onInput={e => setName(e.currentTarget.value)} />
        </Field>
        <Field label={t('auto.frequency')}>
          <Segmented
            value={String(hours)}
            onChange={v => setHours(Number(v))}
            options={INTERVALS.map(h => ({ value: String(h), label: intervalLabel(h) }))}
          />
        </Field>
      </div>
      <label class="row small" style={{ cursor: 'pointer', alignItems: 'flex-start' }}>
        <input type="checkbox" class="check" checked={ack} onChange={e => setAck(e.currentTarget.checked)} />
        <span>{t('auto.ack', { every: intervalLabel(hours) })}</span>
      </label>
      <div class="row end">
        <Button
          variant="danger"
          icon="clock"
          disabled={!ack}
          onClick={() => {
            if (createRule(name, hours)) setName('');
          }}
        >
          {t('auto.create')}
        </Button>
      </div>
    </div>
  );
}
