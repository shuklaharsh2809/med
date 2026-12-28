import { render, screen } from '@testing-library/react-native';

import Index from '@/app/index';

test('the app renders', async () => {
  await render(<Index />);
  expect(screen.getByText('MedAlert')).toBeTruthy();
});
