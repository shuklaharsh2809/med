import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { TextKey } from '@/i18n/en';
import { useLanguage } from '@/i18n/language';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

const tabs: Record<string, { text: TextKey; icon: IconName }> = {
  index: { text: 'tab.today', icon: 'clock' },
  medicines: { text: 'tab.medicines', icon: 'medicine' },
  family: { text: 'tab.family', icon: 'family' },
  refill: { text: 'tab.refill', icon: 'refill' },
  more: { text: 'tab.more', icon: 'more' },
};

/** Tabs are as wide as their word, and move to a second row when large text needs it. */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { t } = useLanguage();
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bar}>
      <View style={styles.row} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const { text, icon } = tabs[route.name];
          const selected = state.index === index;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={t(text)}
              accessibilityState={{ selected }}
              onPress={() => navigateToTab(route.key)}
              style={[styles.tab, selected && styles.selected]}>
              <Icon name={icon} color={selected ? 'teal' : 'ink'} />
              <AppText variant="label" color={selected ? 'tealDark' : 'ink'}>
                {t(text)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.teal },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  tab: {
    flexGrow: 1,
    alignItems: 'center',
    minHeight: 60,
    paddingHorizontal: 4,
    paddingVertical: spacing.small,
    borderTopWidth: 4,
    borderTopColor: colors.surface,
  },
  selected: { borderTopColor: colors.teal },
});
