import { confirmDose, snoozeDose } from './actions';
import { addDays } from './dates';
import { planNotifications } from './notifications';
import { reconcile } from './reconcile';
import { at, makeDose, makeMedicine, MINUTE, patient, today } from './testing/fixtures';

const start = at('08:00');
const dose = makeDose();
const ids = (...args: Parameters<typeof planNotifications>) => planNotifications(...args).map(({ id }) => id);

test('plans a reminder and a repeat 10 minutes later', () => {
  expect(planNotifications([dose], start - 1)).toMatchObject([
    { id: `${dose.id}_1`, kind: 'first', at: start },
    { id: `${dose.id}_2`, kind: 'repeat', at: start + 10 * MINUTE },
  ]);
  expect(ids([dose], start)).toEqual([`${dose.id}_2`]);
  expect(ids([dose], start + 10 * MINUTE)).toEqual([]);
});

test('an answered dose has none, and a snoozed one moves', () => {
  expect(ids([confirmDose(dose, 30, start).dose], start)).toEqual([]);
  expect(ids([{ ...dose, notConfirmedAt: start }], start - 1)).toEqual([]);
  const later = start + 5 * MINUTE;
  expect(planNotifications([snoozeDose(dose, later)], later)).toMatchObject([
    { at: later + 10 * MINUTE },
    { at: later + 20 * MINUTE },
  ]);
});

test('offers "later" only while snoozes remain', () => {
  expect(planNotifications([{ ...dose, snoozeCount: 2 }], 0)).toMatchObject([{ canSnooze: true }, { canSnooze: true }]);
  expect(planNotifications([{ ...dose, snoozeCount: 3 }], 0)).toMatchObject([{ canSnooze: false }, { canSnooze: false }]);
});

test('never plans more than 61, and ends by asking for the app to be opened', () => {
  const times = Array.from({ length: 12 }, (_, hour) => `${String(hour + 8).padStart(2, '0')}:00`);
  const medicines = [makeMedicine({ times })];
  const now = at('07:00');
  const doses = reconcile({ medicines, doses: [], patients: [patient], fromDate: today, now }).dosesToAdd;
  expect(doses).toHaveLength(96);
  const planned = planNotifications(doses.toReversed(), now);
  expect(planned).toHaveLength(61);
  expect(planned[0].at).toBe(start);
  expect(planned.at(-1)).toMatchObject({ kind: 'topUp', at: at('13:20', addDays(today, 2)) });
});

test('asks for the app to be opened after 7 days, but not once the medicine has ended', () => {
  const plan = (endDate: string | null) => {
    const medicines = [makeMedicine({ endDate })];
    const doses = reconcile({ medicines, doses: [], patients: [patient], fromDate: today, now: at('07:00') });
    return ids(doses.dosesToAdd, at('07:00'));
  };
  expect(plan(null)).toContain('top_up');
  expect(plan(addDays(today, 2))).not.toContain('top_up');
});
