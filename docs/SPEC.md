# MedAlert product spec

Name: MedAlert – Smart Medicine Reminder & Delivery Service
Tagline: "Never Miss a Dose, Never Miss a Moment of Care."

MedAlert helps elderly people and long-term patients in India take medicines on time, lets family check on them, and helps with refills. It is a college project that uses sample data only.

## Scope of version 1

In scope: one phone, two roles (Patient and Family member), data stored on the phone, Android and iPhone.

Out of scope: servers, login, sync between phones, remote push, real payments, real pharmacy orders, reading prescriptions automatically, drug information, non-daily schedules (weekly, alternate days, "as needed").

## Roles

| | Patient | Family member |
|---|---|---|
| Opens on | Today | Family |
| Confirm, snooze or undo a dose | Yes | No, view only |
| Add or edit medicines, update stock, request refill | Yes | Yes, if permission is on |
| Change family permission, delete data | Yes | No |
| Switch role | Yes, in More | Yes, in More |

When family permission is **off**, the Family role sees one plain message on Today, Medicines, Family, Refill, Prescriptions and History: sharing is turned off by the patient. No dose, medicine or alert details appear. Build this as one shared guard, not a check in each screen.

Reminders are for the patient. The full-screen reminder and speech do not appear in the Family role. System notifications still fire; tapping one offers to switch to the Patient role.

## Navigation

Bottom tabs, always with icon and word: **Today, Medicines, Family, Refill, More**.
More contains Prescriptions, History, Plans, Settings, Switch role, Demo mode and the safety note.

## Screens

### 1. Welcome
- App name, tagline, language choice (हिन्दी / English), then role choice (Patient / Family member).
- After role choice, explain in one sentence why notifications are needed, then ask for permission.
- First launch loads the sample data. After "Delete my data", Welcome offers "Load sample data" and "Start empty". Starting empty makes a patient with no name (shown as "Patient") and sharing turned off.
- Shown only until setup is complete.

### 2. Today
- Today's doses in time order. Each card: time, medicine name, dose as written, before/after food, status as icon + word.
- The due dose is shown first, larger, with **Mark as taken** and **Remind me later**.
- Doses that are Not confirmed come next, above taken and upcoming ones, so the patient does not have to search for them.
- An upcoming dose can be confirmed from 30 minutes before its time. Before that, no confirm button is shown.
- A "Not confirmed" dose shows the missed-dose safety text and an "I have taken it" button.
- After confirming, show **Undo** for 10 seconds.
- Notices for low stock, expiry, and notifications being turned off.
- Empty state: "No medicines today" with an Add medicine button.

### 3. Medicines, and Add/Edit medicine
- List shows name, dose, timings, stock left and warnings, with Edit and Remove buttons. Removal asks for confirmation.
- Fields: name; dose as written by the doctor (free text, never interpreted); quantity per dose; unit (tablet, ml, other); one or more timings; before/after food; start date; end date (optional); quantity in stock; expiry date.
- Validation: name, dose text, before/after food, at least one timing, stock and expiry date are required, and none is filled in with a guess; quantity per dose > 0; stock ≥ 0; decimals allowed (half a tablet); end date not before start date; no duplicate timings. Errors are in words beside the field.
- Use steppers and native date/time pickers rather than typing where possible. Split the form into short steps. An existing medicine can be saved from any step.

### 4. Prescriptions
- Take a photo or choose one, view full screen, delete with confirmation. Family can do the same while sharing is on.
- Photos stay on the phone. The app never reads or interprets them.

### 5. Family Care
- Each patient's name, age and city, with today's doses and statuses.
- Open alerts at the top: "Dose not confirmed, please check", with patient, medicine and time. Show those from today and yesterday; older ones are in History.
- If the dose is confirmed later, the alert closes and shows "Confirmed later at 9:40".
- If the patient chose "Remind me later", show that, so family is not worried needlessly.

### 6. Refill
- Each medicine: stock left, days left, low-stock and expiry warnings in words.
- **Request refill** sends a simulated request to a sample partner pharmacy, then shows "Request sent (demo)". One open request per medicine.
- Requesting does not change stock. **Update stock** adds the received quantity and closes the request.
- Always show the licensed-pharmacy note.

### 7. History
- Doses by day with status, last 30 days. The first 7 days are shown, then a "Show older days" button.
- Weekly chart: confirmed out of total for each of the last 7 days, with the numbers printed beside each bar. Do not rely on colour. Demo doses, and doses not yet due or still waiting for an answer, are not counted.

### 8. Plans
- Basic (Free), Premium (₹99/month), Family Care (₹199/month). Display only, with a "No payment is taken in this demo" line. No plan locks any feature.

### 9. Settings
- Language, voice on/off, text size (Normal, Large, Extra large), family permission on/off, delete my data.
- Notification status with a button to open phone settings, and on Android the exact alarm status, with a button only while alarms are not allowed.
- "Test voice" button, with a message if no Hindi voice is installed.
- Delete my data: confirm once; then clear the database, photos, scheduled notifications and settings, and return to Welcome.

## Safety rules (these override everything else)

1. Never diagnose, suggest a medicine, or suggest or change a dose.
2. Never tell the user to take a double dose, or to take or skip a late dose. For any missed or unconfirmed dose, the only guidance is: "Please follow your doctor's or pharmacist's advice."
3. Family alerts say "Dose not confirmed, please check". Never say the medicine was missed, in the UI, notifications, speech or History.
4. Show on Welcome and More: "MedAlert is a reminder tool. It does not replace a doctor and is not an emergency service."
5. Show on Refill: refills are supplied by licensed pharmacies against a valid prescription.
6. Use only "Medicine A/B/C" as sample names. No real drug names in code, tests or placeholders.

## Sample data

Patient: Mr. Sharma, 68, Lucknow. Family member: Priya, daughter, Pune. Family permission on. Pharmacy: "Sample Partner Pharmacy, Lucknow".

| Medicine | Dose | Timings | Food | Stock | Expiry | Shows |
|---|---|---|---|---|---|---|
| Medicine A | 1 tablet | 08:00 | After | 30 | today + 300 days | Healthy |
| Medicine B | 1 tablet | 13:00, 20:00 | After | 40 | today + 25 days | Expiry warning |
| Medicine C | 1 tablet | 09:00, 21:00 | Before | 6 | today + 200 days | Low stock (3 days) |

Start date is today − 7 days. Seed the previous 7 days of history, mostly taken with a few not confirmed. Seeded history does not change stock or create alerts. Doses earlier today than the moment of seeding are seeded as taken, so the first launch does not open with alerts.
