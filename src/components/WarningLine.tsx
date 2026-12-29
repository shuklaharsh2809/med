import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Icon } from './Icon';

/** A warning inside a card or form. Use Notice when it stands alone. */
export function WarningLine({ text }: { text: string }) {
  return (
    <View style={styles.row}>
      <Icon name="alert" color="coral" />
      <AppText variant="strong" color="coralDark" style={styles.text}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.small },
  text: { flex: 1 },
});
