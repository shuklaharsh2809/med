import * as Speech from 'expo-speech';

import { findVoice, speak, stopSpeaking } from './speech';

jest.mock('expo-speech', () => ({
  getAvailableVoicesAsync: jest.fn(),
  speak: jest.fn(),
  stop: jest.fn(async () => {}),
}));

const mocked = jest.mocked(Speech);
const phoneHas = (...identifiers: string[]) =>
  mocked.getAvailableVoicesAsync.mockResolvedValue(
    identifiers.map((identifier) => ({ identifier, language: identifier.slice(0, 5) })) as Speech.Voice[],
  );
const chosen = async (language: 'hi' | 'en') => (await findVoice(language))?.identifier;

beforeEach(() => jest.clearAllMocks());

test('prefers an Indian voice that works offline, then any voice of the language', async () => {
  phoneHas('en-US-local', 'en_IN-network', 'en_IN-local', 'hi-IN-local');
  expect(await chosen('en')).toBe('en_IN-local');
  phoneHas('en-US-local', 'hi-IN-network');
  expect(await chosen('en')).toBe('en-US-local');
  expect(await chosen('hi')).toBe('hi-IN-network');
});

test('picks the same voice whatever order the phone lists them in', async () => {
  phoneHas('hi-IN-b-local', 'hi-IN-a-local');
  expect(await chosen('hi')).toBe('hi-IN-a-local');
  phoneHas('hi-IN-a-local', 'hi-IN-b-local');
  expect(await chosen('hi')).toBe('hi-IN-a-local');
});

test('names the exact voice with a bare language code, which Android needs', async () => {
  phoneHas('en-IN-local', 'hi-IN-local');
  const speaking = speak('नमस्ते', 'hi');
  await new Promise((resolve) => setImmediate(resolve));
  expect(mocked.speak).toHaveBeenCalledWith('नमस्ते', expect.objectContaining({ language: 'hi', voice: 'hi-IN-local' }));
  await stopSpeaking();
  await speaking;
});

test('never reads Hindi with an English voice', async () => {
  phoneHas('en-IN-local', 'hr-HR-local');
  await speak('नमस्ते', 'hi');
  expect(mocked.speak).not.toHaveBeenCalled();
});

test('stopping finishes even when the phone does not report it', async () => {
  phoneHas('hi-IN-local');
  const speaking = speak('नमस्ते', 'hi');
  await new Promise((resolve) => setImmediate(resolve));
  await stopSpeaking();
  await expect(speaking).resolves.toBeUndefined();
});
