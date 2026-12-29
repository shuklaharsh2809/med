import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { toDateKey } from '@/engine/dates';
import type { Medicine } from '@/engine/types';
import { formatAmount, formatDate, formatTime } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Confirm } from './Confirm';
import { useStockWarnings } from './useStockWarnings';
import { WarningLine } from './WarningLine';

export function MedicineCard({ medicine }: { medicine: Medicine }) {
  const { t } = useLanguage();
  const { now, removeMedicine } = useReminders();
  const [isAsking, setIsAsking] = useState(false);
  const warnings = useStockWarnings(medicine, now);
  const { id, name, startDate, endDate } = medicine;
  const amount = formatAmount(medicine.stock);
  const details = [
    medicine.times.map(formatTime).join(', '),
    t(`food.${medicine.food}`),
    startDate > toDateKey(now) && t('medicine.starts', { date: formatDate(startDate) }),
    endDate !== null && t('medicine.ends', { date: formatDate(endDate) }),
    t('stock.left', { count: medicine.unit === 'ml' ? `${amount} ml` : amount }),
    t('medicine.expiryLine', { date: formatDate(medicine.expiryDate) }),
  ].filter((text) => text !== false);

  return (
    <Card tone={warnings.length > 0 ? 'alert' : 'plain'}>
      <View
        accessible
        accessibilityLabel={[name, medicine.doseText, ...details, ...warnings].join(', ')}
        style={styles.details}>
        <AppText variant="heading">{name}</AppText>
        <AppText variant="strong">{medicine.doseText}</AppText>
        {details.map((text) => (
          <AppText key={text}>{text}</AppText>
        ))}
        {warnings.map((text) => (
          <WarningLine key={text} text={text} />
        ))}
      </View>
      {isAsking ? (
        <Confirm
          question={t('medicine.removeTitle', { medicine: name })}
          details={t('medicine.removeBody')}
          yes={t('medicine.remove')}
          no={t('form.cancel')}
          onYes={() => {
            setIsAsking(false);
            void removeMedicine(id);
          }}
          onNo={() => setIsAsking(false)}
        />
      ) : (
        <>
          <Button
            label={t('medicine.edit')}
            spokenLabel={t('medicine.editFor', { medicine: name })}
            icon="edit"
            onPress={() => router.navigate({ pathname: '/medicine/[id]', params: { id } })}
          />
          <Button
            label={t('medicine.remove')}
            spokenLabel={t('medicine.removeFor', { medicine: name })}
            icon="remove"
            kind="secondary"
            onPress={() => setIsAsking(true)}
          />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({ details: { gap: spacing.small } });
