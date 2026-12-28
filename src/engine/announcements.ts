import { getStatus } from './status';
import type { Dose } from './types';

export type DueReminder = {
  /** The same for as long as this one reminder lasts, so it is announced once. */
  key: string;
  kind: 'first' | 'repeat';
  dose: Dose;
};

/** Reminders due now, the longest waiting first, so the one on screen does not change under a finger. */
export function dueReminders(doses: Dose[], now: number): DueReminder[] {
  return doses
    .filter((dose) => getStatus(dose, now) === 'due')
    .sort((a, b) => a.cycleStartAt - b.cycleStartAt || a.id.localeCompare(b.id))
    .map((dose) => {
      const kind = now < dose.cycleStartAt + dose.waitMs ? 'first' : 'repeat';
      return { key: `${dose.id}_${dose.cycleStartAt}_${kind}`, kind, dose };
    });
}
