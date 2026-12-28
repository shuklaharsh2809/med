import type { Dose } from '@/engine/types';

import { insertRow, type Reader, type Writer } from './database';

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
