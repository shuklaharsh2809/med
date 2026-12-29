import { Pressable, StyleSheet } from 'react-native';

import { colors, type ColorName } from '@/theme/colors';
import { minButtonHeight, radius, spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Kind = 'primary' | 'secondary' | 'alert';

const looks: Record<Kind, { background: ColorName; border: ColorName; text: ColorName }> = {
  primary: { background: 'tealDark', border: 'tealDark', text: 'surface' },
  secondary: { background: 'surface', border: 'tealDark', text: 'tealDark' },
  alert: { background: 'coralDark', border: 'coralDark', text: 'surface' },
};

type Props = {
  label: string;
  /** For screen readers, when the label alone does not say which item it acts on. */
  spokenLabel?: string;
  onPress: () => void;
  kind?: Kind;
  icon?: IconName;
  selected?: boolean;
};

export function Button({ label, spokenLabel = label, onPress, kind = 'primary', icon, selected }: Props) {
  const look = looks[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spokenLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors[look.background], borderColor: colors[look.border] },
        pressed && styles.pressed,
      ]}>
      {icon && <Icon name={icon} color={look.text} />}
      <AppText variant="strong" color={look.text} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: minButtonHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.medium,
    borderWidth: 2,
    borderRadius: radius.button,
  },
  pressed: { opacity: 0.8 },
  label: { flexShrink: 1, textAlign: 'center' },
});
