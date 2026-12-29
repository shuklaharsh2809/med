import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';

type Props = { title: string; children: ReactNode; /** False for a screen that covers the tabs. */ hasTabs?: boolean };

// The tab bar already leaves room at the bottom.
const withTabs: Edge[] = ['top', 'left', 'right'];
const withoutTabs: Edge[] = [...withTabs, 'bottom'];

export function Screen({ title, children, hasTabs = true }: Props) {
  return (
    <SafeAreaView edges={hasTabs ? withTabs : withoutTabs} style={styles.screen}>
      {/* iPhone makes room for the keyboard itself, and also scrolls to the active field. */}
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === 'android'} style={styles.fill}>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <AppText variant="heading" color="tealDark">
            {title}
          </AppText>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  content: { padding: spacing.large, gap: spacing.large },
});
