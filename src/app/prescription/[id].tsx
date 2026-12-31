import { useLocalSearchParams } from 'expo-router';

import { PrescriptionPhoto } from '@/components/PrescriptionPhoto';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { SubScreen } from '@/components/SubScreen';
import { useLanguage } from '@/i18n/language';

export default function PrescriptionScreen() {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <SharedWithFamily whenOff={(notice) => <SubScreen title={t('prescriptions.title')}>{notice}</SubScreen>}>
      <PrescriptionPhoto id={id} />
    </SharedWithFamily>
  );
}
