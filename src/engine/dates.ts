// Dates are local calendar days (YYYY-MM-DD). Never use toISOString() for them: it converts to UTC.
const pad = (value: number) => String(value).padStart(2, '0');

export function toDateKey(at: number) {
  const date = new Date(at);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toTime(at: number) {
  const date = new Date(at);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toEpoch(dateKey: string, time: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes).getTime();
}

export function addDays(dateKey: string, days: number) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return toDateKey(new Date(year, month - 1, day + days).getTime());
}

export function daysBetween(fromDate: string, toDate: string) {
  return Math.round((toEpoch(toDate, '00:00') - toEpoch(fromDate, '00:00')) / 86_400_000);
}
