import type { Prescription } from '@/engine/types';

import { insertRow, type Database, type Reader } from './database';
import { listPatients } from './patients';

/** Newest first. */
export function listPrescriptions(reader: Reader) {
  return reader.all<Prescription>('SELECT * FROM prescriptions ORDER BY addedAt DESC');
}

/** The photo must already be saved on the phone under this name. */
export function addPrescription(database: Database, fileName: string, now: number) {
  return database.write(async (writer) => {
    const [patient] = await listPatients(writer);
    if (!patient) throw new Error('There is no patient to add a prescription for');
    const prescription: Prescription = {
      id: `prescription_${now}`,
      patientId: patient.id,
      fileUri: fileName,
      addedAt: now,
    };
    await insertRow(writer, 'prescriptions', prescription);
  });
}

export function deletePrescription(database: Database, id: string) {
  return database.write((writer) => writer.run('DELETE FROM prescriptions WHERE id = ?', [id]));
}
