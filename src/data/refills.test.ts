import { toEpoch } from '@/engine/dates';

import { removeSaved } from './medicine-changes';
import { getStock } from './medicines';
import { migrate } from './migrations';
import { listOpenRequests, receiveStock, requestRefill } from './refills';
import { prepareFirstLaunch } from './sample-data';
import { openTestDatabase } from './testing/memory-database';

const now = toEpoch('2026-12-28', '14:00');

async function openWithSampleData() {
  const database = openTestDatabase();
  await migrate(database);
  await prepareFirstLaunch(database, now);
  return database;
}

test('a double tap makes one request, and stock does not change', async () => {
  const database = await openWithSampleData();
  await Promise.all([requestRefill(database, 'sample_c', now), requestRefill(database, 'sample_c', now + 5)]);
  await requestRefill(database, 'sample_a', now);
  expect((await listOpenRequests(database)).map(({ medicineId }) => medicineId).sort()).toEqual(['sample_a', 'sample_c']);
  expect(await getStock(database, 'sample_c')).toBe(6);
});

test('stock that arrives is added, and closes only that request', async () => {
  const database = await openWithSampleData();
  await requestRefill(database, 'sample_a', now);
  await requestRefill(database, 'sample_c', now);
  await receiveStock(database, 'sample_c', 10.5);
  expect(await getStock(database, 'sample_c')).toBe(16.5);
  expect(await listOpenRequests(database)).toMatchObject([{ medicineId: 'sample_a' }]);
  // A new request is possible again.
  await requestRefill(database, 'sample_c', now + 1000);
  expect(await listOpenRequests(database)).toHaveLength(2);
});

test('stock can be updated without a request, but never by nothing', async () => {
  const database = await openWithSampleData();
  await receiveStock(database, 'sample_c', 4);
  await expect(receiveStock(database, 'sample_c', 0)).rejects.toThrow('more than 0');
  await expect(receiveStock(database, 'sample_c', NaN)).rejects.toThrow('more than 0');
  expect(await getStock(database, 'sample_c')).toBe(10);
});

test('removing a medicine closes its request', async () => {
  const database = await openWithSampleData();
  await requestRefill(database, 'sample_c', now);
  await removeSaved(database, 'sample_c', now);
  expect(await listOpenRequests(database)).toEqual([]);
  await expect(requestRefill(database, 'sample_c', now)).rejects.toThrow('removed');
});
