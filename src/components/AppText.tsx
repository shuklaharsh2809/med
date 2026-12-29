import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { colors, type ColorName } from '@/theme/colors';
import { textStyles, type TextVariant } from '@/theme/sizes';
import { useTextSize } from '@/theme/text-size';

type Props = TextProps & { variant?: TextVariant; color?: ColorName };

// Android enlarges big values less than small ones, so a fixed line height falls behind
// the text at large phone font settings and clips Hindi. Its own line height is safe.
const setsLineHeight = Platform.OS === 'ios';

/** All text goes through here so the text size setting applies everywhere. */
export function AppText({ variant = 'body', color = 'ink', style, ...rest }: Props) {
  const { scale } = useTextSize();
  const { fontSize, lineHeight, fontWeight } = textStyles[variant];
  return (
    <Text
      accessibilityRole={variant === 'heading' ? 'header' : undefined}
      {...rest}
      style={[
        styles.room,
        { color: colors[color], fontSize: fontSize * scale, fontWeight },
        setsLineHeight && { lineHeight: lineHeight * scale },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  // Some Hindi marks reach past the edge of their word and would be cut off without this.
  room: { paddingHorizontal: 4, marginHorizontal: -4 },
});
