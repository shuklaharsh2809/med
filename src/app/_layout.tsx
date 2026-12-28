import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LanguageProvider } from '@/i18n/language';
import { TextSizeProvider } from '@/theme/text-size';

export default function RootLayout() {
  return (
    <LanguageProvider>
      <TextSizeProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </TextSizeProvider>
    </LanguageProvider>
  );
}
