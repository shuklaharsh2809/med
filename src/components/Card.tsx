import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, type ColorName } from '@/theme/colors';
import { radius, spacing } from '@/theme/sizes';

export type CardTone = 'plain' | 'due' | 'alert';

const looks: Record<CardTone, { background: ColorName; border: ColorName }> = {
  plain: { background: 'surface', border: 'surface' },
  due: { background: 'amber', border: 'amber' },
  alert: { background: 'surface', border: 'coral' },
};

type Props = { tone?: CardTone; children: ReactNode };

export function Card({ tone = 'plain', children }: Props) {
  const look = looks[tone];
  return (
    <View style={[styles.card, { backgroundColor: colors[look.background], borderColor: colors[look.border] }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 2, padding: spacing.large, gap: spacing.medium },
});
