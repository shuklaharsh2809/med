import { fireEvent, render, screen } from '@testing-library/react-native';

import { Welcome } from '@/components/Welcome';
import { defaultSettings } from '@/data/settings';
import { SettingsProvider } from '@/data/settings-context';
import { patient } from '@/engine/testing/fixtures';

let mockReminders = {};
jest.mock('@/services/RemindersProvider', () => ({ useReminders: () => mockReminders }));

const save = jest.fn(async () => {});
const startWith = jest.fn(async () => true);
const allowNotifications = jest.fn(async () => true);

const open = (patients = [patient], notifications = false) => {
  mockReminders = { patients, startWith, allowNotifications, access: { notifications, onTime: true } };
  return render(
    <SettingsProvider initial={defaultSettings} save={save}>
      <Welcome />
    </SettingsProvider>,
  );
};
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(() => jest.clearAllMocks());

test('goes from language to role to permission, and the safety note is shown', async () => {
  await open();
  expect(screen.getByText(/does not replace a doctor/)).toBeOnTheScreen();
  await press('हिन्दी');
  await press('आगे');
  await press('परिवार का सदस्य');
  expect(allowNotifications).not.toHaveBeenCalled();
  await press('रिमाइंडर की अनुमति दें');
  expect(allowNotifications).toHaveBeenCalledTimes(1);
  expect(save.mock.calls).toEqual([[{ language: 'hi' }], [{ role: 'family' }], [{ setupComplete: true }]]);
});

test('reminders can be refused', async () => {
  await open();
  await press('Next');
  await press('Patient');
  await press('Not now');
  expect(allowNotifications).not.toHaveBeenCalled();
  expect(save).toHaveBeenLastCalledWith({ setupComplete: true });
});

test('after deleting everything it asks what to start with', async () => {
  await open([]);
  expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
  await press('Start empty');
  expect(startWith).toHaveBeenCalledWith('empty');
  expect(screen.getByRole('button', { name: 'Patient' })).toBeOnTheScreen();
});
