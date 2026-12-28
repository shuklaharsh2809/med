import { alertAfterChange } from './alerts';
import { confirmDose, snoozeDose, undoConfirm } from './actions';
import { addDays } from './dates';
import { createDemoDose, dosesToReplan, pickDemoMedicine } from './doses';
import { reconcile, type ReconcileInput } from './reconcile';
import { getStatus } from './status';
import { at, makeDose, makeMedicine, MINUTE, patient, today } from './testing/fixtures';
import type { Dose, FamilyAlert } from './types';

const start = at('08:00');

function run(changes: Partial<ReconcileInput>) {
  return reconcile({ medicines: [], doses: [], patients: [patient], fromDate: today, now: start, ...changes });
}

/** Applies a result the way storage will, so runs can be chained. */
function apply(doses: Dose[], result: ReturnType<typeof reconcile>) {
  const updated = new Map(result.dosesToUpdate.map((dose) => [dose.id, dose]));
  return [...doses.map((dose) => updated.get(dose.id) ?? dose), ...result.dosesToAdd];
}

const nothing = { dosesToAdd: [], dosesToUpdate: [], alertsToAdd: [] };

test('creates today and the next 7 days, and nothing on a second run', () => {
  const medicines = [makeMedicine({ times: ['08:00', '20:00'] })];
  const first = run({ medicines, now: at('07:00') });
  expect(first.dosesToAdd).toHaveLength(16);
  expect(first.dosesToAdd.at(-1)).toMatchObject({ date: addDays(today, 7), time: '20:00' });
  expect(run({ medicines, doses: first.dosesToAdd, now: at('07:00') })).toEqual(nothing);
});

test('includes the start and end dates and nothing outside them', () => {
  const medicines = [makeMedicine({ startDate: addDays(today, 1), endDate: addDays(today, 3) })];
  const dates = run({ medicines }).dosesToAdd.map((dose) => dose.date);
  expect(dates).toEqual([addDays(today, 1), addDays(today, 2), addDays(today, 3)]);
});

test('a removed medicine gets no new doses', () => {
  expect(run({ medicines: [makeMedicine({ archivedAt: start })] })).toEqual(nothing);
});

test('a medicine added at 15:00 gets no dose for this morning', () => {
  const medicines = [makeMedicine({ times: ['08:00', '20:00'], scheduleFrom: at('15:00') })];
  const added = run({ medicines, now: at('15:00') }).dosesToAdd;
  expect(added[0]).toMatchObject({ date: today, time: '20:00' });
});

test('no response leads to one family alert, timed at 20 minutes even if noticed later', () => {
  const doses = [makeDose()];
  expect(run({ doses, now: start + 20 * MINUTE - 1 })).toEqual(nothing);

  const result = run({ doses, now: start + 300 * MINUTE });
  const time = start + 20 * MINUTE;
  expect(result.dosesToUpdate).toEqual([{ ...doses[0], notConfirmedAt: time }]);
  expect(result.alertsToAdd).toMatchObject([{ doseId: doses[0].id, patientId: 'p', createdAt: time, resolvedAt: null }]);
  expect(run({ doses: apply(doses, result), now: start + 301 * MINUTE })).toEqual(nothing);
});

test('using every snooze and then not responding still alerts family', () => {
  let dose = makeDose();
  for (let count = 0; count < 3; count += 1) dose = snoozeDose(dose, dose.cycleStartAt);
  const end = dose.cycleStartAt + 20 * MINUTE;
  expect(end).toBe(start + 50 * MINUTE);
  expect(run({ doses: [dose], now: end - 1 }).alertsToAdd).toHaveLength(0);
  expect(run({ doses: [dose], now: end }).alertsToAdd).toHaveLength(1);
});

test('no alert without permission, including after permission is turned back on', () => {
  const doses = [makeDose()];
  const patients = [{ ...patient, familyPermission: false }];
  const off = run({ doses, patients, now: start + 20 * MINUTE });
  expect(off.dosesToUpdate).toHaveLength(1);
  expect(off.alertsToAdd).toHaveLength(0);
  expect(run({ doses: apply(doses, off), now: start + 30 * MINUTE }).alertsToAdd).toHaveLength(0);
});

