import { reconcileSaved } from '@/data/care';
import { createWriteQueue, type Database } from '@/data/database';
import { listDosesToReconcile } from '@/data/doses';
import { toDateKey } from '@/engine/dates';
import { planNotifications } from '@/engine/notifications';
import { getStatus } from '@/engine/status';
import type { Dose } from '@/engine/types';
import type { Language } from '@/i18n/translate';

import { getReminderAccess, type ReminderAccess } from './notification-access';
import { dismissAnswered, prepareNotifications, syncNotifications } from './notifications';

const oneAtATime = createWriteQueue();

export type Reminders = {
  /** Today's and coming doses, plus older ones still waiting for an answer. */
  doses: Dose[];
  /** When `doses` was read. Use it to work out each status. */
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

    await prepareNotifications(language);
    const access = await getReminderAccess();
    if (access.notifications) await syncNotifications(planNotifications(doses, now), language, access.onTime);
    const waiting = doses.filter((dose) => ['due', 'notConfirmed'].includes(getStatus(dose, now)));
    await dismissAnswered(new Set(waiting.map((dose) => dose.id)));
    return { doses, now, access };
  });
}
