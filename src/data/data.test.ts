/// <reference types="node" />
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { toEpoch } from '@/engine/dates';

import type { Database } from './database';
import { listDoses } from './doses';
import { listMedicines } from './medicines';
import { migrate, migrations } from './migrations';
import { listFamilyMembers, listPatients } from './patients';
import { addSampleData, prepareFirstLaunch } from './sample-data';
import { defaultSettings, loadSettings, saveSettings } from './settings';
import { openTestDatabase } from './testing/memory-database';

const now = toEpoch('2026-12-28', '14:00');

const count = async (database: Database, table: string) =>
  (await database.first<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`))?.n;

async function open(path?: string) {
  const database = openTestDatabase(path);
  await migrate(database);
  return database;
}

test('data and settings remain after closing and reopening', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'medalert-'));
  const path = join(folder, 'test.db');
  try {
    const before = await open(path);
    await prepareFirstLaunch(before, now);
    await before.write((writer) => saveSettings(writer, { language: 'hi', textSize: 'xlarge' }));
    const medicines = await listMedicines(before);
    before.close();

    const after = await open(path);
    await prepareFirstLaunch(after, now);
    expect(await listMedicines(after)).toEqual(medicines);
    expect(await loadSettings(after)).toEqual({ ...defaultSettings, language: 'hi', textSize: 'xlarge' });
    after.close();
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('seeding twice makes no duplicates', async () => {
  const database = await open();
  await database.write((writer) => addSampleData(writer, now));
  await database.write((writer) => addSampleData(writer, now + 86_400_000));
  expect(await count(database, 'patients')).toBe(1);
  expect(await count(database, 'medicines')).toBe(3);
  expect(await count(database, 'doses')).toBe(5 * 8);
});

test('sample data matches the spec', async () => {
  const database = await open();
  await prepareFirstLaunch(database, now);

  const [patient] = await listPatients(database);
  expect(patient).toMatchObject({ name: 'Mr. Sharma', age: 68, city: 'Lucknow', familyPermission: true });
  expect(await listFamilyMembers(database, patient.id)).toMatchObject([{ name: 'Priya', city: 'Pune' }]);
  expect((await listMedicines(database)).map(({ name, times, stock }) => [name, times, stock])).toEqual([
    ['Medicine A', ['08:00'], 30],
    ['Medicine B', ['13:00', '20:00'], 40],
    ['Medicine C', ['09:00', '21:00'], 6],
  ]);

  const today = await listDoses(database, '2026-12-28', '2026-12-28');
  expect(today.map(({ time, takenAt }) => [time, takenAt !== null])).toEqual([
    ['08:00', true],
    ['09:00', true],
    ['13:00', true],
    ['20:00', false],
    ['21:00', false],
  ]);
  const history = await listDoses(database, '2026-12-21', '2026-12-27');
  expect(history).toHaveLength(35);
  expect(history.filter((dose) => dose.notConfirmedAt !== null)).toHaveLength(3);
  expect(history.every((dose) => (dose.takenAt === null) !== (dose.notConfirmedAt === null))).toBe(true);
  expect(await count(database, 'family_alerts')).toBe(0);
});

test('sample data does not come back by itself after it is removed', async () => {
  const database = await open();
  await prepareFirstLaunch(database, now);
  await database.write((writer) =>
    writer.exec('DELETE FROM doses; DELETE FROM medicines; DELETE FROM family_members; DELETE FROM patients;'),
  );
  await prepareFirstLaunch(database, now);
  expect(await count(database, 'patients')).toBe(0);
});

test('a failed write saves nothing and does not block the next one', async () => {
  const database = await open();
  const failing = database.write(async (writer) => {
    await saveSettings(writer, { language: 'hi' });
    throw new Error('stop');
  });
  const next = database.write((writer) => saveSettings(writer, { textSize: 'large' }));
  await expect(failing).rejects.toThrow('stop');
  await next;
  expect(await loadSettings(database)).toEqual({ ...defaultSettings, textSize: 'large' });
});

test('a failed migration leaves the old version, and existing data survives a new one', async () => {
  const database = await open();
  await prepareFirstLaunch(database, now);
  await expect(migrate(database, [...migrations, 'CREATE TABLE extra (id TEXT); not sql;'])).rejects.toThrow();
  await migrate(database, [...migrations, 'CREATE TABLE extra (id TEXT);']);
  expect(await count(database, 'medicines')).toBe(3);
  expect(await count(database, 'extra')).toBe(0);
});
