export type DoseStatus = 'upcoming' | 'due' | 'taken' | 'notConfirmed';

export type Patient = { id: string; name: string; age: number; city: string; familyPermission: boolean };

export type FamilyMember = { id: string; patientId: string; name: string; relation: string; city: string };

export type Medicine = {
  id: string;
  patientId: string;
  name: string;
  doseText: string; // exactly as the doctor wrote it; never parsed
  qtyPerDose: number;
  unit: 'tablet' | 'ml' | 'other';
  times: string[]; // HH:mm
  food: 'before' | 'after';
  startDate: string; // YYYY-MM-DD
  endDate: string | null;
  stock: number;
  expiryDate: string;
  scheduleFrom: number; // no dose is created before this moment; set to now on add and on edit
  archivedAt: number | null;
};

export type Dose = {
  id: string;
  medicineId: string;
  patientId: string;
  // Copied from the medicine, so editing it later never changes past doses.
  medicineName: string;
  doseText: string;
  food: 'before' | 'after';
  qtyPerDose: number;
  date: string;
  time: string;
  scheduledAt: number;
  source: 'schedule' | 'demo' | 'seed';
  waitMs: number;
  cycleStartAt: number;
  snoozeCount: number;
  takenAt: number | null;
  stockDeducted: number;
  notConfirmedAt: number | null;
};

export type FamilyAlert = {
  id: string;
  doseId: string;
  patientId: string;
  createdAt: number;
  resolvedAt: number | null;
};

export type RefillRequest = {
  id: string;
  medicineId: string;
  pharmacyName: string;
  requestedAt: number;
  status: 'requested' | 'closed';
};

export type Prescription = {
  id: string;
  patientId: string;
  fileUri: string; // the file's name only, because the folder can move after an app update
  addedAt: number;
};
