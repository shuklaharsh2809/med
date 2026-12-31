import { fireEvent, render, screen } from '@testing-library/react-native';

import { PatientSettings } from '@/components/settings/PatientSettings';
import { VoiceSettings } from '@/components/settings/VoiceSettings';
import { defaultSettings, type Settings } from '@/data/settings';
import { SettingsProvider } from '@/data/settings-context';
import { patient } from '@/engine/testing/fixtures';
import { findVoice, speak } from '@/services/speech';

let mockReminders = {};
jest.mock('@/services/RemindersProvider', () => ({ useReminders: () => mockReminders }));
jest.mock('@/services/speech', () => ({ findVoice: jest.fn(), speak: jest.fn(), stopSpeaking: jest.fn() }));

const save = jest.fn(async () => {});
const share = jest.fn(async () => true);
const deleteData = jest.fn(async () => true);

const open = (changes: Partial<Settings> = {}) => {
  mockReminders = { patients: [patient], share, deleteData };
  return render(
    <SettingsProvider initial={{ ...defaultSettings, setupComplete: true, ...changes }} save={save}>
      <VoiceSettings />
      <PatientSettings />
    </SettingsProvider>,
  );
};
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(() => jest.clearAllMocks());

test('deleting asks first, then returns every setting to the start', async () => {
  await open({ language: 'hi' });
  await press('मेरा डेटा मिटाएँ');
  expect(deleteData).not.toHaveBeenCalled();
  await press('रद्द करें');
  await press('मेरा डेटा मिटाएँ');
  await press('मेरा डेटा मिटाएँ');
  expect(deleteData).toHaveBeenCalledTimes(1);
  expect(save).toHaveBeenLastCalledWith(defaultSettings);
});

test('settings stay when the data could not be deleted', async () => {
  deleteData.mockResolvedValueOnce(false);
  await open();
  await press('Delete my data');
  await press('Delete my data');
  expect(save).not.toHaveBeenCalled();
});

test('family can neither change sharing nor delete', async () => {
  await open({ role: 'family' });
  expect(screen.queryByText('Share with family')).toBeNull();
  expect(screen.queryByText('Delete my data')).toBeNull();
});

test('testing the voice says when the language has none, and never uses another', async () => {
  jest.mocked(findVoice).mockResolvedValue(null);
  await open({ language: 'hi' });
  await press('आवाज़ सुनकर देखें');
  expect(findVoice).toHaveBeenCalledWith('hi');
  expect(await screen.findByText(/हिंदी आवाज़ मौजूद नहीं है/)).toBeOnTheScreen();
  expect(speak).not.toHaveBeenCalled();
});
