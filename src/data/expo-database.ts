import { openDatabaseAsync } from 'expo-sqlite';

import { createWriteQueue, type Database, type Writer } from './database';

export async function openPhoneDatabase(): Promise<Database> {
  const sqlite = await openDatabaseAsync('medalert.db');
  await sqlite.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const writer: Writer = {
    all: (sql, params = []) => sqlite.getAllAsync(sql, params),
    first: (sql, params = []) => sqlite.getFirstAsync(sql, params),
    run: async (sql, params = []) => {
      await sqlite.runAsync(sql, params);
    },
    exec: (script) => sqlite.execAsync(script),
  };
  const enqueue = createWriteQueue();

  return {
    all: writer.all,
    first: writer.first,
    write: <T>(task: (writer: Writer) => Promise<T>) =>
      enqueue(async () => {
        const results: T[] = [];
        await sqlite.withTransactionAsync(async () => {
          results.push(await task(writer));
        });
        return results[0];
      }),
  };
}
