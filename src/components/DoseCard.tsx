import { StyleSheet, View } from 'react-native';

import { canConfirm, canSnooze } from '@/engine/actions';
import { toTime } from '@/engine/dates';
import { getStatus } from '@/engine/status';
import type { Dose, DoseStatus } from '@/engine/types';
import { formatTime } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card, type CardTone } from './Card';
import { StatusBadge } from './StatusBadge';

const tones: Record<DoseStatus, CardTone> = { upcoming: 'plain', due: 'due', taken: 'plain', notConfirmed: 'alert' };

type Props = { dose: Dose; canAnswer: boolean };

export function DoseCard({ dose, canAnswer }: Props) {
  const { t } = useLanguage();
  const { now, confirm, snooze } = useReminders();
  const status = getStatus(dose, now);
  const time = formatTime(dose.time);
  const food = t(`food.${dose.food}`);
  const again =
    status === 'upcoming' && dose.snoozeCount > 0
      ? t('dose.again', { time: formatTime(toTime(dose.cycleStartAt)) })
      : null;
  const confirmedLater =
    dose.takenAt !== null && dose.notConfirmedAt !== null
      ? t('dose.confirmedLater', { time: formatTime(toTime(dose.takenAt)) })
      : null;
  const demo = dose.source === 'demo' ? t('demo.label') : null;
  const sentence = [time, dose.medicineName, dose.doseText, food, t(`status.${status}`), again, confirmedLater, demo];

  return (
    <Card tone={tones[status]}>
      <View accessible accessibilityLabel={sentence.filter(Boolean).join(', ')} style={styles.details}>
        <View style={styles.top}>
          <StatusBadge status={status} />
          {demo && <AppText variant="label">{demo}</AppText>}
        </View>
        <AppText variant="time">{time}</AppText>
        <AppText variant={status === 'due' ? 'time' : 'heading'}>{dose.medicineName}</AppText>
        <AppText variant="strong">{dose.doseText}</AppText>
        <AppText>{food}</AppText>
        {again && <AppText>{again}</AppText>}
        {confirmedLater && <AppText>{confirmedLater}</AppText>}
      </View>
      {canAnswer && status === 'notConfirmed' && <AppText>{t('safety.missedDose')}</AppText>}
      {canAnswer && canConfirm(dose, now) && (
        <Button
          label={t(status === 'notConfirmed' ? 'dose.takenLate' : 'dose.markTaken')}
          icon="tick"
          onPress={() => confirm(dose.id)}
        />
      )}
      {canAnswer && canSnooze(dose, now) && (
        <Button label={t('dose.later')} icon="clock" kind="secondary" onPress={() => snooze(dose.id)} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  details: { gap: spacing.small },
  top: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.small },
});
