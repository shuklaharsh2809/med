import { canSnooze } from './actions';
import { addDays, toDateKey } from './dates';
import { DAYS_AHEAD } from './reconcile';
import type { Dose } from './types';

/** iPhone keeps at most 64 waiting notifications: 30 doses x 2, plus one to ask for the app to be opened. */
const MAX_DOSES = 30;

export type PlannedNotification =
  | { id: string; kind: 'first' | 'repeat'; at: number; dose: Dose; canSnooze: boolean }
  | { id: string; kind: 'topUp'; at: number };

export function planNotifications(doses: Dose[], now: number): PlannedNotification[] {
  const repeatAt = (dose: Dose) => dose.cycleStartAt + dose.waitMs;
  const waiting = doses
    .filter((dose) => dose.takenAt === null && dose.notConfirmedAt === null && repeatAt(dose) > now)
    .sort((a, b) => a.cycleStartAt - b.cycleStartAt);
  const next = waiting.slice(0, MAX_DOSES);
  const planned: PlannedNotification[] = next.flatMap((dose) => {
    const snooze = canSnooze(dose, dose.cycleStartAt);
    return [
      { id: `${dose.id}_1`, kind: 'first' as const, at: dose.cycleStartAt, dose, canSnooze: snooze },
      { id: `${dose.id}_2`, kind: 'repeat' as const, at: repeatAt(dose), dose, canSnooze: snooze },
    ].filter(({ at }) => at > now);
  });

  const last = next.at(-1);
  const moreToCome = waiting.length > MAX_DOSES || last?.date === addDays(toDateKey(now), DAYS_AHEAD);
  if (last && moreToCome) planned.push({ id: 'top_up', kind: 'topUp', at: last.cycleStartAt + 2 * last.waitMs });
  return planned;
}
