import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

export type ReminderAccess = {
  /** The phone may show reminders at all. */
  notifications: boolean;
  /** Reminders arrive on time. Always true on iPhone; Android needs a separate permission. */
  onTime: boolean;
};

export async function getReminderAccess(): Promise<ReminderAccess> {
  const { granted } = await Notifications.getPermissionsAsync();
  if (Platform.OS !== 'android') return { notifications: granted, onTime: true };
  const alarms = await Notifications.getExactAlarmPermissionsAsync();
  return { notifications: granted, onTime: alarms.granted };
}

export async function askForNotifications() {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (granted) return;
  // After a refusal the phone no longer shows its question, so open its settings instead.
  if (canAskAgain) await Notifications.requestPermissionsAsync();
  else await Linking.openSettings();
}

export async function askForOnTimeAlarms() {
  await Notifications.requestExactAlarmPermissionsAsync();
}

export const openPhoneSettings = () => Linking.openSettings();
