import { toEpoch } from './dates';
import {
  addTime,
  draftOf,
  editMedicine,
  emptyDraft,
  findProblems,
  newMedicine,
  stepAmount,
  type MedicineDraft,
} from './medicine-draft';

const today = '2026-12-28';
const now = toEpoch(today, '15:00');

const complete: MedicineDraft = {
  ...emptyDraft(today),
  name: ' Medicine D ',
  doseText: 'half tablet',
  food: 'before',
  times: ['09:00', '21:00'],
  qtyPerDose: '0.5',
  stock: '10',
  expiryDate: '2027-06-01',
};
const saved = newMedicine(complete, { id: 'd', patientId: 'p' }, now);

test('an empty form asks for everything only the user can know', () => {
  expect(findProblems(emptyDraft(today))).toEqual(['name', 'doseText', 'food', 'noTimes', 'stock', 'expiryDate']);
  expect(findProblems(complete)).toEqual([]);
});

test.each([
  ['name', { name: '   ' }],
  ['doseText', { doseText: ' ' }],
  ['noTimes', { times: [] }],
  ['sameTime', { times: ['09:00', '09:00'] }],
  ['endDate', { endDate: '2026-12-27' }],
  ['qtyPerDose', { qtyPerDose: '0' }],
  ['qtyPerDose', { qtyPerDose: '-1' }],
  ['qtyPerDose', { qtyPerDose: '1,5' }],
  ['stock', { stock: '-1' }],
  ['stock', { stock: '1e3' }],
  ['stock', { stock: '' }],
])('reports %s for %j', (problem, change) => {
  expect(findProblems({ ...complete, ...change })).toEqual([problem]);
});

test.each([{ stock: '0' }, { stock: '2.5' }, { qtyPerDose: '.5' }, { endDate: today }])('accepts %j', (change) => {
  expect(findProblems({ ...complete, ...change })).toEqual([]);
});

test('a new medicine keeps the dose as written and starts reminders from now', () => {
  expect(saved).toMatchObject({
    name: 'Medicine D',
    doseText: 'half tablet',
    qtyPerDose: 0.5,
    stock: 10,
    scheduleFrom: now,
    archivedAt: null,
  });
});

test('opening and saving without a change alters nothing but scheduleFrom', () => {
  const draft = draftOf(saved);
  expect(editMedicine(saved, draft, draft, now + 5)).toEqual({ ...saved, scheduleFrom: now + 5 });
});

test('a dose confirmed while the form was open still counts', () => {
  const opened = draftOf(saved);
  const current = { ...saved, stock: 9.5 };
  expect(editMedicine(current, opened, { ...opened, name: 'Medicine E' }, now).stock).toBe(9.5);
  expect(editMedicine(current, opened, { ...opened, stock: '40' }, now).stock).toBe(40);
});

test('times stay in order, and the plus and minus buttons never go below their step', () => {
  expect(addTime(['09:00', '21:00'], '13:00')).toEqual(['09:00', '13:00', '21:00']);
  expect(stepAmount('1', 0.5)).toBe('1.5');
  expect(stepAmount('0.5', -0.5)).toBe('0.5');
  expect(stepAmount('0.1', 0.5)).toBe('0.6');
  expect(stepAmount('abc', 0.5)).toBe('0.5');
});
