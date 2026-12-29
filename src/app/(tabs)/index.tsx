import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DoseCard } from '@/components/DoseCard';
import { ReminderAccessNotice } from '@/components/ReminderAccessNotice';
import { Screen } from '@/components/Screen';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { StockNotices } from '@/components/StockNotices';
import { useSettings } from '@/data/settings-context';
import { dosesForToday } from '@/engine/today';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

export default function Today() {
  const { t } = useLanguage();
  const { role, demoMode } = useSettings().settings;
  const { doses, medicines, now, access, triggerDemo } = useReminders();
  const isPatient = role === 'patient';
  const todays = dosesForToday(doses, now);
  const isLoaded = access !== null;

  return (
    <Screen title={t('tab.today')}>
      {isPatient && <ReminderAccessNotice />}
      {isPatient && demoMode && <Button label={t('demo.trigger')} icon="bell" kind="secondary" onPress={triggerDemo} />}
      <SharedWithFamily>
        {isLoaded && todays.length === 0 && (
          <>
            <AppText>{t('today.empty')}</AppText>
            <Button label={t('medicine.add')} icon="add" onPress={() => router.navigate('/medicine/new')} />
          </>
        )}
        {todays.map((dose) => (
          <DoseCard key={dose.id} dose={dose} canAnswer={isPatient} />
        ))}
        {medicines.map((medicine) => (
          <StockNotices key={medicine.id} medicine={medicine} now={now} />
        ))}
      </SharedWithFamily>
    </Screen>
  );
}
