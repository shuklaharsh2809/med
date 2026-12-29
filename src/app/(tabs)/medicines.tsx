import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { MedicineCard } from '@/components/MedicineCard';
import { Screen } from '@/components/Screen';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

export default function Medicines() {
  const { t } = useLanguage();
  const { medicines, access } = useReminders();
  const isLoaded = access !== null;
  return (
    <Screen title={t('tab.medicines')}>
      <SharedWithFamily>
        <Button label={t('medicine.add')} icon="add" onPress={() => router.navigate('/medicine/new')} />
        {isLoaded && medicines.length === 0 && <AppText>{t('medicine.empty')}</AppText>}
        {medicines.map((medicine) => (
          <MedicineCard key={medicine.id} medicine={medicine} />
        ))}
      </SharedWithFamily>
    </Screen>
  );
}
