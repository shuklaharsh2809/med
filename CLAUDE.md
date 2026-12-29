# MedAlert

A medicine reminder app for elderly patients in India and their families. College project, sample data only. It is a native mobile app for Android and iPhone, not a website.

## Read before working

| File | Read it when |
|---|---|
| [docs/TASKS.md](docs/TASKS.md) | Starting any work: find the next task |
| [docs/SPEC.md](docs/SPEC.md) | Building or changing any screen |
| [docs/REMINDER_FLOW.md](docs/REMINDER_FLOW.md) | Touching doses, notifications, voice, alerts or demo mode |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Touching storage, stock or dates |
| [docs/DESIGN.md](docs/DESIGN.md) | Writing any UI |
| [docs/COPY.md](docs/COPY.md) | Adding or changing any text |

If two documents disagree, the safety rules win, then REMINDER_FLOW, then DATA_MODEL, then SPEC. Point out the conflict and fix the document.

## Safety rules: never break these
1. Never diagnose, suggest a medicine, or suggest or change a dose.
2. Never advise a double dose, or taking or skipping a late dose. Say only: "Please follow your doctor's or pharmacist's advice."
3. Say "Dose not confirmed, please check". Never say a medicine was missed.
4. Create family alerts only when the patient has given permission.
5. Do not reword the locked text in COPY.md.
6. No real drug names or real patient data anywhere, including tests.
7. Health data stays on the phone. No analytics, trackers, or network calls carrying user data, and no health data in logs.

## Stack
- Node 22.13+ (22.x) or 24.3+ (24.x); Node 20 is not supported by this SDK
- Expo SDK 58, React Native, TypeScript (strict), Expo Router
- `expo-sqlite`, `expo-notifications`, `expo-speech`, `expo-audio`, `expo-image-picker`, `expo-file-system`, `expo-symbols` (icons), `@react-native-community/datetimepicker`
- Jest and React Native Testing Library
- Install Expo and React Native packages with `npx expo install`, never plain `npm install`.
- Expo APIs change between versions. Read the page for this SDK at `https://docs.expo.dev/versions/v58.0.0/` before using one, rather than relying on memory.
- Ask before adding any other library, a backend, or a paid service.

## Structure
```
src/app/          Expo Router screens only; thin, no business logic, no tests
src/engine/       Pure reminder and stock logic; no React, Expo or Date.now()
src/data/         SQLite, migrations, repositories, sample data
src/services/     Notifications, speech, sound, photos
src/components/   Shared UI
src/i18n/         en.ts, hi.ts
src/theme/        Colours, sizes
src/__tests__/    Tests for screens and components
modules/          Our own native code; rebuild the app after changing it
scripts/          Project checks
```
Put engine and data tests beside the code they test. Import with `@/`, for example `@/engine/status`.

## Code rules
- Pass `now` into engine functions. Do not read the clock inside them.
- Timers only refresh the screen. Stored times decide a dose's status.
- Demo mode uses the same code as real reminders; only `waitMs` differs.
- Only `reconcile()` schedules or cancels notifications.
- No hardcoded text or colours in screens. Add every string in both languages.
- No `any`, no silently ignored errors. Show the user a simple message when something fails.
- **No file over 300 lines.** This covers code, tests, styles and docs. If a file would go over, split it by responsibility (a component, hook, helper, or one text file per feature) before continuing. Do not squeeze lines together or turn the check off to fit. Only generated files such as `package-lock.json` are exempt.
- Keep it simple: build what the current task needs, and nothing for later.

## Commands
Use the Node version in `.nvmrc`. If `node -v` is older, run `source ~/.nvm/nvm.sh && nvm use` in the same command.
```
npm install               First-time setup
npm run check             File length, types, lint and tests
npm run android           Build and open on Android
npm run ios               Build and open on iPhone simulator
npm start                 Start the dev server only
npx expo-doctor           Check packages and config; run after adding a package
```

Automatic checks, which must not be weakened or bypassed:
- A hook in `.claude/settings.json` reports any file over 300 lines right after you edit it.
- `npm run lines` checks every file, including ones changed from the shell.
- Lint blocks colour codes and untranslated JSX text in `src/app/` and `src/components/`.
- Lint blocks `any`, and blocks React, Expo, storage or clock access inside `src/engine/`.

`ios/` and `android/` are generated and ignored by git. Never edit them; change `app.json` instead.
Keep ESLint on version 9 and `react-dom` on the same version as `react`; other versions break the install.

Use development builds to test notifications. Expo Go does not include this app's custom sound or permission settings.

## How to work
1. Take the next unticked task in TASKS.md. Do only that task.
2. Write engine tests before engine code.
3. Run `npm run check`, then run the app and do the task's own check on both platforms.
4. Tick the task, and report what was tested and what was not. Never claim something was tested on a phone or simulator if it was not.
5. If the documents do not answer a product question, ask. For small details, choose the simplest option for an elderly user and mention it.
6. Do not commit or push unless asked.

## A task is done when
- `npm run check` passes and the task's check passes.
- No file is over 300 lines.
- It works in Hindi and English, and at the largest text size.
- Every status has a word and an icon, not only a colour.
- Data survives an app restart.
- No safety rule is broken.
