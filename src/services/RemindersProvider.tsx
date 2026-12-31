import { clearLastNotificationResponse, useLastNotificationResponse } from 'expo-notifications';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Alert, AppState } from 'react-native';

import { addDemoDose, confirmSaved, shareSaved, snoozeSaved, undoSaved } from '@/data/care';
import { deleteSavedData } from '@/data/delete-data';
import { addSaved, editSaved, removeSaved } from '@/data/medicine-changes';
import { addEmptyPatient } from '@/data/patients';
import { receiveStock, requestRefill } from '@/data/refills';
import { addSampleData } from '@/data/sample-data';
import { useSettings } from '@/data/settings-context';
import { useDatabase } from '@/data/StorageProvider';
import { undoEndsAt } from '@/engine/actions';
import type { MedicineDraft } from '@/engine/medicine-draft';
import { nextChangeAt } from '@/engine/status';
import { translate } from '@/i18n/translate';

import { askForNotifications, askForOnTimeAlarms } from './notification-access';
import { notificationActions } from './notifications';
import { deleteAllPhotos } from './photos';
import { refreshReminders, type Reminders } from './reminders';
import { useSwitchRole } from './useSwitchRole';

/** False when the change could not be saved. The user has already been told. */
type Saved = Promise<boolean>;

type RemindersValue = Reminders & {
  confirm: (doseId: string) => Saved;
  undo: (doseId: string) => Saved;
  snooze: (doseId: string) => Saved;
  /** Makes a reminder appear now, for showing the app. */
  triggerDemo: () => Saved;
  allowNotifications: () => Saved;
  allowOnTimeAlarms: () => Saved;
  addMedicine: (draft: MedicineDraft) => Saved;
  /** `opened` is the form as it was first shown. */
  editMedicine: (id: string, opened: MedicineDraft, draft: MedicineDraft) => Saved;
  removeMedicine: (id: string) => Saved;
  requestRefill: (medicineId: string) => Saved;
  receiveStock: (medicineId: string, received: number) => Saved;
  /** Whether family may see medicines and alerts. */
  share: (allowed: boolean) => Saved;
  /** Removes everything and stops all reminders. The settings on screen are not reset here. */
  deleteData: () => Saved;
  /** For the first screen after everything was deleted. */
  startWith: (data: 'sample' | 'empty') => Saved;
};

const RemindersContext = createContext<RemindersValue | null>(null);

const notLoaded: Reminders = {
  doses: [],
  openAlerts: [],
  medicines: [],
  refillRequests: [],
  patients: [],
  now: 0,
  access: null,
};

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
    async (action: () => Promise<void>) => {
      let saved = true;
      try {
        await action();
      } catch (error) {
        saved = false;
        console.error('Could not save the change', error);
        Alert.alert(translate(language, 'error.save'));
      }
      await refresh();
      return saved;
    },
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
    addMedicine: (draft) => change(() => addSaved(database, draft, Date.now())),
    editMedicine: (id, opened, draft) => change(() => editSaved(database, id, opened, draft, Date.now())),
    removeMedicine: (id) => change(() => removeSaved(database, id, Date.now())),
    requestRefill: (medicineId) => change(() => requestRefill(database, medicineId, Date.now())),
    receiveStock: (medicineId, received) => change(() => receiveStock(database, medicineId, received)),
    share: (allowed) => change(() => shareSaved(database, allowed, Date.now())),
    deleteData: () =>
      change(async () => {
        await deleteSavedData(database);
        deleteAllPhotos();
      }),
    startWith: (data) =>
      change(() =>
        database.write((writer) => (data === 'sample' ? addSampleData(writer, Date.now()) : addEmptyPatient(writer))),
      ),
  };
  return <RemindersContext value={value}>{children}</RemindersContext>;
}

export function useReminders() {
  const value = use(RemindersContext);
  if (!value) throw new Error('useReminders needs a RemindersProvider');
  return value;
}
