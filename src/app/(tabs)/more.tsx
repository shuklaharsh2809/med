import { Notice } from '@/components/Notice';
import { OptionButtons } from '@/components/OptionButtons';
import { Screen } from '@/components/Screen';
import { useSettings } from '@/data/settings-context';
import { useLanguage } from '@/i18n/language';
import { useSwitchRole } from '@/services/useSwitchRole';
import { useTextSize } from '@/theme/text-size';

export default function More() {
  const { t, language, setLanguage } = useLanguage();
  const { textSize, setTextSize } = useTextSize();
  const { settings, updateSettings } = useSettings();
  const switchRole = useSwitchRole();

  return (
    <Screen title={t('tab.more')}>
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
      {/* Language and text size move to Settings in task 3.2. */}
      <OptionButtons
        title={t('settings.language')}
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'hi', label: t('language.hi') },
          { value: 'en', label: t('language.en') },
        ]}
      />
      <OptionButtons
        title={t('settings.textSize')}
        value={textSize}
        onChange={setTextSize}
        options={[
          { value: 'normal', label: t('textSize.normal') },
          { value: 'large', label: t('textSize.large') },
          { value: 'xlarge', label: t('textSize.xlarge') },
        ]}
      />
      <Notice text={t('safety.note')} />
    </Screen>
  );
}
