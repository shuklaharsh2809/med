# Data model

Stored in `expo-sqlite` on the phone. Photos are files in the app's document directory; the database keeps only their paths.

Screens never touch SQLite. They use the repositories in `src/data/`, so a server can be added later without changing screens.

## Conventions
- Calendar dates: local `YYYY-MM-DD`. Clock times: `HH:mm`. Instants: epoch milliseconds.
- Never build a local date with `toISOString()`; it converts to UTC and gives the wrong day in India.
- Version the schema with migrations from the first commit.
- Change data only inside `database.write(...)`. It is one transaction, and writes run one at a time. Repository functions that change data take the `Writer` it provides. Never call `write` inside `write`. Each copy of the app opens its own connection, because Android can load the app twice.
- Test against real SQLite with `openTestDatabase()` from `src/data/testing/`.
- Android backup is off (`allowBackup: false`), so health data is not copied to the user's Google account.

## Tables

Domain types live in `src/engine/types.ts`, and settings in `src/data/settings.ts`.

```ts
type Patient = { id: string; name: string; age: number; city: string; familyPermission: boolean };

type FamilyMember = { id: string; patientId: string; name: string; relation: string; city: string };

type Medicine = {
  id: string; patientId: string;
  name: string;
  doseText: string;            // exactly as the doctor wrote it; never parsed
  qtyPerDose: number;          // used only for stock maths; may be 0.5
  unit: 'tablet' | 'ml' | 'other';
  times: string[];             // ['09:00', '21:00']
  food: 'before' | 'after';
  startDate: string; endDate: string | null;
  stock: number; expiryDate: string;
  scheduleFrom: number;        // no dose is created before this moment
  archivedAt: number | null;   // removal archives, so history survives
};

type Dose = {
  id: string;                  // `${medicineId}_${date}_${time}`, or `demo_${uuid}`
  medicineId: string; patientId: string;
  medicineName: string; doseText: string; qtyPerDose: number;
  food: 'before' | 'after';    // these four are copied at creation
  date: string; time: string; scheduledAt: number;
  source: 'schedule' | 'demo' | 'seed';
  waitMs: number;              // 600_000 normally, 10_000 for demo doses
  cycleStartAt: number;        // scheduledAt, or the new time after a snooze
  snoozeCount: number;
  takenAt: number | null;
  stockDeducted: number;       // actual amount removed, needed for undo
  notConfirmedAt: number | null;
};

type FamilyAlert = {
  id: string; doseId: string;  // doseId is UNIQUE: at most one alert per dose
  patientId: string; createdAt: number;
  resolvedAt: number | null;
};

type RefillRequest = {
  id: string; medicineId: string; pharmacyName: string;
  requestedAt: number; status: 'requested' | 'closed';
};

type Prescription = { id: string; patientId: string; fileUri: string; addedAt: number };

type Settings = {
  setupComplete: boolean; role: 'patient' | 'family';
  language: 'hi' | 'en'; voiceOn: boolean;
  textSize: 'normal' | 'large' | 'xlarge'; demoMode: boolean;
};
```

The settings table also holds `firstLaunchDone`. Sample data loads by itself only while this is absent, so "Delete my data" must keep it.

`Prescription.fileUri` holds only the file name. Photos are in `prescriptions/` in the document directory; `src/services/photos.ts` joins the two when reading, because the absolute path can change after an iPhone app update.

"Delete my data" is `src/data/delete-data.ts` for the database, then the photos, then the settings on screen. The next refresh cancels every notification. A new table must be added to its list; a test fails if any row is left.

An iPhone may include the app's data in the user's own iCloud backup. Expo has no setting to leave it out.

## Creating dose rows
- On reconcile (see REMINDER_FLOW.md), create missing rows from the last reconciled date through today + 7 days. The deterministic ID makes this safe to repeat.
- Respect start and end dates (both inclusive), and never create a dose earlier than the medicine's `scheduleFrom`. Set it to now when a medicine is added or edited; otherwise adding an 08:00 timing at 15:00 would create a dose for this morning and wrongly alert family. Seeded medicines use 7 days ago.
- Changes to medicines go through `src/data/medicine-changes.ts`. An edit replaces stock only if the user changed it, because a dose may be confirmed while the form is open.
- If a medicine's times are changed after it was taken today, the new times start tomorrow and today's other doses keep their old times (`editStartsAt`). Otherwise moving a taken 9:00 dose to 10:00 would ask for it twice.
- Editing or archiving a medicine deletes its future, unanswered rows and recreates them if needed. Past, taken and currently due rows never change. Order inside one write: reconcile, delete the rows from `dosesToReplan`, save the medicine with the new `scheduleFrom`, then reconcile again.

## Stock maths

```
confirm:  stockDeducted = min(stock, qtyPerDose);  stock -= stockDeducted
undo:     stock += stockDeducted;  stockDeducted = 0;  takenAt = null
daysLeft = floor(stock / (qtyPerDose * times.length))
lowStock = daysLeft <= 5
expiringSoon = 0 <= daysToExpiry <= 30
expired  = daysToExpiry < 0
```

- Confirm and undo each run in one database transaction, and do nothing if the dose is already in the target state. A double tap must deduct once.
- Zero stock never blocks confirming a dose.
- An expired medicine shows "Expiry date has passed. Please speak to your pharmacist."
- Round displayed stock to 2 decimals.
