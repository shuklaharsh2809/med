import { confirmDose, snoozeDose, undoConfirm } from '@/engine/actions';
import { alertAfterChange } from '@/engine/alerts';
import { toDateKey } from '@/engine/dates';
import { createDemoDose, pickDemoMedicine } from '@/engine/doses';
import { reconcile } from '@/engine/reconcile';
import type { Dose } from '@/engine/types';

import { addAlert, getAlertForDose, setAlertResolved } from './alerts';
import type { Database, Writer } from './database';
import { addDose, getDose, listDosesToReconcile, updateDose } from './doses';
import { getStock, listMedicines, setStock } from './medicines';
import { listPatients, setFamilyPermission } from './patients';
import { loadValue, saveValue } from './settings';

/** Use inside a larger write. Otherwise call `reconcileSaved`. */
export async function reconcileWith(writer: Writer, now: number) {
  const today = toDateKey(now);
  const last = await loadValue(writer, 'lastReconciledDate');
  // Also covers a phone clock that was moved back.
  const fromDate = typeof last === 'string' && last < today ? last : today;
  const result = reconcile({
    medicines: await listMedicines(writer),
    doses: await listDosesToReconcile(writer, fromDate),
    patients: await listPatients(writer),
    fromDate,
    now,
  });
  for (const dose of result.dosesToAdd) await addDose(writer, dose);
  for (const dose of result.dosesToUpdate) await updateDose(writer, dose);
  for (const alert of result.alertsToAdd) await addAlert(writer, alert);
  await saveValue(writer, 'lastReconciledDate', today);
}

/** Brings saved doses and family alerts up to date. Safe to run at any time. */
export const reconcileSaved = (database: Database, now: number) =>
  database.write((writer) => reconcileWith(writer, now));

type Change = (dose: Dose, stock: number) => { dose: Dose; stock: number };

/** Saves the dose, the stock and the family alert together, or not at all. */
function changeDose(database: Database, doseId: string, change: Change) {
  return database.write(async (writer) => {
    const before = await getDose(writer, doseId);
    // An old notification can point to a dose that has since been removed.
    if (!before) return;
    const stock = await getStock(writer, before.medicineId);
    const after = change(before, stock);
    if (after.dose === before) return;

    await updateDose(writer, after.dose);
    if (after.stock !== stock) await setStock(writer, before.medicineId, after.stock);
    const alert = await getAlertForDose(writer, doseId);
    if (alert) await setAlertResolved(writer, alertAfterChange(alert, after.dose));
  });
}

export const confirmSaved = (database: Database, doseId: string, now: number) =>
  changeDose(database, doseId, (dose, stock) => confirmDose(dose, stock, now));

export const undoSaved = (database: Database, doseId: string, now: number) =>
  changeDose(database, doseId, (dose, stock) => undoConfirm(dose, stock, now));

export const snoozeSaved = (database: Database, doseId: string, now: number) =>
  changeDose(database, doseId, (dose, stock) => ({ dose: snoozeDose(dose, now), stock }));

/** Makes a dose due now. False when there is no medicine to use. */
export function addDemoDose(database: Database, now: number) {
  return database.write(async (writer) => {
    const medicine = pickDemoMedicine(await listMedicines(writer), toDateKey(now));
    if (medicine) await addDose(writer, createDemoDose(medicine, String(now), now));
    return medicine !== null;
  });
}

/** Doses already past are settled under the old choice, so turning sharing on never adds alerts for them. */
export function shareSaved(database: Database, allowed: boolean, now: number) {
  return database.write(async (writer) => {
    await reconcileWith(writer, now);
    for (const { id } of await listPatients(writer)) await setFamilyPermission(writer, id, allowed);
  });
}
