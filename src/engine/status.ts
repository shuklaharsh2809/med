import type { Dose, DoseStatus } from './types';

/** First reminder at the start, repeat after one wait, unconfirmed after two. */
export const unconfirmedAt = (dose: Dose) => dose.cycleStartAt + 2 * dose.waitMs;

export function getStatus(dose: Dose, now: number): DoseStatus {
  if (dose.takenAt !== null) return 'taken';
  if (dose.notConfirmedAt !== null || now >= unconfirmedAt(dose)) return 'notConfirmed';
  return now < dose.cycleStartAt ? 'upcoming' : 'due';
}

/** When this dose next needs attention: first reminder, repeat, or unconfirmed. */
export function nextChangeAt(dose: Dose, now: number): number | null {
  if (dose.takenAt !== null || dose.notConfirmedAt !== null) return null;
  const moments = [dose.cycleStartAt, dose.cycleStartAt + dose.waitMs, unconfirmedAt(dose)];
  return moments.find((moment) => moment > now) ?? null;
}
