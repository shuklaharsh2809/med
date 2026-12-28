import { daysLeft, expiryState, isLowStock } from './stock';
import { makeMedicine, today } from './testing/fixtures';

test('counts whole days of stock left', () => {
  expect(daysLeft(makeMedicine({ stock: 6, times: ['09:00', '21:00'] }))).toBe(3);
  expect(daysLeft(makeMedicine({ stock: 7, times: ['09:00', '21:00'] }))).toBe(3);
  expect(daysLeft(makeMedicine({ stock: 5, qtyPerDose: 0.5 }))).toBe(10);
  expect(daysLeft(makeMedicine({ stock: 0.3, qtyPerDose: 0.1 }))).toBe(3);
  expect(daysLeft(makeMedicine({ stock: 0 }))).toBe(0);
});

test('warns at 5 days or less', () => {
  expect(isLowStock(makeMedicine({ stock: 6 }))).toBe(false);
  expect(isLowStock(makeMedicine({ stock: 5 }))).toBe(true);
});

test.each([
  ['2027-01-28', 'ok', 31],
  ['2027-01-27', 'soon', 30],
  ['2026-12-28', 'soon', 0],
  ['2026-12-27', 'expired', -1],
])('expiry on %s is %s', (expiryDate, state, days) => {
  expect(expiryState(makeMedicine({ expiryDate }), today)).toEqual({ state, days });
});
