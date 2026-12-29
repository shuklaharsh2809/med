import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors } from '@/theme/colors';
import { minButtonHeight, radius, spacing, textStyles } from '@/theme/sizes';
import { useTextSize } from '@/theme/text-size';

import { AppText } from './AppText';
import { WarningLine } from './WarningLine';

type FieldProps = { label: string; error?: string | null; help?: string; children: ReactNode };

/** A label above, the control, then what is wrong with it in words. */
export function Field({ label, error, help, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="heading">{label}</AppText>
      {help && <AppText>{help}</AppText>}
      {children}
      {error && (
        <View accessibilityLiveRegion="polite">
          <WarningLine text={error} />
        </View>
      )}
    </View>
  );
}

type TextFieldProps = Omit<FieldProps, 'children'> &
  Pick<TextInputProps, 'value' | 'onChangeText' | 'keyboardType' | 'autoCapitalize'> & {
    children?: ReactNode;
  };

export function TextField({ label, error, help, children, ...input }: TextFieldProps) {
  const { scale } = useTextSize();
  return (
    <Field label={label} error={error} help={help}>
      <TextInput
        {...input}
        accessibilityLabel={label}
        accessibilityHint={error ?? help}
        autoCorrect={false}
        // Wraps long text instead of hiding part of it. The return key closes the keyboard.
        multiline={!input.keyboardType}
        // Typing a new number replaces the old one, so 40 cannot become 405 by accident.
        selectTextOnFocus={!!input.keyboardType}
        submitBehavior="blurAndSubmit"
        style={[
          styles.input,
          { fontSize: textStyles.strong.fontSize * scale, borderColor: colors[error ? 'coral' : 'tealDark'] },
        ]}
      />
      {children}
    </Field>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.medium },
  input: {
    minHeight: minButtonHeight,
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.medium,
    borderWidth: 2,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
    color: colors.ink,
    fontWeight: textStyles.strong.fontWeight,
  },
});
