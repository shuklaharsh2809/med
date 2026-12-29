import { PatientCare } from '@/components/PatientCare';
import { Screen } from '@/components/Screen';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

export default function Family() {
  const { t } = useLanguage();
  const { patients } = useReminders();
  return (
    <Screen title={t('tab.family')}>
      <SharedWithFamily>
        {patients.map((patient) => (
          <PatientCare key={patient.id} patient={patient} />
        ))}
      </SharedWithFamily>
    </Screen>
  );
}
