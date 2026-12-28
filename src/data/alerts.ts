import type { FamilyAlert } from '@/engine/types';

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
