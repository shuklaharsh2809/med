import { History } from '@/components/History';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { SubScreen } from '@/components/SubScreen';
import { useLanguage } from '@/i18n/language';

export default function HistoryScreen() {
  const { t } = useLanguage();
  return (
    <SubScreen title={t('history.title')}>
      <SharedWithFamily>
        <History />
      </SharedWithFamily>
    </SubScreen>
  );
}
