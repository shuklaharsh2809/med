import { createContext, use, useCallback, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { translate } from '@/i18n/translate';

import type { Settings } from './settings';

type SettingsValue = { settings: Settings; updateSettings: (changes: Partial<Settings>) => void };

const SettingsContext = createContext<SettingsValue | null>(null);

type Props = { initial: Settings; save: (changes: Partial<Settings>) => Promise<void>; children: ReactNode };

export function SettingsProvider({ initial, save, children }: Props) {
  const [settings, setSettings] = useState(initial);

  const { language } = settings;
  const updateSettings = useCallback(
    (changes: Partial<Settings>) => {
      setSettings((current) => ({ ...current, ...changes }));
      save(changes).catch(() => {
        Alert.alert(translate(changes.language ?? language, 'error.save'));
      });
    },
    [language, save],
  );

  return <SettingsContext value={{ settings, updateSettings }}>{children}</SettingsContext>;
}

export function useSettings() {
  const value = use(SettingsContext);
  if (!value) throw new Error('useSettings needs a SettingsProvider');
  return value;
}
