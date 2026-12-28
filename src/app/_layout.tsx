import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { DoseReminder } from '@/components/DoseReminder';
import { StorageProvider } from '@/data/StorageProvider';
import { RemindersProvider } from '@/services/RemindersProvider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <StorageProvider>
      <RemindersProvider>
        <StatusBar style="dark" />
        <DoseReminder />
        <Stack screenOptions={{ headerShown: false }} />
      </RemindersProvider>
    </StorageProvider>
  );
}
