import { toDateKey } from '@/engine/dates';
import { dosesToReplan } from '@/engine/doses';
import { editMedicine, newMedicine, type MedicineDraft } from '@/engine/medicine-draft';
import type { Medicine } from '@/engine/types';

import { reconcileWith } from './care';
import type { Database } from './database';
import { deleteDose, listDosesToReconcile } from './doses';
import { addMedicine, getMedicine, updateMedicine } from './medicines';
import { listPatients } from './patients';

export function addSaved(database: Database, draft: MedicineDraft, now: number) {
  return database.write(async (writer) => {
    const [patient] = await listPatients(writer);
    if (!patient) throw new Error('There is no patient to add a medicine for');
    await addMedicine(writer, newMedicine(draft, { id: `medicine_${now}`, patientId: patient.id }, now));
    await reconcileWith(writer, now);
  });
}

/** Replaces coming doses to match the change. Past, due and taken doses stay as they were. */
function changeMedicine(database: Database, id: string, change: (medicine: Medicine) => Medicine, now: number) {
  return database.write(async (writer) => {
    const before = await getMedicine(writer, id);
    if (before.archivedAt !== null) throw new Error('This medicine has already been removed');
    // First settle everything up to now using the old details.
    await reconcileWith(writer, now);
    const doses = await listDosesToReconcile(writer, toDateKey(now));
    for (const dose of dosesToReplan(id, doses, now)) await deleteDose(writer, dose.id);
    await updateMedicine(writer, change(before));
    await reconcileWith(writer, now);
  });
}

export const editSaved = (
  database: Database,
  id: string,
  opened: MedicineDraft,
  draft: MedicineDraft,
  now: number,
) => changeMedicine(database, id, (medicine) => editMedicine(medicine, opened, draft, now), now);

/** Hides the medicine and stops its reminders. Its past doses stay in History. */
export const removeSaved = (database: Database, id: string, now: number) =>
  changeMedicine(database, id, (medicine) => ({ ...medicine, archivedAt: now }), now);
