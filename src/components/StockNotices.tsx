import { toDateKey } from '@/engine/dates';
import { daysLeft, expiryState, isLowStock } from '@/engine/stock';
import type { Medicine } from '@/engine/types';
import { useLanguage } from '@/i18n/language';

import { Notice } from './Notice';

type Props = { medicine: Medicine; now: number };

/** Low stock and expiry warnings. Shows nothing when all is well. */
export function StockNotices({ medicine, now }: Props) {
  const { t } = useLanguage();
  const expiry = expiryState(medicine, toDateKey(now));
  const warnings = [
    isLowStock(medicine) && t('stock.low', { days: daysLeft(medicine) }),
    expiry.state === 'soon' && t('stock.expiring', { days: expiry.days }),
    expiry.state === 'expired' && t('safety.expired'),
  ].filter((text) => text !== false);
  return warnings.map((text) => (
    <Notice key={text} tone="alert" text={t('stock.for', { medicine: medicine.name, text })} />
  ));
}
