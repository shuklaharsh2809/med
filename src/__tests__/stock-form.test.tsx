import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { StockForm } from '@/components/StockForm';
import { defaultSettings } from '@/data/settings';
import { SettingsProvider } from '@/data/settings-context';

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const type = (text: string) => fireEvent.changeText(screen.getByLabelText('How much did you receive?'), text);

async function open(onSave: () => Promise<void>) {
  await render(
    <SettingsProvider initial={defaultSettings} save={async () => {}}>
      <StockForm onSave={onSave} onCancel={() => {}} />
    </SettingsProvider>,
  );
}

test.each(['', '0', '-3', '1,5'])('does not accept "%s"', async (text) => {
  const onSave = jest.fn(async () => {});
  await open(onSave);
  await type(text);
  await press('Save');
  expect(screen.getByText('Please enter a number more than 0.')).toBeOnTheScreen();
  expect(onSave).not.toHaveBeenCalled();
});

test('a double tap adds the stock once', async () => {
  let finish = () => {};
  const onSave = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  await open(onSave);
  await type('10');
  await press('Save');
  await press('Save');
  await act(async () => finish());
  expect(onSave.mock.calls).toEqual([['10']]);
});
