import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { toDateKey } from '@/engine/dates';
import { daysLeft, isLowStock, parseAmount } from '@/engine/stock';
import type { Medicine } from '@/engine/types';
import { formatDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';
import { StockForm } from './StockForm';
import { useStockLeft, useStockWarnings } from './useStockWarnings';
import { WarningLine } from './WarningLine';

export function RefillCard({ medicine }: { medicine: Medicine }) {
  const { t } = useLanguage();
  const { now, refillRequests, requestRefill, receiveStock } = useReminders();
  const [isUpdating, setIsUpdating] = useState(false);
  const warnings = useStockWarnings(medicine, now);
  const stockLeft = useStockLeft(medicine);
  const { id, name } = medicine;
  const request = refillRequests.find((item) => item.medicineId === id);
  const details = [
    stockLeft,
    // The low stock warning already says how many days are left.
    ...(isLowStock(medicine) ? [] : [t('stock.days', { days: daysLeft(medicine) })]),
  ];
  const sent = request && [
    t('refill.sent'),
    request.pharmacyName,
    formatDate(toDateKey(request.requestedAt)),
  ];

  const save = async (received: string) => {
    if (await receiveStock(id, parseAmount(received) ?? 0)) setIsUpdating(false);
  };

  return (
    <Card tone={warnings.length > 0 ? 'alert' : 'plain'}>
      <View
        accessible
        accessibilityLabel={[name, ...details, ...warnings, ...(sent ?? [])].join(', ')}
        style={styles.details}>
        <AppText variant="heading">{name}</AppText>
        {details.map((text) => (
          <AppText key={text}>{text}</AppText>
        ))}
        {warnings.map((text) => (
          <WarningLine key={text} text={text} />
        ))}
        {sent && (
          <View style={styles.sent}>
            <Icon name="tick" color="teal" />
            <View style={styles.sentText}>
              <AppText variant="strong" color="tealDark">
                {sent[0]}
              </AppText>
              <AppText>{sent[1]}</AppText>
              <AppText>{sent[2]}</AppText>
            </View>
          </View>
        )}
      </View>
      {isUpdating ? (
        <StockForm onSave={save} onCancel={() => setIsUpdating(false)} />
      ) : (
        <>
          {!request && (
            <Button
              label={t('refill.request')}
              spokenLabel={t('stock.for', { medicine: name, text: t('refill.request') })}
              icon="refill"
              onPress={() => void requestRefill(id)}
            />
          )}
          <Button
            label={t('refill.updateStock')}
            spokenLabel={t('stock.for', { medicine: name, text: t('refill.updateStock') })}
            icon="add"
            kind={request ? 'primary' : 'secondary'}
            onPress={() => setIsUpdating(true)}
          />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  details: { gap: spacing.small },
  sent: { flexDirection: 'row', gap: spacing.small },
  sentText: { flex: 1 },
});
