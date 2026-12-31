import { toDateKey } from './dates';
import { getStatus } from './status';
import type { Dose, DoseStatus } from './types';

/** Doses that still need an answer go first, so they are not hidden below finished ones. */
const order: Record<DoseStatus, number> = { due: 0, notConfirmed: 1, taken: 2, upcoming: 2 };

/** Today's doses: due now, then unconfirmed, then the rest, each in time order. Includes a late one from last night. */
export function dosesForToday(doses: Dose[], now: number): Dose[] {
  const today = toDateKey(now);
  const status = (dose: Dose) => getStatus(dose, now);
  const isOpen = (dose: Dose) => status(dose) === 'due' || status(dose) === 'upcoming';
  return doses
    .filter((dose) => dose.date === today || (dose.date < today && isOpen(dose)))
    .sort((a, b) => order[status(a)] - order[status(b)] || a.scheduledAt - b.scheduledAt);
}
