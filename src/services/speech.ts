import * as Speech from 'expo-speech';

import type { Language } from '@/i18n/translate';

const preferred: Record<Language, string> = { hi: 'hi-IN', en: 'en-IN' };
const RATE = 0.85;
const LONGEST_MS = 20_000;
const VOICE_TRIES = 10;
const VOICE_RETRY_MS = 500;

const normalise = (code: string) => code.replace('_', '-').toLowerCase();

/** Android refuses to list voices until its voice engine has started, which can take a few seconds. */
async function availableVoices() {
  for (let tries = 1; ; tries += 1) {
    try {
      return await Speech.getAvailableVoicesAsync();
    } catch (error) {
      if (tries === VOICE_TRIES) throw error;
      await new Promise((resolve) => setTimeout(resolve, VOICE_RETRY_MS));
    }
  }
}

/**
 * Google's voices for Android. "-network" speaks through the internet, and "-language" may choose to.
 * Both would send the medicine name off the phone, and fail without a connection.
 * Not yet covered: a "-local" voice the phone has not downloaded also goes online (task 1.4).
 */
const mayGoOnline = (voice: Speech.Voice) => /-(network|language)$/.test(voice.identifier);

/** The phone's own voice for this language, or null when it has none. */
export async function findVoice(language: Language): Promise<Speech.Voice | null> {
  const voices = (await availableVoices()).filter(
    (voice) => normalise(voice.language).split('-')[0] === language && !mayGoOnline(voice),
  );
  const score = (voice: Speech.Voice) => (normalise(voice.language) === normalise(preferred[language]) ? 1 : 0);
  // The phone lists voices in a changing order. Sorting by name keeps the voice the same every time.
  const byChoice = (a: Speech.Voice, b: Speech.Voice) =>
    score(b) - score(a) || a.identifier.localeCompare(b.identifier);
  return voices.sort(byChoice)[0] ?? null;
}

let finishCurrent: (() => void) | null = null;
let stops = 0;

/** Finishes when the voice ends or is stopped. Says nothing if there is no voice for the language. */
export async function speak(text: string, language: Language) {
  const stopsBefore = stops;
  const voice = await findVoice(language);
  // The patient may have answered while the voice was starting.
  if (stops !== stopsBefore) return;
  // Never read Hindi with an English voice. The text is on screen either way.
  if (voice === null) return;
  await new Promise<void>((resolve, reject) => {
    const end = (settle: () => void) => {
      clearTimeout(timer);
      if (finishCurrent === finish) finishCurrent = null;
      settle();
    };
    const finish = () => end(resolve);
    // Some phones never report the end, which would silence every later reminder.
    const timer = setTimeout(finish, LONGEST_MS);
    finishCurrent = finish;
    Speech.speak(text, {
      // Android needs the exact voice and a bare code. Given 'hi-IN' it silently uses the phone's own
      // language, which would read Hindi with an English voice.
      language,
      voice: voice.identifier,
      rate: RATE,
      onDone: finish,
      onStopped: finish,
      onError: (error) => end(() => reject(error)),
    });
  });
}

export async function stopSpeaking() {
  stops += 1;
  // Android does not always call onStopped, so finish here instead of waiting for it.
  finishCurrent?.();
  await Speech.stop();
}
