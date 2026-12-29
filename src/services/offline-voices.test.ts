import { requireNativeModule } from 'expo';
import { Platform } from 'react-native';

import { loadOfflineCheck } from './offline-voices';

jest.mock('expo', () => ({ requireNativeModule: jest.fn() }));

afterEach(() => jest.restoreAllMocks());

test('Android trusts only the voices its own check names', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(requireNativeModule).mockReturnValue({ getNames: async () => ['hi-local'] });
  const isOffline = await loadOfflineCheck();
  expect([isOffline('hi-local'), isOffline('hi-network')]).toEqual([true, false]);
});

test('Android fails rather than guesses when the check is not available', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(requireNativeModule).mockImplementation(() => {
    throw new Error('no module');
  });
  await expect(loadOfflineCheck()).rejects.toThrow('no module');
});

test('iPhone needs no check', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  expect((await loadOfflineCheck())('any voice')).toBe(true);
});
