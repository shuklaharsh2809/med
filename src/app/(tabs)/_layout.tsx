import { router } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useRef } from 'react';

import { TabBar } from '@/components/TabBar';
import { UndoBar } from '@/components/UndoBar';
import { useSettings } from '@/data/settings-context';
import { homeFor } from '@/services/useSwitchRole';

const renderTabBar = (props: BottomTabBarProps) => (
  <>
    <UndoBar />
    <TabBar {...props} />
  </>
);

export default function TabsLayout() {
  const { role } = useSettings().settings;
  const firstRole = useRef(role);

  // The app always starts on Today, so move a family member to their own first screen.
  useEffect(() => {
    if (firstRole.current === 'family') router.replace(homeFor.family);
  }, []);

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="medicines" />
      <Tabs.Screen name="family" />
      <Tabs.Screen name="refill" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
