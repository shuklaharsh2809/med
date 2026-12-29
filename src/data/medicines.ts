import type { Medicine } from '@/engine/types';

import { insertRow, updateRow, type Reader, type Writer } from './database';

type MedicineRow = Omit<Medicine, 'times'> & { times: string };

const fromRow = (row: MedicineRow): Medicine => ({ ...row, times: JSON.parse(row.times) as string[] });
const toRow = (medicine: Medicine): MedicineRow => ({ ...medicine, times: JSON.stringify(medicine.times) });

/** Removed medicines are left out. */
export async function listMedicines(reader: Reader): Promise<Medicine[]> {
  const rows = await reader.all<MedicineRow>('SELECT * FROM medicines WHERE archivedAt IS NULL ORDER BY name');
  return rows.map(fromRow);
}

export async function getMedicine(reader: Reader, id: string): Promise<Medicine> {
  const row = await reader.first<MedicineRow>('SELECT * FROM medicines WHERE id = ?', [id]);
  if (!row) throw new Error(`No medicine with id ${id}`);
  return fromRow(row);
}

export function addMedicine(writer: Writer, medicine: Medicine) {
  return insertRow(writer, 'medicines', toRow(medicine));
}

export function updateMedicine(writer: Writer, medicine: Medicine) {
  const { id, ...changes } = toRow(medicine);
  return updateRow(writer, 'medicines', id, changes);
}

export async function getStock(reader: Reader, medicineId: string) {
  const row = await reader.first<{ stock: number }>('SELECT stock FROM medicines WHERE id = ?', [medicineId]);
  if (!row) throw new Error(`No medicine with id ${medicineId}`);
  return row.stock;
}

export function setStock(writer: Writer, medicineId: string, stock: number) {
  return updateRow(writer, 'medicines', medicineId, { stock });
}
