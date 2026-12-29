import { toDateKey } from './dates';
import { getStatus } from './status';
import type { Dose } from './types';

/** Today's doses in time order, with any that are due now first. Includes a late one from last night. */
export function dosesForToday(doses: Dose[], now: number): Dose[] {
  const today = toDateKey(now);
  const isDue = (dose: Dose) => getStatus(dose, now) === 'due';
  return doses
    .filter((dose) => dose.date === today || (dose.date < today && (isDue(dose) || getStatus(dose, now) === 'upcoming')))
    .sort((a, b) => Number(isDue(b)) - Number(isDue(a)) || a.scheduledAt - b.scheduledAt);
}
