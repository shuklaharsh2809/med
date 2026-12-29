import { addDays, toEpoch } from '@/engine/dates';
import { draftOf, emptyDraft } from '@/engine/medicine-draft';

import { confirmSaved, reconcileSaved } from './care';
import type { Database } from './database';
import { getDose, listDoses } from './doses';
import { addSaved, editSaved, removeSaved } from './medicine-changes';
import { getMedicine, listMedicines } from './medicines';
import { migrate } from './migrations';
import { prepareFirstLaunch } from './sample-data';
import { openTestDatabase } from './testing/memory-database';

const today = '2026-12-28';
const at = (time: string) => toEpoch(today, time);
const evening = `sample_c_${today}_21:00`;

async function openWithSampleData() {
  const database = openTestDatabase();
  await migrate(database);
  await prepareFirstLaunch(database, at('14:00'));
  await reconcileSaved(database, at('14:00'));
  return database;
}

const alertCount = async (database: Database) => (await database.all('SELECT id FROM family_alerts')).length;

async function dosesOf(database: Database, medicineId: string, from = today) {
  const doses = await listDoses(database, from, addDays(today, 30));
  return doses.filter((dose) => dose.medicineId === medicineId);
}

test('a new medicine gets no dose for earlier today, and no family alert', async () => {
  const database = await openWithSampleData();
  const draft = {
    ...emptyDraft(today),
    name: 'Medicine D',
    doseText: '5 ml',
    food: 'after' as const,
    times: ['08:00', '20:30'],
    stock: '100',
    expiryDate: '2027-06-01',
  };
  await addSaved(database, draft, at('15:00'));
  const added = (await listMedicines(database)).find(({ name }) => name === 'Medicine D');
  const doses = await dosesOf(database, added!.id);
  expect(doses[0]).toMatchObject({ date: today, time: '20:30', doseText: '5 ml' });
  expect(doses).toHaveLength(1 + 7 * 2);
  expect(await alertCount(database)).toBe(0);
});

test('editing changes coming doses only', async () => {
  const database = await openWithSampleData();
  const history = await listDoses(database, addDays(today, -7), addDays(today, -1));
  const opened = draftOf(await getMedicine(database, 'sample_c'));
  const draft = { ...opened, name: 'Medicine E', times: ['10:00', '22:00'] };
  await editSaved(database, 'sample_c', opened, draft, at('15:00'));

  const doses = await dosesOf(database, 'sample_c');
  expect(doses.slice(0, 3).map(({ time, medicineName }) => [time, medicineName])).toEqual([
    ['09:00', 'Medicine C'],
    ['22:00', 'Medicine E'],
    ['10:00', 'Medicine E'],
  ]);
  expect(doses).toHaveLength(1 + 1 + 7 * 2);
  expect(await listDoses(database, addDays(today, -7), addDays(today, -1))).toEqual(history);
  expect(await alertCount(database)).toBe(0);
});

test('a dose that is due now survives an edit, and stock used meanwhile is kept', async () => {
  const database = await openWithSampleData();
  const opened = draftOf(await getMedicine(database, 'sample_c'));
  await confirmSaved(database, `sample_b_${today}_20:00`, at('20:00'));
  await reconcileSaved(database, at('21:05'));
  await confirmSaved(database, evening, at('21:05'));
  await editSaved(database, 'sample_c', opened, { ...opened, doseText: 'one tablet' }, at('21:06'));
  expect(await getDose(database, evening)).toMatchObject({ takenAt: at('21:05'), doseText: '1 tablet' });
  expect((await getMedicine(database, 'sample_c')).stock).toBe(5);
});

test('removing keeps history and stops coming doses', async () => {
  const database = await openWithSampleData();
  await removeSaved(database, 'sample_c', at('15:00'));
  await reconcileSaved(database, at('23:00'));
  expect((await listMedicines(database)).map(({ id }) => id)).toEqual(['sample_a', 'sample_b']);
  expect(await dosesOf(database, 'sample_c', addDays(today, -7))).toHaveLength(7 * 2 + 1);
  expect(await getDose(database, evening)).toBeNull();
  await expect(removeSaved(database, 'sample_c', at('23:01'))).rejects.toThrow('already been removed');
});
