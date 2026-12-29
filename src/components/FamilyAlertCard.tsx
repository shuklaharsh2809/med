import { StyleSheet, View } from 'react-native';

import { toDateKey } from '@/engine/dates';
import type { Dose } from '@/engine/types';
import { formatDate, formatTime } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Card } from './Card';
import { WarningLine } from './WarningLine';

type Props = { dose: Dose; patientName: string; now: number };

/** Tells the family that nobody has confirmed a dose. It never says the medicine was not taken. */
export function FamilyAlertCard({ dose, patientName, now }: Props) {
  const { t } = useLanguage();
  const time = formatTime(dose.time);
  const when = dose.date === toDateKey(now) ? time : `${time}, ${formatDate(dose.date)}`;
  const demo = dose.source === 'demo' ? t('demo.label') : null;
  const sentence = [t('family.alert'), patientName, dose.medicineName, when, demo, t('safety.missedDose')];
  return (
    <Card tone="alert">
      <View accessible accessibilityLabel={sentence.filter(Boolean).join(', ')} style={styles.details}>
        <WarningLine text={t('family.alert')} />
        <AppText variant="strong">{patientName}</AppText>
        <AppText variant="heading">{dose.medicineName}</AppText>
        <AppText variant="heading">{when}</AppText>
        {demo && <AppText variant="label">{demo}</AppText>}
        <AppText>{t('safety.missedDose')}</AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({ details: { gap: spacing.small } });
