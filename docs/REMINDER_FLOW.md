# Reminder flow

This is the core of the app. Build it as pure functions in `src/engine/` with `now` passed in, and test it before building the UI on top.

## Main rule: time decides, not timers

The phone can close the app at any moment, so a JavaScript timer must never be the only thing that moves a dose forward. Status is calculated from stored times and `now`. Timers only refresh the screen.

## Statuses

With `wait = dose.waitMs` and `start = dose.cycleStartAt`:

| Status | Condition | What happens |
|---|---|---|
| Taken | `takenAt` is set | Nothing further |
| Upcoming | `now < start` | Waiting. If `snoozeCount > 0`, show "Reminder again at 8:10" |
| Due now | `start <= now < start + 2*wait` | First reminder at `start`, repeat at `start + wait` |
| Not confirmed | `now >= start + 2*wait` | Set `notConfirmedAt`; create family alert if permission is on |

Timeline for an 08:00 dose: 08:00 reminder → 08:10 repeat → 08:20 not confirmed, family alert.
Timeline in demo mode: 0 s reminder → 10 s repeat → 20 s not confirmed, family alert.

## Actions
- **Mark as taken:** set `takenAt`, deduct stock, cancel the dose's notifications, stop sound and speech, resolve any open alert. Allowed from 30 minutes before the scheduled time, and later the same way from "Not confirmed".
- **Remind me later:** `cycleStartAt = now + wait`, `snoozeCount += 1`, reschedule notifications. Allowed 3 times per dose; then hide the button, so family is still told if there is no confirmation. Available only while Due now.
- **Undo (10 seconds):** reverse the confirmation and restore stock. Status is then recalculated, and future notifications are rescheduled.

## Family permission
- Checked at the moment the alert would be created. Permission off means no alert is created, and none is created later for that dose.
- Turning permission off hides existing alerts. Turning it on shows them again but does not create alerts for older doses.

## Reconcile

One function, `reconcile(now)`, safe to run any number of times. It must not run twice at once.

1. Create missing dose rows.
2. Mark doses that have reached Not confirmed. Use `start + 2*wait` as the time, not `now`, in case the app was closed.
3. Create family alerts where allowed.
4. Sync scheduled notifications with what should exist.

Run it on app start, on return to foreground, after any change to medicines, doses or relevant settings, when a notification is tapped, and at the next status change while the app is open.

## When the app is open
- Show a full-screen reminder: medicine, dose as written, food instruction, **Mark as taken**, **Remind me later**. No other choices.
- Play the sound (`src/services/announcer.ts` makes sure each reminder sounds once), then speak in the chosen language if voice is on. Do this once at `start` and once at `start + wait`.
- If several doses are due together, show them one after another, the longest waiting first, with a count of the others. The voice announces all of them in turn. Never swap the dose on screen by itself while it is still due, because the user may be about to press a button.
- The reminder has no close button. It goes away when the dose is answered or becomes Not confirmed.
- Return `shouldShowBanner: false` and `shouldPlaySound: false` from the notification handler for dose reminders, so sound does not play twice. The in-app reminder replaces them.

## When the app is closed or in the background
- The phone shows a scheduled local notification with sound. **Speech cannot run while the app is closed.** Opening the notification shows the full-screen reminder and speaks it.
- Schedule two notifications per dose, at `start` and `start + wait`, with identifiers `${dose.id}_1` and `${dose.id}_2`.
- Notification text includes medicine name and "Time for your medicine". It also appears on the lock screen, so nothing more sensitive goes in it.
- A family alert is created when the app next opens, showing the correct earlier time. This is a known limit of the one-phone version.

## Notification rules
- iOS keeps at most 64 pending local notifications per app. Schedule only the nearest 30 doses (60 notifications), plus one at the end of that window saying "Please open MedAlert to continue reminders". Reconcile tops this up on each open.
- Only reconcile schedules or cancels notifications. Screens never do.
- Android channel `dose_reminders_v1`: high importance, custom sound. A channel's sound cannot be changed after it is created, so a new sound needs a new channel ID.
- Create the Android channel before asking for notification permission.
- Android 12+ needs `SCHEDULE_EXACT_ALARM` for on-time delivery, and Android 14+ turns it off by default for new installs. Without it, reminders may be late. Explain this in simple words, request it, and show its state in Settings. Do not use `USE_EXACT_ALARM` without asking; Google Play restricts it.
- Notification buttons: "Mark as taken" and "Remind me later", both opening the app (`opensAppToForeground: true`). Do not rely on handling them in the background, because it does not work the same on both platforms. Do not use ":" or "-" in category identifiers.
- Handle a tap that launches the app from closed, not only taps while it is running.
- If notification permission is refused, the app still works while open, and Today shows a clear notice.

## Voice
- `expo-speech` with an Indian voice (`hi-IN` or `en-IN`) if the phone has one, rate about 0.85. Always pass the exact `voice` with a bare `language` (`hi`). On Android, `language: 'hi-IN'` is silently ignored and Hindi is read by an English voice.
- Do not wait only for `onDone` or `onStopped`: Android does not always send them. `src/services/speech.ts` handles this.
- Call `Speech.stop()` before starting a new reminder and on confirm.
- Use only voices stored on the phone; others send the medicine name to Google and fail without internet. On Android, `modules/offline-voices` says which are downloaded, because Expo does not. If that check fails, play only the chime. Also skip names ending in `-language`: they pick another voice themselves.
- On Android, `getAvailableVoicesAsync()` fails until the voice engine has started. Retry for a few seconds, and stay silent if the dose was answered meanwhile.
- Use `getAvailableVoicesAsync()` to check for a Hindi voice. If there is none, still show the Hindi text and play the sound, and explain in Settings how to install a voice. Never read Hindi text with an English voice.
- On an iPhone in silent mode, speech makes no sound. Mention this next to the voice setting.

## Demo mode
- Switched on in More. A clear "Demo mode" label with a **Trigger reminder now** button then appears on Today.
- Triggering creates a new dose with `source: 'demo'`, `scheduledAt = now` and `waitMs = 10_000`, using the first active medicine that is low in stock, otherwise the first active medicine. With no medicines, ask the user to add one.
- From there it follows exactly the same code as a real dose: sound, speech, repeat, family alert, stock reduction. Do not write a separate demo path.
- Only demo doses use the 10-second wait. Real doses keep 10 minutes even while demo mode is on.
- Demo doses have a "Demo" label in Today and History, and are left out of the weekly chart.
- The 10-second flow must work while the user switches to the Family role: status and alerts update live.

## Tests that must exist
- Each status boundary: 1 ms before, exactly at, and after.
- Confirm on time, during the repeat, after Not confirmed, and twice quickly (one deduction).
- Snooze up to the limit, then no response leads to a family alert.
- Permission off at escalation: no alert, including after turning it back on.
- App closed for 3 days: correct rows, correct times, no duplicates; reconcile twice changes nothing.
- Dose at 23:55 escalating after midnight stays on its own date.
- Medicine added at 15:00 with an 08:00 timing creates no dose for this morning.
- Editing timings keeps past doses unchanged.
- Changing times after a dose was taken today creates no new dose today.
- Never more than 61 pending notifications.
- Undo restores the exact stock, including when stock was below one dose.
