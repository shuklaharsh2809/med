import { toDateKey } from '@/engine/dates';
import { dosesToReplan, editStartsAt } from '@/engine/doses';
import { editMedicine, newMedicine, type MedicineDraft } from '@/engine/medicine-draft';
import type { Dose, Medicine } from '@/engine/types';

import { reconcileWith } from './care';
import type { Database } from './database';
import { deleteDose, listDosesToReconcile } from './doses';
import { addMedicine, getMedicine, updateMedicine } from './medicines';
import { listPatients } from './patients';
import { closeRequests } from './refills';

export function addSaved(database: Database, draft: MedicineDraft, now: number) {
  return database.write(async (writer) => {
    const [patient] = await listPatients(writer);
    if (!patient) throw new Error('There is no patient to add a medicine for');
    await addMedicine(writer, newMedicine(draft, { id: `medicine_${now}`, patientId: patient.id }, now));
    await reconcileWith(writer, now);
  });
}

type Change = { from: number; apply: (medicine: Medicine) => Medicine };

/** Replaces the doses after `from` to match the change. Past, due and taken doses stay as they were. */
function changeMedicine(
  database: Database,
  id: string,
  now: number,
  plan: (medicine: Medicine, doses: Dose[]) => Change,
) {
  return database.write(async (writer) => {
    const before = await getMedicine(writer, id);
    if (before.archivedAt !== null) throw new Error('This medicine has already been removed');
    // First settle everything up to now using the old details.
    await reconcileWith(writer, now);
    const doses = await listDosesToReconcile(writer, toDateKey(now));
    const { from, apply } = plan(before, doses);
    for (const dose of dosesToReplan(id, doses, now, from)) await deleteDose(writer, dose.id);
    const after = apply(before);
    await updateMedicine(writer, after);
    if (after.archivedAt !== null) await closeRequests(writer, id);
    await reconcileWith(writer, now);
  });
}

export const editSaved = (
  database: Database,
  id: string,
  opened: MedicineDraft,
  draft: MedicineDraft,
  now: number,
) =>
  changeMedicine(database, id, now, (medicine, doses) => {
    const from = editStartsAt(medicine, draft.times, doses, now);
    return { from, apply: (current) => editMedicine(current, opened, draft, from) };
  });

/** Hides the medicine and stops its reminders. Its past doses stay in History. */
export const removeSaved = (database: Database, id: string, now: number) =>
  changeMedicine(database, id, now, () => ({ from: now, apply: (medicine) => ({ ...medicine, archivedAt: now }) }));
