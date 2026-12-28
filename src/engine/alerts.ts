import type { Dose, FamilyAlert } from './types';

export function createAlert(dose: Dose, createdAt: number): FamilyAlert {
  return { id: `alert_${dose.id}`, doseId: dose.id, patientId: dose.patientId, createdAt, resolvedAt: null };
}

/** Confirming the dose closes its alert. Undoing that opens it again. */
export function alertAfterChange(alert: FamilyAlert, dose: Dose): FamilyAlert {
  return { ...alert, resolvedAt: dose.takenAt };
}
