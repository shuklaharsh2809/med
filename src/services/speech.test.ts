import * as Speech from 'expo-speech';

import { loadOfflineCheck } from './offline-voices';
import { findVoice, speak, stopSpeaking } from './speech';

jest.mock('expo-speech', () => ({
  getAvailableVoicesAsync: jest.fn(),
  speak: jest.fn(),
  stop: jest.fn(async () => {}),
}));

jest.mock('./offline-voices', () => ({ loadOfflineCheck: jest.fn() }));

const mocked = jest.mocked(Speech);
const onlyOffline = (...names: string[]) =>
  jest.mocked(loadOfflineCheck).mockResolvedValue((name) => names.includes(name));
const phoneHas = (...identifiers: string[]) =>
  mocked.getAvailableVoicesAsync.mockResolvedValue(
    identifiers.map((identifier) => ({ identifier, language: identifier.slice(0, 5) })) as Speech.Voice[],
  );
const chosen = async (language: 'hi' | 'en') => (await findVoice(language))?.identifier;

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(loadOfflineCheck).mockResolvedValue(() => true);
});

test('prefers an Indian voice, then any voice of the language', async () => {
  phoneHas('en-US-local', 'en_IN-local', 'hi-IN-local');
  expect(await chosen('en')).toBe('en_IN-local');
  phoneHas('en-US-local', 'hi-IN-local');
  expect(await chosen('en')).toBe('en-US-local');
});

test('never uses a voice that could send the medicine name over the internet', async () => {
  phoneHas('hi-IN-language', 'hi-IN-a-local', 'hi-IN-b-local', 'hi-IN-network');
  onlyOffline('hi-IN-language', 'hi-IN-b-local');
  expect(await chosen('hi')).toBe('hi-IN-b-local');
  onlyOffline('hi-IN-language');
  await speak('नमस्ते', 'hi');
  expect(mocked.speak).not.toHaveBeenCalled();
});

test('stays silent when it cannot tell which voices are on the phone', async () => {
  jest.useFakeTimers();
  phoneHas('hi-IN-a-local');
  jest.mocked(loadOfflineCheck).mockRejectedValue(new Error('unknown'));
  const failed = expect(speak('नमस्ते', 'hi')).rejects.toThrow('unknown');
  await jest.advanceTimersByTimeAsync(10_000);
  await failed;
  expect(mocked.speak).not.toHaveBeenCalled();
  jest.useRealTimers();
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

describe('when the voice engine is still starting', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const startsAfterOneRefusal = () => {
    phoneHas('en-IN-local');
    mocked.getAvailableVoicesAsync.mockRejectedValueOnce(new Error('not ready'));
  };

  test('waits for it, then speaks', async () => {
    startsAfterOneRefusal();
    const speaking = speak('Time for your medicine', 'en');
    await jest.advanceTimersByTimeAsync(1000);
    expect(mocked.speak).toHaveBeenCalledTimes(1);
    await stopSpeaking();
    await speaking;
  });

  test('says nothing if the reminder was answered meanwhile', async () => {
    startsAfterOneRefusal();
    const speaking = speak('Time for your medicine', 'en');
    await stopSpeaking();
    await jest.advanceTimersByTimeAsync(1000);
    await speaking;
    expect(mocked.speak).not.toHaveBeenCalled();
  });

  test('gives up with an error if it never starts', async () => {
    mocked.getAvailableVoicesAsync.mockRejectedValue(new Error('not ready'));
    const failed = expect(speak('Time for your medicine', 'en')).rejects.toThrow('not ready');
    await jest.advanceTimersByTimeAsync(10_000);
    await failed;
  });
});
