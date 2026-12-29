import { canConfirm, canSnooze, canUndo, confirmDose, snoozeDose, undoConfirm, undoEndsAt } from './actions';
import { getStatus } from './status';
import { at, makeDose, MINUTE } from './testing/fixtures';

const start = at('08:00');
const dose = makeDose();

test.each([
  ['on time', start],
  ['during the repeat', start + 12 * MINUTE],
  ['after Not confirmed', start + 90 * MINUTE],
  ['30 minutes early', start - 30 * MINUTE],
])('confirming %s takes one dose from stock', (_, now) => {
  const result = confirmDose(dose, 30, now);
  expect(result.stock).toBe(29);
  expect(result.dose).toMatchObject({ takenAt: now, stockDeducted: 1 });
  expect(getStatus(result.dose, now)).toBe('taken');
});

test('confirming twice deducts once', () => {
  const first = confirmDose(dose, 30, start);
  expect(confirmDose(first.dose, first.stock, start + 1)).toEqual(first);
});

test('a dose cannot be confirmed more than 30 minutes early', () => {
  const tooEarly = start - 30 * MINUTE - 1;
  expect(canConfirm(dose, tooEarly)).toBe(false);
  expect(confirmDose(dose, 30, tooEarly)).toEqual({ dose, stock: 30 });
});

test('undo restores the exact stock, including when there was less than one dose left', () => {
  for (const [qtyPerDose, stock] of [[1, 30], [2, 1.5], [0.5, 0], [0.1, 0.3], [0.7, 2.1]]) {
    const confirmed = confirmDose({ ...dose, qtyPerDose }, stock, start);
    expect(confirmed.dose.takenAt).toBe(start);
    expect(confirmed.stock).toBeGreaterThanOrEqual(0);
    const undone = undoConfirm(confirmed.dose, confirmed.stock, start + 1000);
    expect(undone).toEqual({ dose: { ...dose, qtyPerDose }, stock });
  }
});

test('undo works for 10 seconds, and only on a confirmed dose', () => {
  const { dose: taken, stock } = confirmDose(dose, 30, start);
  expect(canUndo(taken, start + 9_999)).toBe(true);
  expect(canUndo(taken, start + 10_000)).toBe(false);
  expect(undoEndsAt(taken, start + 1)).toBe(start + 10_000);
  expect(undoEndsAt(taken, start + 10_000)).toBeNull();
  expect(undoConfirm(taken, stock, start + 10_000)).toEqual({ dose: taken, stock });
  expect(undoConfirm(dose, 30, start)).toEqual({ dose, stock: 30 });
});

test('snooze starts a new cycle and works 3 times', () => {
  let current = dose;
  let now = start;
  for (let count = 1; count <= 3; count += 1) {
    expect(canSnooze(current, now)).toBe(true);
    current = snoozeDose(current, now);
    expect(current).toMatchObject({ snoozeCount: count, cycleStartAt: now + 10 * MINUTE });
    expect(getStatus(current, now)).toBe('upcoming');
    now = current.cycleStartAt;
    expect(getStatus(current, now)).toBe('due');
  }
  expect(canSnooze(current, now)).toBe(false);
  expect(snoozeDose(current, now)).toEqual(current);
  expect(getStatus(current, now + 20 * MINUTE)).toBe('notConfirmed');
});

test('snooze is only for a dose that is due now', () => {
  expect(canSnooze(dose, start - 1)).toBe(false);
  expect(canSnooze(dose, start + 20 * MINUTE)).toBe(false);
  expect(canSnooze({ ...dose, takenAt: start }, start)).toBe(false);
});

test('a snoozed dose can be confirmed before its next reminder', () => {
  expect(canConfirm(snoozeDose(dose, start), start + MINUTE)).toBe(true);
});
