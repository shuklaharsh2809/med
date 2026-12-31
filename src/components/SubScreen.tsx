import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { useLanguage } from '@/i18n/language';

import { Button } from './Button';
import { Screen } from './Screen';

/** A screen opened from More. It covers the tabs, so it has its own Back button. */
export function SubScreen({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <Screen title={title} hasTabs={false}>
      <Button label={t('form.back')} icon="back" kind="secondary" onPress={() => router.back()} />
      {children}
    </Screen>
  );
}
