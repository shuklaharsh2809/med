import { addDays, toDateKey } from './dates';
import { getStatus } from './status';
import type { Dose } from './types';

export const HISTORY_DAYS = 30;
const WEEK_DAYS = 7;

export type HistoryDay = { date: string; doses: Dose[] };

/** Days with doses that have come due or been answered, newest day first, each in time order. */
export function groupByDay(doses: Dose[], now: number): HistoryDay[] {
  const days = new Map<string, Dose[]>();
  for (const dose of [...doses].sort((a, b) => a.scheduledAt - b.scheduledAt)) {
    if (getStatus(dose, now) === 'upcoming') continue;
    days.set(dose.date, [...(days.get(dose.date) ?? []), dose]);
  }
  return [...days].map(([date, items]) => ({ date, doses: items })).sort((a, b) => b.date.localeCompare(a.date));
}

export type DayCount = { date: string; confirmed: number; total: number };

/** The last 7 days, oldest first. Demo doses and doses still waiting for an answer are left out. */
export function countWeek(doses: Dose[], now: number): DayCount[] {
  const today = toDateKey(now);
  return Array.from({ length: WEEK_DAYS }, (_, index) => {
    const date = addDays(today, index - WEEK_DAYS + 1);
    const statuses = doses
      .filter((dose) => dose.date === date && dose.source !== 'demo')
      .map((dose) => getStatus(dose, now));
    const confirmed = statuses.filter((status) => status === 'taken').length;
    const notConfirmed = statuses.filter((status) => status === 'notConfirmed').length;
    return { date, confirmed, total: confirmed + notConfirmed };
  });
}
