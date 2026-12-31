# Build tasks

Work in order, one task at a time. A task is ticked only when its check passes. Add a short note under a task for anything skipped or not tested.

## Phase 0: Foundation
- [x] **0.1 Project setup.** Expo SDK 58 with TypeScript and Expo Router, strict mode, lint, Jest.
  *Done: project base, packages, lint, types, tests, file length check. JavaScript bundles build for both platforms.*
  *Tested 28 Dec 2026: native debug builds open on a Pixel 9 emulator and an iPhone 18 Pro simulator (iOS 27). Not tested on real phones.*
  *Check: app opens on an Android emulator and iPhone simulator; `npm run check` passes.*
- [x] **0.2 Theme, text and shared components.** Colours, text scaling, both languages, Button, Card, StatusBadge, Screen, Notice.
  *Tested 28 Dec 2026 on the emulator and simulator: Hindi and English at the largest text size. Hindi was also checked with a very large phone font (Android 2.0x, iPhone accessibility-large). Screen readers and real phones not tested. Android status bar icons are now dark. Language and text size are not saved yet; task 0.3 adds that.*
  *Check: components look right in both languages at the largest text size.*
- [x] **0.3 Database, repositories and sample data.** Also save the language and text size settings.
  *Tested 28 Dec 2026 on the emulator and simulator: sample data, language and text size remain after restarting, with no duplicates. The "could not open" and "could not save" messages were not triggered on a device.*
  *All tables exist. Repositories for alerts, refills and prescriptions are left to the tasks that need them. Today's rows are seeded; reconcile (1.2) creates the following days.*
  *Check: data remains after restarting; seeding twice makes no duplicates.*

## Phase 1: Reminder engine
- [x] **1.1 Pure engine.** Status, dose creation, stock maths, snooze, undo, alerts.
  *Tested 28 Dec 2026 with automated tests. The migration to `scheduleFrom` ran on the emulator and simulator with data kept. No screen uses the engine yet.*
  *Check: every test listed in REMINDER_FLOW.md passes, except the pending-notification one.*
- [x] **1.2 Reconcile and notifications.** `reconcile()` with saved data, permissions, channel, sound, scheduling, tap handling, notification limit.
  *Includes: saving confirm, undo and snooze in one write each, and storing the last reconciled date.*
  *Tested 28 Dec 2026 on the emulator and simulator with the app killed: reminder and repeat arrive on time, and "Mark as taken" on the notification confirms, reduces stock and cancels the repeat. Short test doses were used. Not tested: real phones, phone restart, battery saver, "Remind me later" on the notification.*
  *Check: with the app closed, a reminder and its repeat arrive on both platforms; confirming cancels the repeat.*
- [x] **1.3 Voice and in-app reminder.** Full-screen reminder, sound, speech, queue.
  *Tested 28 Dec 2026 on the emulator and simulator: full-screen reminder, repeat, two medicines due together, and Hindi and English voices chosen correctly. Sound and speech were checked through logs, not by ear. "Remind me later" was tested on iPhone only.*
  *Not tested: a phone without a Hindi voice, screen readers, real phones.*
  *Check: Hindi and English both speak; sound plays only once.*

- [x] **1.4 Keep the voice on the phone (Android).** A small native module, `modules/offline-voices`, reports which voices are downloaded. No other voice is used.
  *Tested 29 Dec 2026 on the emulator, through logs and not by ear. With no Hindi voice downloaded, only the chime plays and nothing is sent. After downloading it, Hindi uses the phone's own voice, online and in airplane mode. English does too (online).*
  *Not tested: real phones, and voice engines other than Google's, such as Samsung's.*
  *Telling the user how to download a voice is part of Settings (3.2).*
  *Check: with no downloaded Hindi voice, the chime plays and the log shows no server voice; after downloading it, Hindi speaks in airplane mode.*

## Phase 2: Four main screens
- [x] **2.1 Tabs, roles and Today**, including demo mode.
  *Tested 28 Dec 2026 on the emulator and simulator: tabs, role switch, demo reminder, confirm, undo, "Not confirmed" after 20 seconds with a saved alert. On the emulator only: low-stock and expiry notices, the sharing-off message, and the largest text in both languages.*
  *Fixed here: just after an Android phone started, the reminder played no voice.*
  *Not tested: real phones, screen readers, tapping a notification while in the Family role.*
  *Medicines, Family and Refill show "not ready yet" until their tasks. Language and text size sit on More until 3.2.*
- [x] **2.2 Medicines and Add/Edit medicine.**
  *Tested 29 Dec 2026 on the emulator and simulator, in Hindi: adding and editing, the time and date pickers, a real 9:00 PM reminder arriving over the open form with nothing lost, and leaving without saving. On the emulator only: English, the largest text size, duplicate times, removing, editing as a family member, and the Android Back button.*
  *Not tested: real phones, screen readers.*
