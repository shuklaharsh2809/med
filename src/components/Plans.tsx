import { StyleSheet, View } from 'react-native';

import type { TextKey } from '@/i18n/en';
import { useLanguage } from '@/i18n/language';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Card } from './Card';
import { Notice } from './Notice';

const plans: { name: TextKey; price: number; about: TextKey }[] = [
  { name: 'plans.basic', price: 0, about: 'plans.basicAbout' },
  { name: 'plans.premium', price: 99, about: 'plans.premiumAbout' },
  { name: 'plans.familyCare', price: 199, about: 'plans.familyCareAbout' },
];

/** For showing only. Nothing can be bought, and no plan locks anything. */
export function Plans() {
  const { t } = useLanguage();
  return (
    <>
      <Notice text={`${t('plans.noPayment')} ${t('plans.allOpen')}`} />
      {plans.map(({ name, price, about }) => (
        <Card key={name}>
          <View accessible style={styles.plan}>
            <AppText variant="heading">{t(name)}</AppText>
            <AppText variant="time">{price === 0 ? t('plans.free') : t('plans.perMonth', { price })}</AppText>
            <AppText>{t(about)}</AppText>
          </View>
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({ plan: { gap: spacing.small } });
