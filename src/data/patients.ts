import type { FamilyMember, Patient } from '@/engine/types';

import { insertRow, type Reader, type Writer } from './database';

export async function listPatients(reader: Reader): Promise<Patient[]> {
  const rows = await reader.all<Omit<Patient, 'familyPermission'> & { familyPermission: number }>(
    'SELECT * FROM patients ORDER BY name',
  );
  return rows.map((row) => ({ ...row, familyPermission: row.familyPermission === 1 }));
}

export function addPatient(writer: Writer, patient: Patient) {
  return insertRow(writer, 'patients', { ...patient, familyPermission: patient.familyPermission ? 1 : 0 });
}

export function listFamilyMembers(reader: Reader, patientId: string) {
  return reader.all<FamilyMember>('SELECT * FROM family_members WHERE patientId = ? ORDER BY name', [patientId]);
}

export function addFamilyMember(writer: Writer, member: FamilyMember) {
  return insertRow(writer, 'family_members', member);
}
