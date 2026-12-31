import { StyleSheet, View } from 'react-native';

import { toTime } from '@/engine/dates';
import type { HistoryDay } from '@/engine/history';
import { getStatus } from '@/engine/status';
import type { Dose } from '@/engine/types';
import { formatDate, formatTime } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Card } from './Card';
import { StatusBadge } from './StatusBadge';

function HistoryRow({ dose, now }: { dose: Dose; now: number }) {
  const { t } = useLanguage();
  const status = getStatus(dose, now);
  const what = [
    formatTime(dose.time),
    dose.medicineName,
    dose.source === 'demo' ? t('demo.label') : null,
  ].filter(Boolean);
  const later =
    dose.takenAt !== null && dose.notConfirmedAt !== null
      ? t('dose.confirmedLater', { time: formatTime(toTime(dose.takenAt)) })
      : null;
  return (
    <View
      accessible
      accessibilityLabel={[...what, t(`status.${status}`), later].filter(Boolean).join(', ')}
      style={styles.row}>
      <AppText variant="strong">{what.join(', ')}</AppText>
      <StatusBadge status={status} />
      {later && <AppText>{later}</AppText>}
    </View>
  );
}

export function HistoryDayCard({ day, now }: { day: HistoryDay; now: number }) {
  return (
    <Card>
      <AppText variant="heading">{formatDate(day.date)}</AppText>
      {day.doses.map((dose) => (
        <HistoryRow key={dose.id} dose={dose} now={now} />
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({ row: { gap: 2, paddingBottom: spacing.small } });
