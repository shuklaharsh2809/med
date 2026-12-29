import { addDays, toEpoch } from '@/engine/dates';
import type { FamilyAlert } from '@/engine/types';

import { listOpenAlerts } from './alerts';
import { confirmSaved, reconcileSaved, snoozeSaved, undoSaved } from './care';
import type { Database } from './database';
import { getDose, listDoses } from './doses';
import { getStock } from './medicines';
import { migrate } from './migrations';
import { prepareFirstLaunch } from './sample-data';
import { openTestDatabase } from './testing/memory-database';

const today = '2026-12-28';
const MINUTE = 60_000;
const due = toEpoch(today, '21:00');
const doseId = `sample_c_${today}_21:00`;

async function openWithSampleData() {
  const database = openTestDatabase();
  await migrate(database);
  await prepareFirstLaunch(database, toEpoch(today, '14:00'));
  await reconcileSaved(database, toEpoch(today, '14:00'));
  return database;
}

const alerts = (database: Database) => database.all<FamilyAlert>('SELECT * FROM family_alerts ORDER BY createdAt');

test('reconcile adds the next 7 days once', async () => {
  const database = await openWithSampleData();
  await Promise.all([reconcileSaved(database, due), reconcileSaved(database, due)]);
  expect(await listDoses(database, addDays(today, 1), addDays(today, 30))).toHaveLength(5 * 7);
});

test('a double tap takes one dose from stock, and undo puts it back', async () => {
  const database = await openWithSampleData();
  await Promise.all([confirmSaved(database, doseId, due), confirmSaved(database, doseId, due + 5)]);
  expect(await getStock(database, 'sample_c')).toBe(5);
  expect((await getDose(database, doseId))?.takenAt).toBe(due);
  await undoSaved(database, doseId, due + 3000);
  expect(await getStock(database, 'sample_c')).toBe(6);
  expect((await getDose(database, doseId))?.takenAt).toBeNull();
});

test('ignoring a dose alerts family once; confirming closes it and undo reopens it', async () => {
  const database = await openWithSampleData();
  await confirmSaved(database, `sample_b_${today}_20:00`, due);
  const late = due + 60 * MINUTE;
  await reconcileSaved(database, late);
  await reconcileSaved(database, late);
  expect(await alerts(database)).toMatchObject([{ doseId, createdAt: due + 20 * MINUTE, resolvedAt: null }]);

  await confirmSaved(database, doseId, late);
  expect(await alerts(database)).toMatchObject([{ resolvedAt: late }]);
  await undoSaved(database, doseId, late + 1000);
  expect(await alerts(database)).toMatchObject([{ resolvedAt: null }]);
});

test('with permission off no alert is saved', async () => {
  const database = await openWithSampleData();
  await database.write((writer) => writer.run('UPDATE patients SET familyPermission = 0'));
  await reconcileSaved(database, due + 60 * MINUTE);
  expect((await getDose(database, doseId))?.notConfirmedAt).toBe(due + 20 * MINUTE);
  expect(await alerts(database)).toEqual([]);
});

test('snooze is saved, and an old notification for a removed dose does nothing', async () => {
  const database = await openWithSampleData();
  await snoozeSaved(database, doseId, due + MINUTE);
  expect(await getDose(database, doseId)).toMatchObject({ snoozeCount: 1, cycleStartAt: due + 11 * MINUTE });
  await expect(confirmSaved(database, 'gone', due)).resolves.toBeUndefined();
});

test('reopening after 10 days fills in every day', async () => {
  const database = await openWithSampleData();
  const later = addDays(today, 10);
  await reconcileSaved(database, toEpoch(later, '23:00'));
  expect(await listDoses(database, addDays(today, 1), later)).toHaveLength(50);
  expect(await alerts(database)).toHaveLength(52);
});

test('open alerts are listed newest first until the dose is confirmed', async () => {
  const database = await openWithSampleData();
  const late = due + 60 * MINUTE;
  await reconcileSaved(database, late);
  const listed = async (from: string) => (await listOpenAlerts(database, from)).map(({ id }) => id);
  const earlier = `sample_b_${today}_20:00`;
  expect(await listed(today)).toEqual([doseId, earlier]);
  await confirmSaved(database, doseId, late);
  expect(await listed(today)).toEqual([earlier]);
  expect(await listed(addDays(today, 1))).toEqual([]);
});
