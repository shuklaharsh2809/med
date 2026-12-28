import { getStatus, nextChangeAt } from './status';
import { at, makeDose, MINUTE } from './testing/fixtures';

const start = at('08:00');
const dose = makeDose();

test.each([
  ['1 ms before the dose time', start - 1, 'upcoming'],
  ['at the dose time', start, 'due'],
  ['1 ms after the dose time', start + 1, 'due'],
  ['at the repeat', start + 10 * MINUTE, 'due'],
  ['1 ms before 20 minutes', start + 20 * MINUTE - 1, 'due'],
  ['at 20 minutes', start + 20 * MINUTE, 'notConfirmed'],
  ['1 ms after 20 minutes', start + 20 * MINUTE + 1, 'notConfirmed'],
])('%s', (_, now, status) => {
  expect(getStatus(dose, now)).toBe(status);
});

test('a taken dose stays taken, and a recorded unconfirmed dose stays that way if the clock moves back', () => {
  expect(getStatus({ ...dose, takenAt: start }, start + 60 * MINUTE)).toBe('taken');
  expect(getStatus({ ...dose, notConfirmedAt: start + 20 * MINUTE }, start)).toBe('notConfirmed');
});

test('says when the status or reminder changes next', () => {
  expect(nextChangeAt(dose, start - 1)).toBe(start);
  expect(nextChangeAt(dose, start)).toBe(start + 10 * MINUTE);
  expect(nextChangeAt(dose, start + 10 * MINUTE)).toBe(start + 20 * MINUTE);
  expect(nextChangeAt(dose, start + 20 * MINUTE)).toBeNull();
  expect(nextChangeAt({ ...dose, takenAt: start }, start)).toBeNull();
});
