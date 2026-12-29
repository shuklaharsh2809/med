import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { MedicineForm } from '@/components/medicine-form/MedicineForm';
import { defaultSettings } from '@/data/settings';
import { SettingsProvider } from '@/data/settings-context';
import { emptyDraft, type MedicineDraft } from '@/engine/medicine-draft';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));

const today = '2026-12-28';
const complete: MedicineDraft = {
  ...emptyDraft(today),
  name: 'Medicine D',
  doseText: '1 tablet',
  food: 'after',
  times: ['09:00'],
  stock: '10',
  expiryDate: '2027-06-01',
};

async function open(initial: MedicineDraft, canSaveAnytime: boolean, onSave = jest.fn(async () => true)) {
  await render(
    <SettingsProvider initial={defaultSettings} save={async () => {}}>
      <MedicineForm title="Form" initial={initial} today={today} canSaveAnytime={canSaveAnytime} onSave={onSave} />
    </SettingsProvider>,
  );
  return onSave;
}

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(() => jest.clearAllMocks());

test('a new medicine cannot go on until the step is complete', async () => {
  await open(emptyDraft(today), false);
  await press('Next');
  expect(screen.getByText('Step 1 of 4')).toBeOnTheScreen();
  expect(screen.getAllByText('Please enter the medicine name.').length).toBeGreaterThan(0);
  expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();

  await fireEvent.changeText(screen.getByLabelText('Medicine name'), 'Medicine D');
  await fireEvent.changeText(screen.getByLabelText('Dose as written by the doctor'), 'half tablet');
  await press('After food');
  await press('Next');
  expect(screen.getByText('Step 2 of 4')).toBeOnTheScreen();
});

test('an edit saves from the first step, once, and then closes', async () => {
  let finishSaving = (_saved: boolean) => {};
  const onSave = jest.fn(() => new Promise<boolean>((resolve) => (finishSaving = resolve)));
  await open(complete, true, onSave);
  await fireEvent.changeText(screen.getByLabelText('Medicine name'), 'Medicine E');
  await press('Save');
  await press('Save');
  expect(router.back).not.toHaveBeenCalled();
  await act(async () => finishSaving(true));
  expect(onSave.mock.calls).toEqual([[complete, { ...complete, name: 'Medicine E' }]]);
  expect(router.back).toHaveBeenCalledTimes(1);
});

test('saving goes to the step that needs correcting', async () => {
  const onSave = await open({ ...complete, times: ['09:00', '09:00'] }, true);
  await press('Save');
  expect(screen.getByText('Step 2 of 4')).toBeOnTheScreen();
  expect(screen.getAllByText('The same time is added twice. Please remove one.').length).toBeGreaterThan(0);
  expect(onSave).not.toHaveBeenCalled();
});

test('the form stays open when saving fails', async () => {
  await open(complete, true, jest.fn(async () => false));
  await press('Save');
  expect(router.back).not.toHaveBeenCalled();
});

test('leaving asks first, but only when something has changed', async () => {
  await open(complete, true);
  await fireEvent.changeText(screen.getByLabelText('Medicine name'), 'Medicine E');
  await press('Cancel');
  expect(router.back).not.toHaveBeenCalled();
  await press('Stay');
  expect(screen.getByLabelText('Medicine name')).toHaveDisplayValue('Medicine E');
  await press('Cancel');
  await press('Leave');
  expect(router.back).toHaveBeenCalledTimes(1);
});

test('leaving an unchanged form closes it at once', async () => {
  await open(complete, true);
  await press('Cancel');
  expect(router.back).toHaveBeenCalledTimes(1);
});
