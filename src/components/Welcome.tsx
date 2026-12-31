import { useState } from 'react';

import { useSettings } from '@/data/settings-context';
import type { Settings } from '@/data/settings';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

import { AppText } from './AppText';
import { Button } from './Button';
import { Notice } from './Notice';
import { OptionButtons } from './OptionButtons';
import { Screen } from './Screen';

type Step = 'language' | 'role' | 'reminders';

/** Shown until setup is finished, and again after all data is deleted. */
export function Welcome() {
  const { t, language, setLanguage } = useLanguage();
  const { updateSettings } = useSettings();
  const { access, patients, startWith, allowNotifications } = useReminders();
  const [step, setStep] = useState<Step>('language');
  if (access === null) return null;

  const start = async (data: 'sample' | 'empty') => {
    if (await startWith(data)) setStep('role');
  };
  const chooseRole = (role: Settings['role']) => {
    updateSettings({ role });
    setStep('reminders');
  };
  const finish = () => updateSettings({ setupComplete: true });
  const allowAndFinish = async () => {
    if (await allowNotifications()) finish();
  };

  if (step === 'role') {
    return (
      <Screen key={step} title={t('role.title')} hasTabs={false}>
        <Button label={t('role.patient')} icon="medicine" onPress={() => chooseRole('patient')} />
        <Button label={t('role.family')} icon="family" onPress={() => chooseRole('family')} />
        <Button label={t('form.back')} kind="secondary" onPress={() => setStep('language')} />
      </Screen>
    );
  }
  if (step === 'reminders') {
    return (
      <Screen key={step} title={t('settings.reminders')} hasTabs={false}>
        {access.notifications ? (
          <>
            <Notice text={t('settings.remindersOn')} />
            <Button label={t('welcome.start')} onPress={finish} />
          </>
        ) : (
          <>
            <Notice text={t('welcome.whyReminders')} />
            <Button label={t('notification.allow')} icon="bell" onPress={() => void allowAndFinish()} />
            <Button label={t('common.notNow')} kind="secondary" onPress={finish} />
          </>
        )}
      </Screen>
    );
  }
  return (
    <Screen key={step} title={t('app.name')} hasTabs={false}>
      <AppText variant="strong">{t('app.tagline')}</AppText>
      <OptionButtons
        title={t('settings.language')}
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'hi', label: t('language.hi') },
          { value: 'en', label: t('language.en') },
        ]}
      />
      {patients.length > 0 ? (
        <Button label={t('form.next')} onPress={() => setStep('role')} />
      ) : (
        <>
          <AppText variant="heading">{t('welcome.data')}</AppText>
          <Button label={t('welcome.loadSample')} onPress={() => void start('sample')} />
          <Button label={t('welcome.startEmpty')} kind="secondary" onPress={() => void start('empty')} />
        </>
      )}
      <Notice text={t('safety.note')} />
    </Screen>
  );
}
