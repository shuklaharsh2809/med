import type { Medicine } from '@/engine/types';
import { useLanguage } from '@/i18n/language';

import { Notice } from './Notice';
import { useStockWarnings } from './useStockWarnings';

type Props = { medicine: Medicine; now: number };

/** Low stock and expiry warnings with the medicine's name. Shows nothing when all is well. */
export function StockNotices({ medicine, now }: Props) {
  const { t } = useLanguage();
  return useStockWarnings(medicine, now).map((text) => (
    <Notice key={text} tone="alert" text={t('stock.for', { medicine: medicine.name, text })} />
  ));
}
