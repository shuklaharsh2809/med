import { toEpoch } from '@/engine/dates';

import { listOpenAlerts } from './alerts';
import { reconcileSaved, shareSaved } from './care';
import { deleteSavedData } from './delete-data';
import { addSaved } from './medicine-changes';
import { listMedicines } from './medicines';
import { migrate } from './migrations';
import { addEmptyPatient, listPatients } from './patients';
import { addPrescription, deletePrescription, listPrescriptions } from './prescriptions';
import { requestRefill } from './refills';
import { prepareFirstLaunch } from './sample-data';
import { defaultSettings, loadSettings, saveSettings } from './settings';
import { openTestDatabase } from './testing/memory-database';

const today = '2026-12-28';
const now = toEpoch(today, '14:00');
const later = toEpoch(today, '20:30');

async function open() {
  const database = openTestDatabase();
  await migrate(database);
  await prepareFirstLaunch(database, now);
  await reconcileSaved(database, now);
  return database;
}

test('deleting removes every row, and sample data does not come back', async () => {
  const database = await open();
  await requestRefill(database, 'sample_c', now);
  await addPrescription(database, 'a.jpg', now);
  await database.write((writer) => saveSettings(writer, { setupComplete: true, language: 'hi' }));
  await reconcileSaved(database, later);
  expect(await listOpenAlerts(database, today)).toHaveLength(1);

  await deleteSavedData(database);
  await prepareFirstLaunch(database, later);
  await reconcileSaved(database, later);

  const tables = await database.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
  for (const { name } of tables) {
    const rows = await database.all<{ key?: string }>(`SELECT * FROM ${name}`);
    expect([name, rows.map((row) => row.key)]).toEqual([
      name,
      name === 'settings' ? ['firstLaunchDone', 'lastReconciledDate'] : [],
    ]);
  }
  expect(await loadSettings(database)).toEqual(defaultSettings);
});

test('starting empty shares nothing, and medicines can be added', async () => {
  const database = await open();
  await deleteSavedData(database);
  await database.write(addEmptyPatient);
  expect(await listPatients(database)).toMatchObject([{ familyPermission: false }]);
  const [name, doseText] = ['Medicine A', '1 tablet'];
  await addSaved(
    database,
    {
      name,
      doseText,
      food: 'after',
      times: ['08:00'],
      startDate: today,
      endDate: null,
      unit: 'tablet',
      qtyPerDose: '1',
      stock: '10',
      expiryDate: '2027-12-01',
    },
    now,
  );
  expect(await listMedicines(database)).toHaveLength(1);
});

test('an unconfirmed dose alerts nobody while sharing is off, or after it is turned on', async () => {
  const database = await open();
  await shareSaved(database, false, now);
  await shareSaved(database, true, later);
  await reconcileSaved(database, later);
  expect(await listOpenAlerts(database, today)).toEqual([]);
});

test('turning sharing off keeps an alert that was already due', async () => {
  const database = await open();
  await shareSaved(database, false, later);
  expect(await listOpenAlerts(database, today)).toHaveLength(1);
});

test('prescriptions are listed newest first and can be deleted', async () => {
  const database = await open();
  await addPrescription(database, 'a.jpg', now);
  await addPrescription(database, 'b.jpg', later);
  const [newest] = await listPrescriptions(database);
  expect(newest.fileUri).toBe('b.jpg');
  await deletePrescription(database, newest.id);
  expect((await listPrescriptions(database)).map((item) => item.fileUri)).toEqual(['a.jpg']);
});
