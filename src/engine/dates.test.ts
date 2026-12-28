import { addDays, toDateKey, toEpoch } from './dates';

test('keeps the local day just after midnight and just before it', () => {
  expect(toDateKey(toEpoch('2026-12-28', '00:01'))).toBe('2026-12-28');
  expect(toDateKey(toEpoch('2026-12-28', '23:59'))).toBe('2026-12-28');
});

test('adds days across months, years and leap days', () => {
  expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  expect(addDays('2027-01-04', -7)).toBe('2026-12-28');
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
});
