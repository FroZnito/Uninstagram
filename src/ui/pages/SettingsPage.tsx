import { fmt, t } from '../../i18n';
import { requestNotificationPermission } from '../../platform/notify';
import { refreshAccount, speedValues, toast } from '../controller';
import { safeImage } from '../format';
import * as S from '../state';
import { APP_NAME, AUTHOR, REPO_URL, SHORTCUT_LABEL, VERSION } from '../constants';
import { Icon } from '../components/Icon';
import { Avatar, Banner, Button, Field, RangeField, Section, Segmented, Switch } from '../components/primitives';

export function SettingsPage() {
  const s = S.settings.value;
  const set = S.updateSettings;
  const speed = speedValues();

  return (
    <>
      <Section title={t('settings.account')}>
        <AccountCard />
      </Section>

      <Section title={t('settings.speed')}>
        <div class="card stack">
          <Segmented
            full
            value={s.speed}
            onChange={v => set(v === 'custom' ? { speed: v, ...speed } : { speed: v })}
            options={[
              { value: 'safe', label: t('speed.safe'), icon: 'shield' },
              { value: 'balanced', label: t('speed.balanced') },
              { value: 'fast', label: t('speed.fast'), icon: 'zap' },
              { value: 'custom', label: t('speed.custom'), icon: 'sliders' },
            ]}
          />
          <div class="grid-2">
            <RangeField
              label={t('settings.listDelay')}
              value={speed.listDelay}
              min={500}
              max={20000}
              step={100}
              onChange={v => set({ speed: 'custom', listDelay: v, actionDelay: speed.actionDelay })}
            />
            <RangeField
              label={t('settings.actionDelay')}
              value={speed.actionDelay}
              min={500}
              max={30000}
              step={100}
              onChange={v => set({ speed: 'custom', actionDelay: v, listDelay: speed.listDelay })}
            />
          </div>
          {speed.actionDelay < 1500 && <Banner tone="warn" title={t('settings.speedWarning')} />}
          <Switch checked={s.adaptive} onChange={v => set({ adaptive: v })} label={t('settings.adaptive')} desc={t('settings.adaptiveDesc')} />
          <div class="grid-2">
            <RangeField label={t('settings.maxAttempts')} value={s.maxAttempts} min={1} max={8} step={1} unit="" onChange={v => set({ maxAttempts: v })} />
            <RangeField label={t('settings.maxPasses')} value={s.maxPasses} min={1} max={6} step={1} unit="" onChange={v => set({ maxPasses: v })} />
          </div>
          <span class="hint">{t('settings.maxPassesDesc')}</span>
        </div>
      </Section>

      <Section title={t('settings.cooldown')}>
        <div class="card stack">
          <p class="hint" style={{ margin: 0 }}>{t('settings.cooldownDesc')}</p>
          <div class="grid-2">
            <RangeField label={t('settings.cooldownEvery')} value={s.cooldownEvery} min={0} max={1000} step={10} unit="" onChange={v => set({ cooldownEvery: v })} />
            <RangeField label={t('settings.cooldownMinutes')} value={s.cooldownMinutes} min={1} max={120} step={1} unit=" min" onChange={v => set({ cooldownMinutes: v })} />
          </div>
          {s.cooldownEvery === 0 && <Banner tone="warn" title={t('settings.cooldownOff')} />}
        </div>
      </Section>

      <Section title={t('settings.safety')}>
        <div class="card stack tight">
          <Switch checked={s.confirm} onChange={v => set({ confirm: v })} label={t('settings.confirm')} />
          <Switch checked={s.privacy} onChange={v => set({ privacy: v })} label={t('settings.privacy')} desc={t('settings.privacyDesc')} />
          <Switch checked={s.archive} onChange={v => set({ archive: v })} label={t('settings.archive')} desc={t('settings.archiveDesc')} />
        </div>
      </Section>

      <Section title={t('settings.end')}>
        <div class="card stack tight">
          <Switch
            checked={s.notify}
            onChange={async v => {
              set({ notify: v });
              if (v) await requestNotificationPermission();
            }}
            label={t('settings.notify')}
            desc={t('settings.notifyDesc')}
          />
          <Switch checked={s.sound} onChange={v => set({ sound: v })} label={t('settings.sound')} />
        </div>
      </Section>

      <Section title={t('settings.general')}>
        <div class="card stack">
          <div class="grid-2">
            <Field label={t('settings.lang')}>
              <Segmented
                value={s.lang}
                onChange={v => set({ lang: v })}
                options={[
                  { value: 'auto', label: t('lang.auto') },
                  { value: 'fr', label: 'Français' },
                  { value: 'en', label: 'English' },
                ]}
              />
            </Field>
            <Field label={t('settings.theme')}>
              <Segmented
                value={s.theme}
                onChange={v => set({ theme: v })}
                options={[
                  { value: 'auto', label: t('theme.auto') },
                  { value: 'dark', label: t('theme.dark') },
                  { value: 'light', label: t('theme.light') },
                ]}
              />
            </Field>
          </div>
          <Switch checked={s.fab} onChange={v => set({ fab: v })} label={t('settings.fab')} desc={t('settings.fabDesc')} />
          <div class="row">
            <span class="grow">{t('settings.shortcutDesc')}</span>
            <kbd>{SHORTCUT_LABEL}</kbd>
          </div>
        </div>
      </Section>

      <Section title={t('settings.about')}>
        <div class="card stack tight">
          <div class="row">
            <div class="logo"><Icon name="trash" size="sm" /></div>
            <div class="grow">
              <b>{APP_NAME}</b> <span class="muted small">v{VERSION}</span>
              <div class="small">{t('settings.madeBy', { author: AUTHOR })}</div>
              <div class="hint">{t('settings.aboutDesc')}</div>
            </div>
          </div>
          <Banner tone="warn" icon="shield">{t('settings.tos')}</Banner>
          <div class="row end">
            <a class="btn sm ghost" href={REPO_URL} target="_blank" rel="noopener noreferrer">
              <Icon name="external" size="sm" />GitHub
            </a>
            <Button
              small
              variant="ghost"
              icon="refresh"
              onClick={() => {
                S.settings.value = S.defaultSettings;
                toast('success', 'toast.resetDone');
              }}
            >
              {t('settings.reset')}
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}

function AccountCard() {
  const me = S.ig.me.value;
  const state = S.ig.state.value;
  return (
    <div class="card stack">
      <div class="row">
        <Avatar url={safeImage(me?.profile_pic_url)} name={me?.username || '?'} size="lg" icon={me ? undefined : 'user'} />
        <div class="grow">
          <b class="priv">{me?.username ? `@${me.username}` : '—'}</b>
          {me?.full_name && <div class="small priv">{me.full_name}</div>}
          <div class="hint">
            {state === 'ok' ? (
              <span class="pill success"><Icon name="check" size="sm" />{t('account.ok')}</span>
            ) : state === 'missing' ? (
              <span class="pill warn">{t('account.missing')}</span>
            ) : (
              <span class="pill">{t('account.detecting')}</span>
            )}
            {me?.follower_count !== undefined && (
              <span class="muted"> · {t('account.counts', { followers: fmt(me.follower_count), following: fmt(me.following_count ?? 0) })}</span>
            )}
          </div>
        </div>
        <Button small icon="refresh" onClick={() => void refreshAccount(true)}>{t('settings.redetect')}</Button>
      </div>
      <p class="hint" style={{ margin: 0 }}><Icon name="shield" size="sm" class="muted" /> {t('settings.accountDesc')}</p>
    </div>
  );
}
