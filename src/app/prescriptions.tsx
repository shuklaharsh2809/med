import { Prescriptions } from '@/components/Prescriptions';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { SubScreen } from '@/components/SubScreen';
import { useLanguage } from '@/i18n/language';

export default function PrescriptionsScreen() {
  const { t } = useLanguage();
  return (
    <SubScreen title={t('prescriptions.title')}>
      <SharedWithFamily>
        <Prescriptions />
      </SharedWithFamily>
    </SubScreen>
  );
}
