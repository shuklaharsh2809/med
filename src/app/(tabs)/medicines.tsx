import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { useLanguage } from '@/i18n/language';

export default function Medicines() {
  const { t } = useLanguage();
  return (
    <Screen title={t('tab.medicines')}>
      <SharedWithFamily>
        <Notice text={t('screen.notReady')} />
      </SharedWithFamily>
    </Screen>
  );
}