test('app closed for 3 days, and for longer than the days already planned', () => {
  const medicines = [makeMedicine()];
  const planned = run({ medicines, now: at('07:00') }).dosesToAdd;
  for (const [daysClosed, unanswered] of [[3, 4], [10, 11]]) {
    const later = addDays(today, daysClosed);
    const now = at('12:00', later);
    const result = run({ medicines, doses: planned, now });
    const all = apply(planned, result);
    expect(new Set(all.map((dose) => dose.id)).size).toBe(daysClosed + 8);
    expect(result.alertsToAdd).toHaveLength(unanswered);
    const last = all.find((dose) => dose.date === later);
    expect(last?.notConfirmedAt).toBe(at('08:20', later));
    expect(run({ medicines, doses: all, now })).toEqual(nothing);
  }
});

test('a dose at 23:55 becomes unconfirmed after midnight but keeps its own date', () => {
  const doses = [makeDose({}, '23:55')];
  const tomorrow = addDays(today, 1);
  expect(run({ doses, now: at('00:14', tomorrow) }).dosesToUpdate).toHaveLength(0);
  const [dose] = run({ doses, now: at('00:15', tomorrow) }).dosesToUpdate;
  expect(dose).toMatchObject({ date: today, notConfirmedAt: at('00:15', tomorrow) });
});

test('editing timings keeps past, due and taken doses, and adds nothing earlier today', () => {
  const old = makeMedicine({ times: ['08:00', '15:00', '15:20', '20:00'] });
  const now = at('15:05');
  const planned = run({ medicines: [old], now: at('07:00') }).dosesToAdd;
  const doses = planned.map((dose) =>
    dose.date === today && ['08:00', '15:20'].includes(dose.time) ? confirmDose(dose, 30, at('15:00')).dose : dose,
  );
  const edited = { ...old, name: 'New name', times: ['09:00', '21:00'], scheduleFrom: now };
  const replanned = dosesToReplan(edited.id, doses, now);
  const kept = doses.filter((dose) => !replanned.includes(dose));
  expect(kept.map((dose) => [dose.date, dose.time])).toEqual([[today, '08:00'], [today, '15:00'], [today, '15:20']]);

  const added = run({ medicines: [edited], doses: kept, now }).dosesToAdd;
  expect(added[0]).toMatchObject({ date: today, time: '21:00', medicineName: 'New name' });
  expect(added).toHaveLength(15);
});

test('confirming late closes the alert, and undo opens it again', () => {
  const [dose] = run({ doses: [makeDose()], now: start + 20 * MINUTE }).dosesToUpdate;
  const alert: FamilyAlert = { id: 'a', doseId: dose.id, patientId: 'p', createdAt: start, resolvedAt: null };
  const now = start + 100 * MINUTE;

  const confirmed = confirmDose(dose, 30, now);
  const closed = alertAfterChange(alert, confirmed.dose);
  expect(closed.resolvedAt).toBe(now);

  const undone = undoConfirm(confirmed.dose, confirmed.stock, now + 1000);
  expect(getStatus(undone.dose, now + 1000)).toBe('notConfirmed');
  expect(alertAfterChange(closed, undone.dose).resolvedAt).toBeNull();
  expect(run({ doses: [undone.dose], now: now + 1000 })).toEqual(nothing);
});

test('a demo dose follows the same rules in seconds', () => {
  const dose = createDemoDose(makeMedicine(), 'x', start);
  expect(dose).toMatchObject({ id: 'demo_x', source: 'demo', date: today, time: '08:00', waitMs: 10_000 });
  expect(getStatus(dose, start)).toBe('due');
  expect(run({ doses: [dose], now: start + 19_999 }).alertsToAdd).toHaveLength(0);
  expect(run({ doses: [dose], now: start + 20_000 }).alertsToAdd).toHaveLength(1);
  expect(confirmDose(dose, 6, start + 25_000).stock).toBe(5);
});

test('demo mode prefers a medicine that is low in stock and in use', () => {
  const plenty = makeMedicine({ id: 'plenty' });
  const low = makeMedicine({ id: 'low', stock: 2 });
  const finished = makeMedicine({ id: 'finished', stock: 1, endDate: addDays(today, -1) });
  const removed = makeMedicine({ id: 'removed', stock: 1, archivedAt: start });
  expect(pickDemoMedicine([finished, removed, plenty, low], today)?.id).toBe('low');
  expect(pickDemoMedicine([finished, removed, plenty], today)?.id).toBe('plenty');
  expect(pickDemoMedicine([finished, removed], today)).toBeNull();
});
