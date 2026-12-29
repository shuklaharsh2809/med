import { daysBetween } from './dates';
import type { Medicine } from './types';

const LOW_STOCK_DAYS = 5;
const EXPIRY_WARNING_DAYS = 30;

/** Removes tiny decimal errors, such as 0.3 - 0.1 becoming 0.19999999999999998. */
export const tidyAmount = (amount: number) => Math.round(amount * 1e6) / 1e6;

/** Null for anything that is not a plain number of 0 or more, such as "1,5" or "-1". */
export function parseAmount(text: string) {
  return /^(\d+\.?\d*|\.\d+)$/.test(text.trim()) ? Number(text) : null;
}

export function daysLeft({ stock, qtyPerDose, times }: Medicine) {
  return Math.floor(tidyAmount(stock / (qtyPerDose * times.length)));
}

export const isLowStock = (medicine: Medicine) => daysLeft(medicine) <= LOW_STOCK_DAYS;

export function expiryState({ expiryDate }: Medicine, today: string) {
  const days = daysBetween(today, expiryDate);
  if (days < 0) return { state: 'expired', days } as const;
  return { state: days <= EXPIRY_WARNING_DAYS ? 'soon' : 'ok', days } as const;
}
