import { StyleSheet, View } from 'react-native';

import type { DoseStatus } from '@/engine/types';
import type { TextKey } from '@/i18n/en';
import { useLanguage } from '@/i18n/language';
import type { ColorName } from '@/theme/colors';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Look = { text: TextKey; icon: IconName; iconColor: ColorName; textColor: ColorName };

const looks: Record<DoseStatus, Look> = {
  upcoming: { text: 'status.upcoming', icon: 'clock', iconColor: 'tealDark', textColor: 'tealDark' },
  due: { text: 'status.due', icon: 'bell', iconColor: 'ink', textColor: 'ink' },
  taken: { text: 'status.taken', icon: 'tick', iconColor: 'teal', textColor: 'tealDark' },
  notConfirmed: { text: 'status.notConfirmed', icon: 'alert', iconColor: 'coral', textColor: 'coralDark' },
};

export function StatusBadge({ status }: { status: DoseStatus }) {
  const { t } = useLanguage();
  const look = looks[status];
  return (
    <View style={styles.badge}>
      <Icon name={look.icon} color={look.iconColor} />
      <AppText variant="strong" color={look.textColor} style={styles.text}>
        {t(look.text)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  text: { flexShrink: 1 },
});
