import { toDateKey } from '@/engine/dates';
import { daysLeft, expiryState, isLowStock } from '@/engine/stock';
import type { Medicine } from '@/engine/types';
import { useLanguage } from '@/i18n/language';

/** Low stock and expiry warnings in words. Empty when all is well. */
export function useStockWarnings(medicine: Medicine, now: number) {
  const { t } = useLanguage();
  const expiry = expiryState(medicine, toDateKey(now));
  return [
    isLowStock(medicine) && t('stock.low', { days: daysLeft(medicine) }),
    expiry.state === 'soon' &&
      (expiry.days === 0 ? t('stock.expiresToday') : t('stock.expiring', { days: expiry.days })),
    expiry.state === 'expired' && t('safety.expired'),
  ].filter((text) => text !== false);
}
