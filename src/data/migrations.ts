import type { Database } from './database';

// Never edit a released migration. Add a new one at the end.
export const migrations = [
  `
  CREATE TABLE patients (
    id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, age INTEGER NOT NULL, city TEXT NOT NULL,
    familyPermission INTEGER NOT NULL
  );
  CREATE TABLE family_members (
    id TEXT PRIMARY KEY NOT NULL, patientId TEXT NOT NULL REFERENCES patients(id),
    name TEXT NOT NULL, relation TEXT NOT NULL, city TEXT NOT NULL
  );
  CREATE TABLE medicines (
    id TEXT PRIMARY KEY NOT NULL, patientId TEXT NOT NULL REFERENCES patients(id),
    name TEXT NOT NULL, doseText TEXT NOT NULL, qtyPerDose REAL NOT NULL CHECK (qtyPerDose > 0),
    unit TEXT NOT NULL, times TEXT NOT NULL, food TEXT NOT NULL,
    startDate TEXT NOT NULL, endDate TEXT, stock REAL NOT NULL CHECK (stock >= 0),
    expiryDate TEXT NOT NULL, createdAt INTEGER NOT NULL, archivedAt INTEGER
  );
  CREATE TABLE doses (
    id TEXT PRIMARY KEY NOT NULL, medicineId TEXT NOT NULL REFERENCES medicines(id),
    patientId TEXT NOT NULL REFERENCES patients(id),
    medicineName TEXT NOT NULL, doseText TEXT NOT NULL, qtyPerDose REAL NOT NULL,
    date TEXT NOT NULL, time TEXT NOT NULL, scheduledAt INTEGER NOT NULL, source TEXT NOT NULL,
    waitMs INTEGER NOT NULL, cycleStartAt INTEGER NOT NULL, snoozeCount INTEGER NOT NULL,
    takenAt INTEGER, stockDeducted REAL NOT NULL, notConfirmedAt INTEGER
  );
  CREATE INDEX doses_by_date ON doses(date, scheduledAt);
  CREATE TABLE family_alerts (
    id TEXT PRIMARY KEY NOT NULL, doseId TEXT NOT NULL UNIQUE REFERENCES doses(id),
    patientId TEXT NOT NULL REFERENCES patients(id), createdAt INTEGER NOT NULL, resolvedAt INTEGER
  );
  CREATE TABLE refill_requests (
    id TEXT PRIMARY KEY NOT NULL, medicineId TEXT NOT NULL REFERENCES medicines(id),
    pharmacyName TEXT NOT NULL, requestedAt INTEGER NOT NULL, status TEXT NOT NULL
  );
  CREATE TABLE prescriptions (
    id TEXT PRIMARY KEY NOT NULL, patientId TEXT NOT NULL REFERENCES patients(id),
    fileUri TEXT NOT NULL, addedAt INTEGER NOT NULL
  );
  CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
  `,
  // Editing a medicine moves this forward, so new timings never create doses in the past.
  `ALTER TABLE medicines RENAME COLUMN createdAt TO scheduleFrom;`,
  // Reminders show the food instruction, so doses keep their own copy.
  `
  ALTER TABLE doses ADD COLUMN food TEXT NOT NULL DEFAULT 'after';
  UPDATE doses SET food = (SELECT food FROM medicines WHERE medicines.id = doses.medicineId);
  `,
];

export async function migrate(database: Database, steps = migrations) {
  const row = await database.first<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < steps.length; version += 1) {
    await database.write(async (writer) => {
      await writer.exec(steps[version]);
      await writer.exec(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
