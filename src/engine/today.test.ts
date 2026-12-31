import { snoozeDose } from './actions';
import { addDays } from './dates';
import { dosesForToday } from './today';
import { at, makeDose, today } from './testing/fixtures';

const times = (doses: ReturnType<typeof dosesForToday>) => doses.map((dose) => dose.time);

test('due doses come first, then time order', () => {
  const doses = ['20:00', '08:00', '13:00'].map((time) => makeDose({}, time));
  expect(times(dosesForToday(doses, at('07:00')))).toEqual(['08:00', '13:00', '20:00']);
  expect(times(dosesForToday(doses, at('13:05')))).toEqual(['13:00', '08:00', '20:00']);
});

test('unconfirmed doses come after due ones and before the rest', () => {
  const taken = makeDose({ takenAt: at('07:00') }, '07:00');
  const doses = [taken, ...['08:00', '13:00', '20:00'].map((time) => makeDose({}, time))];
  expect(times(dosesForToday(doses, at('13:05')))).toEqual(['13:00', '08:00', '07:00', '20:00']);
  expect(times(dosesForToday(doses, at('13:30')))).toEqual(['08:00', '13:00', '07:00', '20:00']);
});

test('after midnight, last night shows only what still needs an answer', () => {
  const tomorrow = addDays(today, 1);
  const late = makeDose({}, '23:55');
  expect(times(dosesForToday([makeDose({ takenAt: 1 }), late], at('00:05', tomorrow)))).toEqual(['23:55']);
  expect(dosesForToday([snoozeDose(late, at('23:56'))], at('00:01', tomorrow))).toHaveLength(1);
  expect(dosesForToday([late], at('00:15', tomorrow))).toHaveLength(0);
});
