import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { StorageProvider } from '@/data/StorageProvider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <StorageProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </StorageProvider>
  );
}
