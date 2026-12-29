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
 * For an edited or removed medicine: which planned doses to delete. Past, due and taken doses stay,
 * and so does anything before `from`. Then reconcile to create the new ones.
 */
export function dosesToReplan(medicineId: string, doses: Dose[], now: number, from = now): Dose[] {
  return doses.filter(
    ({ takenAt, scheduledAt, ...dose }) =>
      dose.medicineId === medicineId && takenAt === null && scheduledAt > now && scheduledAt >= from,
  );
}

/** Demo doses do not count. */
export function wasTakenToday(medicineId: string, doses: Dose[], now: number) {
  const today = toDateKey(now);
  return doses.some(
    (dose) =>
      dose.medicineId === medicineId && dose.takenAt !== null && dose.date === today && dose.source !== 'demo',
  );
}

/**
 * When an edit takes effect. New times wait until tomorrow if the medicine was already taken today:
 * moving a taken 9:00 dose to 10:00 must not ask for it again. A later edit keeps that wait.
 */
export function editStartsAt(medicine: Medicine, newTimes: string[], doses: Dose[], now: number) {
  const timesChanged = [...medicine.times].sort().join() !== [...newTimes].sort().join();
  if (timesChanged && wasTakenToday(medicine.id, doses, now)) return toEpoch(addDays(toDateKey(now), 1), '00:00');
  return Math.max(now, medicine.scheduleFrom);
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
