import { clearLastNotificationResponse, useLastNotificationResponse } from 'expo-notifications';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Alert, AppState } from 'react-native';

import { addDemoDose, confirmSaved, snoozeSaved, undoSaved } from '@/data/care';
import { useSettings } from '@/data/settings-context';
import { useDatabase } from '@/data/StorageProvider';
import { undoEndsAt } from '@/engine/actions';
import { nextChangeAt } from '@/engine/status';
import { translate } from '@/i18n/translate';

import { askForNotifications, askForOnTimeAlarms } from './notification-access';
import { notificationActions } from './notifications';
import { refreshReminders, type Reminders } from './reminders';
import { useSwitchRole } from './useSwitchRole';

type RemindersValue = Reminders & {
  confirm: (doseId: string) => Promise<void>;
  undo: (doseId: string) => Promise<void>;
  snooze: (doseId: string) => Promise<void>;
  /** Makes a reminder appear now, for showing the app. */
  triggerDemo: () => Promise<void>;
  allowNotifications: () => Promise<void>;
  allowOnTimeAlarms: () => Promise<void>;
};

const RemindersContext = createContext<RemindersValue | null>(null);

const notLoaded: Reminders = { doses: [], medicines: [], patients: [], now: 0, access: null };

const MAX_WAIT_MS = 60 * 60 * 1000;

export function RemindersProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const { language, role } = useSettings().settings;
  const switchRole = useSwitchRole();
  const [current, setCurrent] = useState<Reminders>(notLoaded);
  const { doses, now } = current;

  const refresh = useCallback(
    () =>
      refreshReminders(database, language).then(setCurrent, (error: unknown) => {
        console.error('Could not refresh reminders', error);
        Alert.alert(translate(language, 'error.reminders'));
      }),
    [database, language],
  );

  /** Runs a change, then brings doses and notifications up to date. */
  const change = useCallback(
    (action: () => Promise<void>) =>
      action()
        .catch((error: unknown) => {
          console.error('Could not save the change', error);
          Alert.alert(translate(language, 'error.save'));
        })
        .then(refresh),
    [language, refresh],
  );

  useEffect(() => {
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  // This timer only refreshes the screen. Saved times decide each dose's status.
  useEffect(() => {
    const changes = doses.map((dose) => nextChangeAt(dose, now) ?? undoEndsAt(dose, now)).filter((at) => at !== null);
    const wait = Math.min(MAX_WAIT_MS, ...changes.map((at) => at - Date.now()));
    const timer = setTimeout(() => void refresh(), wait);
    return () => clearTimeout(timer);
  }, [doses, now, refresh]);

  // Covers a tap while the app is running and a tap that started the app.
  const response = useLastNotificationResponse();
  useEffect(() => {
    if (!response) return;
    clearLastNotificationResponse();
    const doseId = response.notification.request.content.data?.doseId;
    if (typeof doseId !== 'string') return;
    if (role !== 'patient') {
      Alert.alert(translate(language, 'role.patientOnly'), undefined, [
        { text: translate(language, 'common.notNow'), style: 'cancel' },
        { text: translate(language, 'role.switchToPatient'), onPress: () => switchRole('patient') },
      ]);
      return;
    }
    if (response.actionIdentifier === notificationActions.taken) {
      void change(() => confirmSaved(database, doseId, Date.now()));
    } else if (response.actionIdentifier === notificationActions.later) {
      void change(() => snoozeSaved(database, doseId, Date.now()));
    }
  }, [response, role, language, database, change, switchRole]);

  const value: RemindersValue = {
    ...current,
    confirm: (doseId) => change(() => confirmSaved(database, doseId, Date.now())),
    undo: (doseId) => change(() => undoSaved(database, doseId, Date.now())),
    snooze: (doseId) => change(() => snoozeSaved(database, doseId, Date.now())),
    triggerDemo: () =>
      change(async () => {
        const added = await addDemoDose(database, Date.now());
        if (!added) Alert.alert(translate(language, 'demo.noMedicine'));
      }),
    allowNotifications: () => change(askForNotifications),
    allowOnTimeAlarms: () => change(askForOnTimeAlarms),
  };
  return <RemindersContext value={value}>{children}</RemindersContext>;
}

export function useReminders() {
  const value = use(RemindersContext);
  if (!value) throw new Error('useReminders needs a RemindersProvider');
  return value;
}
