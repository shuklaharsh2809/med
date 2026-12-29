import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';

type Props<T extends string> = {
  title: string;
  options: { value: T; label: string }[];
  /** Null until the user has chosen. */
  value: T | null;
  onChange: (value: T) => void;
};

/** One choice from a short list. The chosen one has a tick as well as a colour. */
export function OptionButtons<T extends string>({ title, options, value, onChange }: Props<T>) {
  return (
    <View style={styles.group}>
      <AppText variant="heading">{title}</AppText>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Button
            key={option.value}
            label={option.label}
            kind={selected ? 'primary' : 'secondary'}
            icon={selected ? 'tick' : undefined}
            selected={selected}
            onPress={() => onChange(option.value)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({ group: { gap: spacing.medium } });
