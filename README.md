# MedAlert

Smart medicine reminders for elderly patients in India and their families. "Never Miss a Dose, Never Miss a Moment of Care."

A college project for Android and iPhone, built with Expo and React Native. It uses sample data only.

MedAlert is a reminder tool. It does not replace a doctor and is not an emergency service.

## What it does

- **Reminders** with sound and a Hindi or English voice, even when the app is closed. They repeat after 10 minutes.
- **Family alerts** when a dose is not confirmed after 20 minutes, only if the patient allows sharing.
- **Medicines, stock and refills**, with low-stock and expiry warnings. Refill requests are simulated.
- **Prescriptions, history and a weekly chart.**
- Hindi and English, three text sizes, and large buttons.

Everything stays on the phone. There is no server, login, tracking or payment. The patient and family share one phone and switch roles in More.

## Try it quickly

1. Open the app, choose a language and **Patient**, and allow reminders.
2. In **More**, turn on **Demo mode**.
3. On **Today**, press **Trigger reminder now**. Leave it unanswered for 20 seconds.
4. In **More**, switch to **Family member** to see the alert.
5. Switch back and press **I have taken it**. The alert closes and the stock goes down by one dose.

## Setup

You need Node 24 (see `.nvmrc`), plus Android Studio for Android or Xcode for iPhone. Expo Go is not enough, because the app has its own sound and native code.

```
nvm use
npm install
npm run check      # file length, types, lint, tests
npm run android    # or: npm run ios
```

## Android APK

```
npx expo prebuild --platform android
cd android
./gradlew :app:assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a
```

The file is `android/app/build/outputs/apk/release/app-release.apk`. Copy it to an Android phone and open it to install. It is signed with a test key, so it is fine for a demonstration but not for Google Play.

After installing, allow notifications and alarms when the app asks. For the Hindi voice, press **Test voice** in Settings; it explains what to do if the phone has none.

An iPhone needs Xcode and an Apple ID: open `ios/MedAlert.xcworkspace`, choose your team, and run it on the connected phone.

## Known limits

- The family alert is on the same phone. It appears when the app is next opened, showing the correct time.
- The voice cannot speak while the app is closed; the phone plays the reminder sound instead.
- Tested on an emulator and a simulator, not yet on real phones. The Hindi text needs a check by a fluent speaker.

## Documents

- [CLAUDE.md](CLAUDE.md): rules for coding agents
- [docs/SPEC.md](docs/SPEC.md): what the app does
- [docs/TASKS.md](docs/TASKS.md): build order, progress and what was tested
