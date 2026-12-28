import { openDatabaseAsync } from 'expo-sqlite';

import { createDatabase, type Database } from './database';

export async function openPhoneDatabase(): Promise<Database> {
  // A shared connection would mix transactions if the app's code is loaded twice.
  const sqlite = await openDatabaseAsync('medalert.db', { useNewConnection: true });
  await sqlite.execAsync('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  return createDatabase({
    all: (sql, params = []) => sqlite.getAllAsync(sql, params),
    first: (sql, params = []) => sqlite.getFirstAsync(sql, params),
    run: async (sql, params = []) => {
      await sqlite.runAsync(sql, params);
    },
    exec: (script) => sqlite.execAsync(script),
  });
}
