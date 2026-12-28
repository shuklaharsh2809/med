import { toEpoch } from './dates';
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