- [x] **2.3 Family Care**, including the permission guard.
  *Tested 29 Dec 2026. Emulator (Hindi, largest text) and simulator (English): a demo dose left unanswered shows the alert, and confirming it later closes the alert. On the emulator only: the alert appears while the Family screen is open, "Confirmed later at", and the sharing-off message hiding an open alert.*
  *Also here: if a medicine was already taken today, changed times start tomorrow (checked by automated tests; only the note was seen on the emulator).*
  *Alerts from today and yesterday are shown; older ones wait for History (3.4). Not tested: real phones, screen readers.*
  *Test with the emulator's `-no-audio` option, so reminders do not speak through the computer.*
- [x] **2.4 Refill**, including Update stock.
  *Tested 29 Dec 2026. Emulator (English, and Hindi at largest text) and simulator (English, normal text): a request leaves the stock unchanged; Update stock adds the amount, closes the request, and is still there after a restart. On the emulator only: the low-stock warning clears, an empty amount shows a message, and the sharing-off message hides the medicines from the family.*
  *Sharing was turned off in the saved test data, because its switch comes with Settings (3.2). Not tested: real phones, screen readers.*
- [x] **2.5 Check the main flow** (below) before going further. Fix everything found.
  *Tested 29 and 31 Dec 2026 on the Android emulator, in English, and in Hindi at the largest text. Deleting was checked in Hindi only, and the refill step in English during 2.4.*
  *Fixed: unconfirmed doses were hidden at the bottom of Today. They now come right after due ones.*
  *Also seen: with the app closed for two days, every dose had one row and one alert, at the right time.*
  *Not tested: iPhone, because its simulator cannot be muted and reminders speak aloud.*

## Phase 3: Remaining screens
- [x] **3.1 Welcome** and permission explanation.
  *Tested 31 Dec 2026: a fresh install on the emulator, including the phone's own permission question, "Load sample data" and "Start empty". On the simulator: Hindi, and "Not now".*
- [x] **3.2 Settings**, including delete my data.
  *Tested 31 Dec 2026 on the emulator: every setting, a phone with no Hindi voice, sharing off, and delete. After deleting, no rows, photos or alarms were left.*
  *Not tested by ear: the voice from "Test voice".*
- [x] **3.3 Prescriptions.**
  *Tested 31 Dec 2026 on the emulator: camera, refusing the camera, choosing, viewing and deleting a photo; the file is removed too.*
  *Not tested: Android closing the app while the camera is open.*
- [x] **3.4 History** and weekly chart.
  *Tested 31 Dec 2026 on the emulator and simulator, in Hindi. "Show older days" by automated test only.*
- [x] **3.5 Plans** and the More screen.
  *Tested 31 Dec 2026 on the emulator in Hindi at the largest text.*

## Phase 4: Finish
- [ ] **4.1 Accessibility pass:** largest text, screen reader, contrast, touch sizes, both languages.
  *Tested 31 Dec 2026 on the emulator with the largest app text and a 2.0x phone font: every control has a label and is at least 48 dp, and no layout breaks. Contrast limits are in DESIGN.md.*
  *Left: use the app with TalkBack and VoiceOver on real phones.*
- [x] **4.2 Safety pass:** compare every screen, notification and spoken line with the safety rules and the words not to use.
  *Done 31 Dec 2026: text reviewed, an automated test blocks the words not to use, the app makes no network calls, and logs hold no health data.*
- [ ] **4.3 Full flow on both platforms**, on real phones where available.
  *Tested 31 Dec 2026 with the installable app on the emulator: Welcome, demo mode, reminders after a phone restart, "Remind me later" on the notification, photos and delete. The main flow result is under 2.5.*
  *On the simulator: Welcome, Today, History, Settings, choosing and viewing a photo, and delete.*
  *Left: reminders on iPhone in this version (the simulator cannot be muted), and everything on real phones.*
- [ ] **4.4 README** with setup steps, and an installable Android APK. Decide how to share the iPhone version with the project owner.
  *Done 31 Dec 2026: README and a 51 MB APK that installs and runs on the emulator.*
  *Left: the project owner decides how to share the iPhone version. The README gives the steps with Xcode.*

## Main flow test

Run in English, then Hindi.

1. Add a medicine with a timing a few minutes ahead. It appears on Today as Upcoming.
2. Close the app. The real notification arrives on time, and tapping it opens the reminder.
3. Confirm it. Status becomes Taken and stock falls by exactly one dose.
4. Turn on demo mode and trigger a reminder. Full-screen alert, sound and speech appear.
5. Ignore it. It repeats at 10 seconds, and becomes Not confirmed at 20 seconds.
6. Switch to Family. "Dose not confirmed, please check" is shown.
7. Switch back and confirm the dose. Stock falls once, and the family alert closes.
8. Turn family permission off and repeat steps 4–5. No family alert appears, and the Family role shows only the sharing message.
9. Request a refill for Medicine C. The request shows as sent, and stock is unchanged. Update stock, and the low-stock warning clears.
10. Restart the app. Everything is still there.
11. Delete my data. Nothing remains, and no old notification arrives.

## Before release
- [ ] A fluent Hindi speaker has checked the text.
- [ ] Hindi speech tested on at least one real Android phone and one real iPhone.
