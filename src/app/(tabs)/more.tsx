import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { OptionButtons } from '@/components/OptionButtons';
import { Screen } from '@/components/Screen';
import { useSettings } from '@/data/settings-context';
import { useLanguage } from '@/i18n/language';
import { useSwitchRole } from '@/services/useSwitchRole';

const links = [
  { href: '/prescriptions', text: 'prescriptions.title', icon: 'prescription' },
  { href: '/history', text: 'history.title', icon: 'history' },
  { href: '/plans', text: 'plans.title', icon: 'plans' },
  { href: '/settings', text: 'settings.title', icon: 'settings' },
] as const;

export default function More() {
  const { t } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const switchRole = useSwitchRole();

  return (
    <Screen title={t('tab.more')}>
      {links.map(({ href, text, icon }) => (
        <Button key={href} label={t(text)} icon={icon} kind="secondary" onPress={() => router.navigate(href)} />
      ))}
      <OptionButtons
        title={t('role.title')}
        value={settings.role}
        onChange={switchRole}
        options={[
          { value: 'patient', label: t('role.patient') },
          { value: 'family', label: t('role.family') },
        ]}
      />
      <OptionButtons
        title={t('demo.mode')}
        value={settings.demoMode ? 'on' : 'off'}
        onChange={(value) => updateSettings({ demoMode: value === 'on' })}
        options={[
          { value: 'on', label: t('common.on') },
          { value: 'off', label: t('common.off') },
        ]}
      />
      <Notice text={t('safety.note')} />
    </Screen>
  );
}
