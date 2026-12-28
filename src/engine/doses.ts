import { addDays, toDateKey, toEpoch, toTime } from './dates';
import { isLowStock } from './stock';
import type { Dose, Medicine } from './types';

export const WAIT_MS = 10 * 60 * 1000;

/** The ID is the same every time, so creating a dose twice cannot duplicate it. */
export function createScheduledDose(medicine: Medicine, date: string, time: string): Dose {
  const scheduledAt = toEpoch(date, time);
  return {
    id: `${medicine.id}_${date}_${time}`,
    medicineId: medicine.id,
    patientId: medicine.patientId,
    medicineName: medicine.name,
    doseText: medicine.doseText,
    food: medicine.food,
    qtyPerDose: medicine.qtyPerDose,
    date,
    time,
    scheduledAt,
    source: 'schedule',
    waitMs: WAIT_MS,
    cycleStartAt: scheduledAt,
    snoozeCount: 0,
    takenAt: null,
    stockDeducted: 0,
    notConfirmedAt: null,
  };
}

/** Every dose this medicine should have between two dates, both included. */
export function planDoses(medicine: Medicine, fromDate: string, toDate: string): Dose[] {
  if (medicine.archivedAt !== null) return [];
  const { startDate, endDate, scheduleFrom } = medicine;
  const last = endDate !== null && endDate < toDate ? endDate : toDate;
  const times = [...medicine.times].sort();
  const doses: Dose[] = [];
  for (let date = startDate > fromDate ? startDate : fromDate; date <= last; date = addDays(date, 1)) {
    doses.push(...times.map((time) => createScheduledDose(medicine, date, time)));
  }
  return doses.filter((dose) => dose.scheduledAt >= scheduleFrom);
}

/**
 * For an edited or removed medicine: which planned doses to delete. Past, due and taken doses stay.
 * Set `scheduleFrom` to now on the medicine, then reconcile to create the new ones.
 */
export function dosesToReplan(medicineId: string, doses: Dose[], now: number): Dose[] {
  return doses.filter((dose) => dose.medicineId === medicineId && dose.takenAt === null && dose.scheduledAt > now);
}

const DEMO_WAIT_MS = 10 * 1000;

export function createDemoDose(medicine: Medicine, uniqueId: string, now: number): Dose {
  return {
    ...createScheduledDose(medicine, toDateKey(now), toTime(now)),
    id: `demo_${uniqueId}`,
    source: 'demo',
    scheduledAt: now,
    cycleStartAt: now,
    waitMs: DEMO_WAIT_MS,
  };
}

/** A medicine in use today, low in stock if possible so the refill warning shows too. */
export function pickDemoMedicine(medicines: Medicine[], today: string): Medicine | null {
  const inUse = medicines.filter(
    ({ archivedAt, startDate, endDate }) =>
      archivedAt === null && startDate <= today && (endDate === null || endDate >= today),
  );
  return inUse.find(isLowStock) ?? inUse[0] ?? null;
}
