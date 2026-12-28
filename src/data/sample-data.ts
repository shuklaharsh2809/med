import { addDays, toDateKey, toEpoch } from '@/engine/dates';
import { createScheduledDose } from '@/engine/doses';
import type { Dose, Medicine } from '@/engine/types';

import type { Database, Writer } from './database';
import { addDose } from './doses';
import { addMedicine } from './medicines';
import { addFamilyMember, addPatient } from './patients';
import { saveValue } from './settings';

const PATIENT_ID = 'sample_patient';
const HISTORY_DAYS = 7;
const MINUTE = 60_000;

/** Past doses left unconfirmed so History has something to show: days ago, and time. */
const unconfirmed = new Set(['2 20:00', '4 08:00', '5 21:00']);

function sampleMedicines(today: string): Medicine[] {
  const startDate = addDays(today, -HISTORY_DAYS);
  const shared = {
    patientId: PATIENT_ID,
    doseText: '1 tablet',
    qtyPerDose: 1,
    unit: 'tablet',
    startDate,
    endDate: null,
    scheduleFrom: toEpoch(startDate, '00:00'),
    archivedAt: null,
  } as const;
  return [
    { ...shared, id: 'sample_a', name: 'Medicine A', times: ['08:00'], food: 'after', stock: 30, expiryDate: addDays(today, 300) },
    { ...shared, id: 'sample_b', name: 'Medicine B', times: ['13:00', '20:00'], food: 'after', stock: 40, expiryDate: addDays(today, 25) },
    { ...shared, id: 'sample_c', name: 'Medicine C', times: ['09:00', '21:00'], food: 'before', stock: 6, expiryDate: addDays(today, 200) },
  ];
}

function sampleDose(medicine: Medicine, time: string, daysAgo: number, now: number): Dose {
  const dose = createScheduledDose(medicine, addDays(toDateKey(now), -daysAgo), time);
  if (dose.scheduledAt >= now) return dose;
  if (unconfirmed.has(`${daysAgo} ${time}`)) {
    return { ...dose, source: 'seed', notConfirmedAt: dose.scheduledAt + 2 * dose.waitMs };
  }
  return { ...dose, source: 'seed', takenAt: Math.min(dose.scheduledAt + 4 * MINUTE, now) };
}

/** Does nothing if the sample patient is already there. */
export async function addSampleData(writer: Writer, now: number) {
  if (await writer.first('SELECT id FROM patients WHERE id = ?', [PATIENT_ID])) return;

  await addPatient(writer, { id: PATIENT_ID, name: 'Mr. Sharma', age: 68, city: 'Lucknow', familyPermission: true });
  await addFamilyMember(writer, {
    id: 'sample_family',
    patientId: PATIENT_ID,
    name: 'Priya',
    relation: 'daughter',
    city: 'Pune',
  });
  for (const medicine of sampleMedicines(toDateKey(now))) {
    await addMedicine(writer, medicine);
    for (let daysAgo = HISTORY_DAYS; daysAgo >= 0; daysAgo -= 1) {
      for (const time of medicine.times) await addDose(writer, sampleDose(medicine, time, daysAgo, now));
    }
  }
}

/** Sample data loads by itself only once. "Delete my data" must keep this marker so it stays deleted. */
export function prepareFirstLaunch(database: Database, now: number) {
  return database.write(async (writer) => {
    if (await writer.first("SELECT key FROM settings WHERE key = 'firstLaunchDone'")) return;
    await addSampleData(writer, now);
    await saveValue(writer, 'firstLaunchDone', true);
  });
}
