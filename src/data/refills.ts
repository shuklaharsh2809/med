import { tidyAmount } from '@/engine/stock';
import type { RefillRequest } from '@/engine/types';

import { insertRow, type Database, type Reader, type Writer } from './database';
import { getMedicine, setStock } from './medicines';

/** Made up for this demo. No pharmacy is ever contacted. */
const PHARMACY = 'Sample Partner Pharmacy, Lucknow';

export function listOpenRequests(reader: Reader) {
  return reader.all<RefillRequest>("SELECT * FROM refill_requests WHERE status = 'requested' ORDER BY requestedAt");
}

export function closeRequests(writer: Writer, medicineId: string) {
  return writer.run("UPDATE refill_requests SET status = 'closed' WHERE medicineId = ?", [medicineId]);
}

async function getActiveMedicine(reader: Reader, id: string) {
  const medicine = await getMedicine(reader, id);
  if (medicine.archivedAt !== null) throw new Error('This medicine has been removed');
  return medicine;
}

/** Only saves the request on this phone. A second tap changes nothing, and stock stays the same. */
export function requestRefill(database: Database, medicineId: string, now: number) {
  return database.write(async (writer) => {
    await getActiveMedicine(writer, medicineId);
    const open = await listOpenRequests(writer);
    if (open.some((request) => request.medicineId === medicineId)) return;
    const request: RefillRequest = {
      id: `refill_${medicineId}_${now}`,
      medicineId,
      pharmacyName: PHARMACY,
      requestedAt: now,
      status: 'requested',
    };
    await insertRow(writer, 'refill_requests', request);
  });
}

/** Adds what arrived to the stock and closes any open request. */
export function receiveStock(database: Database, medicineId: string, received: number) {
  return database.write(async (writer) => {
    if (!(received > 0)) throw new Error('The amount received must be more than 0');
    const { stock } = await getActiveMedicine(writer, medicineId);
    await setStock(writer, medicineId, tidyAmount(stock + received));
    await closeRequests(writer, medicineId);
  });
}
