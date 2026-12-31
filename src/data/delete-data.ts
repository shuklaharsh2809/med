import type { Database } from './database';

/** Children first, because rows point to the ones listed after them. */
const TABLES = [
  'family_alerts',
  'refill_requests',
  'prescriptions',
  'doses',
  'medicines',
  'family_members',
  'patients',
];

/** Keeps only the marker that stops the sample data from loading by itself again. */
export function deleteSavedData(database: Database) {
  return database.write(async (writer) => {
    for (const table of TABLES) await writer.run(`DELETE FROM ${table}`);
    await writer.run("DELETE FROM settings WHERE key <> 'firstLaunchDone'");
  });
}
