import { listOpenAlerts } from '@/data/alerts';
import { reconcileSaved } from '@/data/care';
import { createWriteQueue, type Database } from '@/data/database';
import { listDosesToReconcile } from '@/data/doses';
import { listMedicines } from '@/data/medicines';
import { listPatients } from '@/data/patients';
import { listOpenRequests } from '@/data/refills';
import { addDays, toDateKey } from '@/engine/dates';
import { planNotifications } from '@/engine/notifications';
import { getStatus } from '@/engine/status';
import type { Dose, Medicine, Patient, RefillRequest } from '@/engine/types';
import type { Language } from '@/i18n/translate';

import { getReminderAccess, type ReminderAccess } from './notification-access';
import { dismissAnswered, prepareNotifications, syncNotifications } from './notifications';

const oneAtATime = createWriteQueue();

export type Reminders = {
  /** Today's and coming doses, plus older ones still waiting for an answer. */
  doses: Dose[];
  /** Doses with an open family alert from today and yesterday. Older ones are in History. */
  openAlerts: Dose[];
  medicines: Medicine[];
  /** Open requests only, at most one for each medicine. */
  refillRequests: RefillRequest[];
  patients: Patient[];
  /** When all this was read. Use it to work out each status. */
  now: number;
  /** Null until the first refresh. */
  access: ReminderAccess | null;
};

/** The only place that changes notifications. */
export function refreshReminders(database: Database, language: Language): Promise<Reminders> {
  return oneAtATime(async () => {
    const now = Date.now();
    await reconcileSaved(database, now);
    const doses = await listDosesToReconcile(database, toDateKey(now));
    const openAlerts = await listOpenAlerts(database, addDays(toDateKey(now), -1));
    const medicines = await listMedicines(database);
    const refillRequests = await listOpenRequests(database);
    const patients = await listPatients(database);

    await prepareNotifications(language);
    const access = await getReminderAccess();
    // Without permission nothing is planned, which also clears any reminder left from before.
    const planned = access.notifications ? planNotifications(doses, now) : [];
    await syncNotifications(planned, language, access.onTime);
    const waiting = doses.filter((dose) => ['due', 'notConfirmed'].includes(getStatus(dose, now)));
    await dismissAnswered(new Set(waiting.map((dose) => dose.id)));
    return { doses, openAlerts, medicines, refillRequests, patients, now, access };
  });
}
