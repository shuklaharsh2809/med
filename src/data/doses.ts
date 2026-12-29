import type { Dose } from '@/engine/types';

import { insertRow, updateRow, type Reader, type Writer } from './database';

/** Both dates are included. */
export function listDoses(reader: Reader, fromDate: string, toDate: string) {
  return reader.all<Dose>('SELECT * FROM doses WHERE date BETWEEN ? AND ? ORDER BY scheduledAt, medicineName', [
    fromDate,
    toDate,
  ]);
}

export function addDose(writer: Writer, dose: Dose) {
  return insertRow(writer, 'doses', dose);
}

/** Doses from a date onwards, plus older ones still waiting for an answer. */
export function listDosesToReconcile(reader: Reader, fromDate: string) {
  return reader.all<Dose>(
    'SELECT * FROM doses WHERE date >= ? OR (takenAt IS NULL AND notConfirmedAt IS NULL) ORDER BY scheduledAt',
    [fromDate],
  );
}

export function getDose(reader: Reader, id: string) {
  return reader.first<Dose>('SELECT * FROM doses WHERE id = ?', [id]);
}

export function updateDose(writer: Writer, { id, ...changes }: Dose) {
  return updateRow(writer, 'doses', id, changes);
}

export function deleteDose(writer: Writer, id: string) {
  return writer.run('DELETE FROM doses WHERE id = ?', [id]);
}
