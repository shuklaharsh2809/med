import { toEpoch } from '../dates';
import { createScheduledDose } from '../doses';
import type { Dose, Medicine, Patient } from '../types';

export const MINUTE = 60_000;
export const today = '2026-12-28';
export const at = (time: string, date = today) => toEpoch(date, time);

export const patient: Patient = { id: 'p', name: 'Patient', age: 68, city: 'Lucknow', familyPermission: true };

export function makeMedicine(changes: Partial<Medicine> = {}): Medicine {
  return {
    id: 'm',
    patientId: 'p',
    name: 'Medicine A',
    doseText: '1 tablet',
    qtyPerDose: 1,
    unit: 'tablet',
    times: ['08:00'],
    food: 'after',
    startDate: '2026-12-01',
    endDate: null,
    stock: 30,
    expiryDate: '2027-12-01',
    scheduleFrom: at('00:00'),
    archivedAt: null,
    ...changes,
  };
}

export function makeDose(changes: Partial<Dose> = {}, time = '08:00'): Dose {
  return { ...createScheduledDose(makeMedicine(), today, time), ...changes };
}
