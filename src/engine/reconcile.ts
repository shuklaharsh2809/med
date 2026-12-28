import { createAlert } from './alerts';
import { addDays, toDateKey } from './dates';
import { planDoses } from './doses';
import { getStatus, unconfirmedAt } from './status';
import type { Dose, FamilyAlert, Medicine, Patient } from './types';

export const DAYS_AHEAD = 7;

export type ReconcileInput = {
  medicines: Medicine[];
  /** Every dose from `fromDate` onwards, plus any older dose that is still unanswered. */
  doses: Dose[];
  patients: Patient[];
  /** The day of the last reconcile, so days when the app was closed are filled in. */
  fromDate: string;
  now: number;
};

export type ReconcileResult = { dosesToAdd: Dose[]; dosesToUpdate: Dose[]; alertsToAdd: FamilyAlert[] };

/** Works out what should change. Running it again after saving the result changes nothing. */
export function reconcile({ medicines, doses, patients, fromDate, now }: ReconcileInput): ReconcileResult {
  const knownIds = new Set(doses.map((dose) => dose.id));
  const allowed = new Set(patients.filter((patient) => patient.familyPermission).map((patient) => patient.id));
  const alertsToAdd: FamilyAlert[] = [];

  const settle = (dose: Dose): Dose => {
    if (dose.notConfirmedAt !== null || getStatus(dose, now) !== 'notConfirmed') return dose;
    // The app may have been closed, so record when it happened rather than now.
    const notConfirmedAt = unconfirmedAt(dose);
    // Permission counts only at this moment. No alert is added later for this dose.
    if (allowed.has(dose.patientId)) alertsToAdd.push(createAlert(dose, notConfirmedAt));
    return { ...dose, notConfirmedAt };
  };

  const lastDate = addDays(toDateKey(now), DAYS_AHEAD);
  const dosesToAdd = medicines
    .flatMap((medicine) => planDoses(medicine, fromDate, lastDate))
    .filter((dose) => !knownIds.has(dose.id))
    .map(settle);
  const dosesToUpdate = doses.map(settle).filter((dose, index) => dose !== doses[index]);

  return { dosesToAdd, dosesToUpdate, alertsToAdd };
}
