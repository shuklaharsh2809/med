import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '@/components/Button';
import { StatusBadge } from '@/components/StatusBadge';
import { defaultSettings } from '@/data/settings';
import { SettingsProvider } from '@/data/settings-context';
import { useLanguage } from '@/i18n/language';
import { useTextSize } from '@/theme/text-size';

function Example() {
  const { t, setLanguage } = useLanguage();
  const { setTextSize } = useTextSize();
  return (
    <>
      <StatusBadge status="due" />
      <Button label={t('language.hi')} onPress={() => setLanguage('hi')} />
      <Button label={t('textSize.xlarge')} onPress={() => setTextSize('xlarge')} />
    </>
  );
}

test('changing language and text size updates the screen and saves', async () => {
  const save = jest.fn(async () => {});
  await render(
    <SettingsProvider initial={defaultSettings} save={save}>
      <Example />
    </SettingsProvider>,
  );
  expect(screen.getByText('Due now')).toHaveStyle({ fontSize: 20 });

  await fireEvent.press(screen.getByRole('button', { name: 'हिन्दी' }));
  await fireEvent.press(screen.getByRole('button', { name: 'सबसे बड़े अक्षर' }));

  expect(screen.getByText('अभी लेनी है')).toHaveStyle({ fontSize: 28 });
  expect(screen.queryByText('Due now')).toBeNull();
  expect(save.mock.calls).toEqual([[{ language: 'hi' }], [{ textSize: 'xlarge' }]]);
});
