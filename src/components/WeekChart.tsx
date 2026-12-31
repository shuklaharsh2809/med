import { StyleSheet, View } from 'react-native';

import type { DayCount } from '@/engine/history';
import { formatDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Card } from './Card';

/** One bar a day, with its number in words, so nothing depends on colour. */
export function WeekChart({ week }: { week: DayCount[] }) {
  const { t } = useLanguage();
  return (
    <Card>
      <AppText variant="heading">{t('history.week')}</AppText>
      {week.map(({ date, confirmed, total }) => {
        const count = total > 0 ? t('history.count', { confirmed, total }) : t('history.noDoses');
        const day = formatDate(date);
        return (
          <View key={date} accessible accessibilityLabel={`${day}, ${count}`} style={styles.day}>
            <View style={styles.words}>
              <AppText variant="label">{day}</AppText>
              <AppText variant="label" color="tealDark">
                {count}
              </AppText>
            </View>
            {total > 0 && (
              <View style={styles.bar}>
                <View style={[styles.fill, { width: `${(confirmed / total) * 100}%` }]} />
              </View>
            )}
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  day: { gap: 4 },
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.medium },
  bar: {
    height: 20,
    overflow: 'hidden',
    borderRadius: radius.button,
    borderWidth: 2,
    borderColor: colors.teal,
    backgroundColor: colors.surface,
  },
  fill: { height: '100%', backgroundColor: colors.teal },
});
