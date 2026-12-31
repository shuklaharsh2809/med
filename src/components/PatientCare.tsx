import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

import { useSettings } from '@/data/settings-context';
import { dosesForToday } from '@/engine/today';
import type { Patient } from '@/engine/types';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

import { AppText } from './AppText';
import { Card } from './Card';
import { DoseCard } from './DoseCard';
import { FamilyAlertCard } from './FamilyAlertCard';
import { Notice } from './Notice';

/** What the family sees about one patient. Nothing here can change a dose. */
export function PatientCare({ patient }: { patient: Patient }) {
  const { t } = useLanguage();
  const { role } = useSettings().settings;
  const { doses, openAlerts, now } = useReminders();
  // Someone who started empty has not given a name.
  const name = patient.name || t('role.patient');
  const isShared = patient.familyPermission;
  const alerts = isShared ? openAlerts.filter((dose) => dose.patientId === patient.id) : [];
  const todays = dosesForToday(doses, now).filter((dose) => dose.patientId === patient.id);

  const newest = alerts[0];
  const newestId = newest?.id;
  const spoken = newest && `${t('family.alert')}. ${name}, ${newest.medicineName}`;
  useEffect(() => {
    if (role === 'family' && newestId && spoken) AccessibilityInfo.announceForAccessibility(spoken);
  }, [role, newestId, spoken]);

  if (!isShared) return <Notice text={t('family.sharingOff')} />;
  return (
    <>
      <Card>
        <AppText variant="heading">{name}</AppText>
        {patient.city !== '' && <AppText>{t('patient.about', { age: patient.age, city: patient.city })}</AppText>}
      </Card>
      {alerts.length === 0 && <Notice text={t('family.noAlerts')} />}
      {alerts.map((dose) => (
        <FamilyAlertCard key={dose.id} dose={dose} patientName={name} now={now} />
      ))}
      <AppText variant="heading">{t('family.todayDoses')}</AppText>
      {todays.length === 0 && <AppText>{t('today.empty')}</AppText>}
      {todays.map((dose) => (
        <DoseCard key={dose.id} dose={dose} canAnswer={false} />
      ))}
    </>
  );
}
