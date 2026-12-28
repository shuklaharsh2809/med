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
  createdAt: number;
  archivedAt: number | null;
};

export type Dose = {
  id: string;
  medicineId: string;
  patientId: string;
  medicineName: string;
  doseText: string;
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
