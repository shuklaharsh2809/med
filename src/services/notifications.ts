import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { PlannedNotification } from '@/engine/notifications';
import { translate, type Language } from '@/i18n/translate';
import { colors } from '@/theme/colors';

// Android fixes a channel's sound when it is created. A new sound needs a new channel ID.
const CHANNEL_ID = 'dose_reminders_v1';
const SOUND = 'reminder_chime.wav';
const WITH_LATER = 'dose_reminder';
const WITHOUT_LATER = 'dose_reminder_no_later';

export const notificationActions = { taken: 'taken', later: 'later' } as const;

// While the app is open, its own reminder replaces the phone's notification.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Android shows no permission question until a channel exists, so run this before asking. */
export async function prepareNotifications(language: Language) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: translate(language, 'notification.channel'),
      importance: AndroidImportance.HIGH,
      sound: SOUND,
      vibrationPattern: [0, 400, 200, 400],
    });
  }
  // Both buttons open the app, because background handling differs between the two platforms.
  const options = { opensAppToForeground: true };
  const taken = { identifier: notificationActions.taken, buttonTitle: translate(language, 'dose.markTaken'), options };
  const later = { identifier: notificationActions.later, buttonTitle: translate(language, 'dose.later'), options };
  await Notifications.setNotificationCategoryAsync(WITH_LATER, [taken, later]);
  await Notifications.setNotificationCategoryAsync(WITHOUT_LATER, [taken]);
}

function describe(item: PlannedNotification, language: Language) {
  if (item.kind === 'topUp') return { title: 'MedAlert', body: translate(language, 'notification.topUp') };
  // This shows on the lock screen, so it holds only the medicine name.
  const medicine = item.dose.medicineName;
  const text =
    item.kind === 'first'
      ? { title: translate(language, 'notification.title'), body: medicine }
      : {
          title: translate(language, 'notification.repeatTitle'),
          body: translate(language, 'notification.repeatBody', { medicine }),
        };
  return { ...text, categoryIdentifier: item.canSnooze ? WITH_LATER : WITHOUT_LATER };
}

/** Makes the phone's waiting notifications match the plan, changing only what differs. */
export async function syncNotifications(planned: PlannedNotification[], language: Language, onTime: boolean) {
  const wanted = new Map(
    planned.map((item) => {
      const content = describe(item, language);
      // Includes the alarm permission, so allowing it later reschedules everything on time.
      return [item.id, { item, content, signature: JSON.stringify([item.at, content, onTime]) }];
    }),
  );
  for (const { identifier, content } of await Notifications.getAllScheduledNotificationsAsync()) {
    if (wanted.get(identifier)?.signature === content.data?.signature) wanted.delete(identifier);
    else await Notifications.cancelScheduledNotificationAsync(identifier);
  }
  for (const { item, content, signature } of wanted.values()) {
    if (item.at <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: item.id,
      content: {
        ...content,
        sound: SOUND,
        color: colors.tealDark,
        data: { signature, doseId: item.kind === 'topUp' ? null : item.dose.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.at,
        channelId: CHANNEL_ID,
        // Meant for medicine reminders: battery saving does not delay it.
        delivery: 'alarmClock',
      },
    });
  }
}

/** Clears notifications already on screen once their dose has been answered. */
export async function dismissAnswered(waitingDoseIds: Set<string>) {
  for (const { request } of await Notifications.getPresentedNotificationsAsync()) {
    const doseId = request.content.data?.doseId;
    const isWaiting = typeof doseId === 'string' && waitingDoseIds.has(doseId);
    if (!isWaiting) await Notifications.dismissNotificationAsync(request.identifier);
  }
}
