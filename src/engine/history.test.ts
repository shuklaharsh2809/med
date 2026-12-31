import { addDays } from './dates';
import { countWeek, groupByDay } from './history';
import { at, makeDose, makeMedicine, today } from './testing/fixtures';
import { createScheduledDose } from './doses';

const yesterday = addDays(today, -1);
const taken = (date: string, time: string) => ({
  ...createScheduledDose(makeMedicine(), date, time),
  takenAt: at(time, date),
});

test('history shows the newest day first, in time order, without upcoming doses', () => {
  const doses = [makeDose({}, '20:00'), makeDose({}, '08:00'), taken(yesterday, '20:00'), taken(yesterday, '08:00')];
  const days = groupByDay(doses, at('09:00'));
  expect(days.map(({ date, doses: items }) => [date, items.map((dose) => dose.time)])).toEqual([
    [today, ['08:00']],
    [yesterday, ['08:00', '20:00']],
  ]);
});

test('the week counts answered and unconfirmed doses only, and no demo doses', () => {
  const doses = [
    taken(yesterday, '08:00'),
    createScheduledDose(makeMedicine(), yesterday, '20:00'),
    { ...taken(today, '08:00'), source: 'demo' as const },
    makeDose({}, '08:55'),
    makeDose({}, '20:00'),
    taken(addDays(today, -7), '08:00'),
  ];
  const week = countWeek(doses, at('09:00'));
  expect(week).toHaveLength(7);
  expect(week[0].date).toBe(addDays(today, -6));
  expect(week[5]).toEqual({ date: yesterday, confirmed: 1, total: 2 });
  expect(week[6]).toEqual({ date: today, confirmed: 0, total: 0 });
  expect(week.reduce((sum, day) => sum + day.total, 0)).toBe(2);
});
