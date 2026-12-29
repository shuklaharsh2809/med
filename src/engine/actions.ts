import { getStatus } from './status';
import { tidyAmount } from './stock';
import type { Dose } from './types';

const EARLY_CONFIRM_MS = 30 * 60 * 1000;
const UNDO_MS = 10 * 1000;
const MAX_SNOOZES = 3;

type DoseAndStock = { dose: Dose; stock: number };

export function canConfirm(dose: Dose, now: number) {
  return dose.takenAt === null && now >= dose.scheduledAt - EARLY_CONFIRM_MS;
}

export function canSnooze(dose: Dose, now: number) {
  return dose.snoozeCount < MAX_SNOOZES && getStatus(dose, now) === 'due';
}

export function canUndo(dose: Dose, now: number) {
  return dose.takenAt !== null && now - dose.takenAt < UNDO_MS;
}

/** When the undo button must disappear, or null if it is not showing. */
export function undoEndsAt(dose: Dose, now: number) {
  return dose.takenAt !== null && canUndo(dose, now) ? dose.takenAt + UNDO_MS : null;
}

// An action that is not allowed changes nothing, so a double tap is harmless.

/** Having no stock never stops a confirmation. */
export function confirmDose(dose: Dose, stock: number, now: number): DoseAndStock {
  if (!canConfirm(dose, now)) return { dose, stock };
  const stockDeducted = Math.min(stock, dose.qtyPerDose);
  return { dose: { ...dose, takenAt: now, stockDeducted }, stock: tidyAmount(stock - stockDeducted) };
}

export function undoConfirm(dose: Dose, stock: number, now: number): DoseAndStock {
  if (!canUndo(dose, now)) return { dose, stock };
  return { dose: { ...dose, takenAt: null, stockDeducted: 0 }, stock: tidyAmount(stock + dose.stockDeducted) };
}

export function snoozeDose(dose: Dose, now: number): Dose {
  if (!canSnooze(dose, now)) return dose;
  return { ...dose, cycleStartAt: now + dose.waitMs, snoozeCount: dose.snoozeCount + 1 };
}
