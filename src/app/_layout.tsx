import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { DoseReminder } from '@/components/DoseReminder';
import { useSettings } from '@/data/settings-context';
import { StorageProvider } from '@/data/StorageProvider';
import { RemindersProvider } from '@/services/RemindersProvider';

SplashScreen.preventAutoHideAsync();

/** Only Welcome can be opened until setup is finished, and never after that. */
function Screens() {
  const { setupComplete } = useSettings().settings;
  return (
    <>
      {setupComplete && <DoseReminder />}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!setupComplete}>
          <Stack.Screen name="welcome" />
        </Stack.Protected>
        <Stack.Protected guard={setupComplete}>
          <Stack.Screen name="(tabs)" />
          {/* A stray swipe must not throw away a half-filled form. It has its own Back button. */}
          <Stack.Screen name="medicine/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="settings" />
          <Stack.Screen name="history" />
          <Stack.Screen name="plans" />
          <Stack.Screen name="prescriptions" />
          <Stack.Screen name="prescription/[id]" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <StorageProvider>
      <RemindersProvider>
        <StatusBar style="dark" />
        <Screens />
      </RemindersProvider>
    </StorageProvider>
  );
}
