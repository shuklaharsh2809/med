import type { Medicine } from '@/engine/types';

import { insertRow, updateRow, type Reader, type Writer } from './database';

export async function listMedicines(reader: Reader): Promise<Medicine[]> {
  const rows = await reader.all<Omit<Medicine, 'times'> & { times: string }>(
    'SELECT * FROM medicines WHERE archivedAt IS NULL ORDER BY name',
  );
  return rows.map((row) => ({ ...row, times: JSON.parse(row.times) as string[] }));
}

export function addMedicine(writer: Writer, medicine: Medicine) {
  return insertRow(writer, 'medicines', { ...medicine, times: JSON.stringify(medicine.times) });
}

export async function getStock(reader: Reader, medicineId: string) {
  const row = await reader.first<{ stock: number }>('SELECT stock FROM medicines WHERE id = ?', [medicineId]);
  if (!row) throw new Error(`No medicine with id ${medicineId}`);
  return row.stock;
}

export function setStock(writer: Writer, medicineId: string, stock: number) {
  return updateRow(writer, 'medicines', medicineId, { stock });
}
