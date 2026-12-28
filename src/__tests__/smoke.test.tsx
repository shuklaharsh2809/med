import { fireEvent, render, screen } from '@testing-library/react-native';

import Index from '@/app/index';
import { LanguageProvider } from '@/i18n/language';
import { TextSizeProvider } from '@/theme/text-size';

test('language and text size change what is on screen', async () => {
  await render(
    <LanguageProvider>
      <TextSizeProvider>
        <Index />
      </TextSizeProvider>
    </LanguageProvider>,
  );
  expect(screen.getByText('Due now')).toHaveStyle({ fontSize: 20 });

  await fireEvent.press(screen.getByRole('button', { name: 'हिन्दी' }));
  await fireEvent.press(screen.getByRole('button', { name: 'सबसे बड़े अक्षर' }));

  expect(screen.getByText('अभी लेनी है')).toHaveStyle({ fontSize: 28 });
  expect(screen.queryByText('Due now')).toBeNull();
});
