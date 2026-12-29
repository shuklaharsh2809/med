/** '20:05' becomes '8:05 PM'. */
export function formatTime(time: string) {
  const [hours, minutes] = time.split(':');
  const hour = Number(hours);
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? 'AM' : 'PM'}`;
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-12-28' becomes '28 Dec 2026'. */
export function formatDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

/** At most 2 decimals, and none when they are not needed. */
export const formatAmount = (amount: number) => String(Math.round(amount * 100) / 100);
