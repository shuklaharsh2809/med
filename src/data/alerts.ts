import type { Dose, FamilyAlert } from '@/engine/types';

import { insertRow, updateRow, type Reader, type Writer } from './database';

export function getAlertForDose(reader: Reader, doseId: string) {
  return reader.first<FamilyAlert>('SELECT * FROM family_alerts WHERE doseId = ?', [doseId]);
}

export function addAlert(writer: Writer, alert: FamilyAlert) {
  return insertRow(writer, 'family_alerts', alert);
}

export function setAlertResolved(writer: Writer, { id, resolvedAt }: FamilyAlert) {
  return updateRow(writer, 'family_alerts', id, { resolvedAt });
}

/** Doses whose alert is still open, newest first. */
export function listOpenAlerts(reader: Reader, fromDate: string) {
  return reader.all<Dose>(
    `SELECT doses.* FROM doses JOIN family_alerts ON family_alerts.doseId = doses.id
     WHERE family_alerts.resolvedAt IS NULL AND doses.date >= ?
     ORDER BY family_alerts.createdAt DESC, doses.medicineName`,
    [fromDate],
  );
}
