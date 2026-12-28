import * as SplashScreen from 'expo-splash-screen';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { translate } from '@/i18n/translate';

import type { Database } from './database';
import { openPhoneDatabase } from './expo-database';
import { migrate } from './migrations';
import { prepareFirstLaunch } from './sample-data';
import { defaultSettings, loadSettings, saveSettings, type Settings } from './settings';
import { SettingsProvider } from './settings-context';

type Storage = { database: Database; settings: Settings };

const DatabaseContext = createContext<Database | null>(null);

async function prepareDatabase() {
  const database = await openPhoneDatabase();
  await migrate(database);
  await prepareFirstLaunch(database, Date.now());
  return database;
}

// Android can mount the app twice in one run. Both must share one database and one write queue.
let opening: Promise<Database> | null = null;

async function openStorage(): Promise<Storage> {
  opening ??= prepareDatabase();
  try {
    const database = await opening;
    return { database, settings: await loadSettings(database) };
  } catch (error) {
    opening = null; // let the next attempt start again
    throw error;
  }
}

const nothingToSave = async () => {};

/** Opens the saved data before showing anything. The splash screen stays up until then. */
export function StorageProvider({ children }: { children: ReactNode }) {
  const [storage, setStorage] = useState<Storage | 'failed' | null>(null);

  useEffect(() => {
    openStorage()
      .then(setStorage)
      .catch((error: unknown) => {
        console.error('Could not open storage', error);
        setStorage('failed');
      })
      .finally(() => SplashScreen.hide());
  }, []);

  if (storage === null) return null;

  if (storage === 'failed') {
    // The saved language is unknown here, so show both.
    return (
      <SettingsProvider initial={defaultSettings} save={nothingToSave}>
        <Screen title={translate('en', 'app.name')}>
          <Notice tone="alert" text={translate('hi', 'error.open')} />
          <Notice tone="alert" text={translate('en', 'error.open')} />
        </Screen>
      </SettingsProvider>
    );
  }

  const { database, settings } = storage;
  return (
    <DatabaseContext value={database}>
      <SettingsProvider
        initial={settings}
        save={(changes) => database.write((writer) => saveSettings(writer, changes))}>
        {children}
      </SettingsProvider>
    </DatabaseContext>
  );
}

export function useDatabase() {
  const database = use(DatabaseContext);
  if (!database) throw new Error('useDatabase needs a StorageProvider');
  return database;
}
