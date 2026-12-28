import { confirmDose, snoozeDose } from './actions';
import { dueReminders } from './announcements';
import { at, makeDose, MINUTE } from './testing/fixtures';

const start = at('08:00');
const dose = makeDose();
const keys = (...args: Parameters<typeof dueReminders>) => dueReminders(...args).map(({ key }) => key);

test('one reminder at the start and a different one at the repeat', () => {
  expect(keys([dose], start - 1)).toEqual([]);
  const [first] = keys([dose], start);
  expect(keys([dose], start + 9 * MINUTE)).toEqual([first]);
  const [repeat] = keys([dose], start + 10 * MINUTE);
  expect(repeat).not.toBe(first);
  expect(keys([dose], start + 20 * MINUTE)).toEqual([]);
});

test('none once answered, and a new one after a snooze', () => {
  expect(keys([confirmDose(dose, 30, start).dose], start)).toEqual([]);
  const snoozed = snoozeDose(dose, start);
  expect(keys([snoozed], start)).toEqual([]);
  expect(keys([snoozed], start + 10 * MINUTE)).not.toEqual(keys([dose], start));
});

test('a dose that becomes due later does not replace the one on screen', () => {
  const newer = makeDose({ id: 'a_newer', cycleStartAt: start + MINUTE });
  expect(dueReminders([newer, dose], start + MINUTE).map((item) => item.dose.id)).toEqual([dose.id, 'a_newer']);
});
