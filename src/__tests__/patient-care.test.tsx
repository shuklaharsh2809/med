import { render, screen } from '@testing-library/react-native';

import { PatientCare } from '@/components/PatientCare';
import { defaultSettings } from '@/data/settings';
import { SettingsProvider } from '@/data/settings-context';
import { at, makeDose, patient } from '@/engine/testing/fixtures';
import type { Dose, Patient } from '@/engine/types';

let mockReminders = {};
jest.mock('@/services/RemindersProvider', () => ({ useReminders: () => mockReminders }));

const now = at('10:00');
const unanswered = makeDose({ notConfirmedAt: at('08:20') });

async function open(doses: Dose[], openAlerts: Dose[], shown: Patient = patient) {
  mockReminders = { doses, openAlerts, now };
  await render(
    <SettingsProvider initial={{ ...defaultSettings, role: 'family' }} save={async () => {}}>
      <PatientCare patient={shown} />
    </SettingsProvider>,
  );
}

test('an open alert asks the family to check, and gives them nothing to press', async () => {
  await open([unanswered], [unanswered]);
  expect(screen.getByText('Dose not confirmed, please check')).toBeOnTheScreen();
  expect(screen.getByText('68 years, Lucknow')).toBeOnTheScreen();
  expect(screen.queryAllByRole('button')).toEqual([]);
});

test('a dose confirmed late says when, and one put off says when it will ring again', async () => {
  await open(
    [
      { ...unanswered, takenAt: at('09:40') },
      { ...makeDose({}, '09:55'), cycleStartAt: at('10:05'), snoozeCount: 1 },
    ],
    [],
  );
  expect(screen.getByText('Confirmed later at 9:40 AM')).toBeOnTheScreen();
  expect(screen.getByText('Reminder again at 10:05 AM')).toBeOnTheScreen();
  expect(screen.getByText('No alerts now')).toBeOnTheScreen();
});

test('with permission off no name, dose or alert is shown', async () => {
  await open([unanswered], [unanswered], { ...patient, familyPermission: false });
  expect(screen.getByText('The patient has turned off sharing.')).toBeOnTheScreen();
  expect(screen.queryByText(/Medicine A|Lucknow|not confirmed/)).toBeNull();
});
