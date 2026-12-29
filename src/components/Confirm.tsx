import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  question: string;
  details?: string;
  yes: string;
  no: string;
  onYes: () => void;
  onNo: () => void;
};

/** Asks inside the screen, because the text in the phone's own pop-ups is too small. */
export function Confirm({ question, details, yes, no, onYes, onNo }: Props) {
  return (
    <View style={styles.confirm}>
      <View accessibilityLiveRegion="assertive" style={styles.confirm}>
        <AppText variant="heading">{question}</AppText>
        {details && <AppText>{details}</AppText>}
      </View>
      <Button label={yes} kind="alert" onPress={onYes} />
      <Button label={no} kind="secondary" onPress={onNo} />
    </View>
  );
}

const styles = StyleSheet.create({ confirm: { gap: spacing.medium } });
