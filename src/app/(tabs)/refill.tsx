import { AppText } from '@/components/AppText';
import { Notice } from '@/components/Notice';
import { RefillCard } from '@/components/RefillCard';
import { Screen } from '@/components/Screen';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

export default function Refill() {
  const { t } = useLanguage();
  const { medicines, access } = useReminders();
  const isLoaded = access !== null;
  return (
    <Screen title={t('tab.refill')}>
      <Notice text={t('safety.refill')} />
      <SharedWithFamily>
        {isLoaded && medicines.length === 0 && <AppText>{t('medicine.empty')}</AppText>}
        {medicines.map((medicine) => (
          <RefillCard key={medicine.id} medicine={medicine} />
        ))}
      </SharedWithFamily>
    </Screen>
  );
}
