import { DisplaySettings } from '@/components/settings/DisplaySettings';
import { PatientSettings } from '@/components/settings/PatientSettings';
import { ReminderStatus } from '@/components/settings/ReminderStatus';
import { VoiceSettings } from '@/components/settings/VoiceSettings';
import { SubScreen } from '@/components/SubScreen';
import { useLanguage } from '@/i18n/language';

export default function SettingsScreen() {
  const { t } = useLanguage();
  return (
    <SubScreen title={t('settings.title')}>
      <DisplaySettings />
      <VoiceSettings />
      <ReminderStatus />
      <PatientSettings />
    </SubScreen>
  );
}
