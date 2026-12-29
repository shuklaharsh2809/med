import { router } from 'expo-router';
import { useCallback } from 'react';

import type { Settings } from '@/data/settings';
import { useSettings } from '@/data/settings-context';

export const homeFor = { patient: '/', family: '/family' } as const;

/** Changes the role and opens that role's first screen. */
export function useSwitchRole() {
  const { updateSettings } = useSettings();
  return useCallback(
    (role: Settings['role']) => {
      updateSettings({ role });
      router.navigate(homeFor[role]);
    },
    [updateSettings],
  );
}
