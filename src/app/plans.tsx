import { Plans } from '@/components/Plans';
import { SubScreen } from '@/components/SubScreen';
import { useLanguage } from '@/i18n/language';

export default function PlansScreen() {
  const { t } = useLanguage();
  return (
    <SubScreen title={t('plans.title')}>
      <Plans />
    </SubScreen>
  );
}
