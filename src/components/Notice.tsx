import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Card } from './Card';
import { Icon } from './Icon';

type Props = { text: string; tone?: 'info' | 'alert' };

export function Notice({ text, tone = 'info' }: Props) {
  const isAlert = tone === 'alert';
  return (
    <Card tone={isAlert ? 'alert' : 'plain'}>
      <View style={styles.row}>
        <Icon name={isAlert ? 'alert' : 'info'} color={isAlert ? 'coral' : 'teal'} />
        <AppText color={isAlert ? 'coralDark' : 'ink'} style={styles.text}>
          {text}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.medium },
  text: { flex: 1 },
});
