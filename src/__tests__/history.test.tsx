import { fireEvent, render, screen } from '@testing-library/react-native';

import { History } from '@/components/History';
import { defaultSettings } from '@/data/settings';
import { SettingsProvider } from '@/data/settings-context';
import { addDays } from '@/engine/dates';
import { at, makeDose, today } from '@/engine/testing/fixtures';
import type { Dose } from '@/engine/types';

const mockNow = at('10:00');
let mockHistory: Dose[] = [];
jest.mock('@/services/RemindersProvider', () => ({ useReminders: () => ({ now: mockNow }) }));
jest.mock('@/services/useHistory', () => ({ useHistory: () => mockHistory }));

const open = (doses: Dose[]) => {
  mockHistory = doses;
  return render(
    <SettingsProvider initial={defaultSettings} save={async () => {}}>
      <History />
    </SettingsProvider>,
  );
};

test('shows counts in words, late confirmations, and no blame', async () => {
  await open([
    makeDose({ id: 'a', takenAt: at('08:05') }),
    makeDose({ id: 'b', takenAt: at('09:40'), notConfirmedAt: at('08:50') }, '08:30'),
    makeDose({ id: 'c', notConfirmedAt: at('09:20') }, '09:00'),
  ]);
  expect(screen.getByText('2 of 3')).toBeOnTheScreen();
  expect(screen.getAllByText('No doses')).toHaveLength(6);
  expect(screen.getByText('Confirmed later at 9:40 AM')).toBeOnTheScreen();
  expect(screen.getByText('Not confirmed')).toBeOnTheScreen();
  expect(screen.queryByText(/missed/i)).toBeNull();
});

test('older days appear when asked for', async () => {
  const doses = Array.from({ length: 10 }, (_, index) =>
    makeDose({ id: String(index), date: addDays(today, -index), scheduledAt: at('08:00', addDays(today, -index)), takenAt: 1 }),
  );
  await open(doses);
  expect(screen.queryByText('19 Dec 2026')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Show older days' }));
  expect(screen.getByText('19 Dec 2026')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Show older days' })).toBeNull();
});
