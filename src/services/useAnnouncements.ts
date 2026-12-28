import { useEffect } from 'react';
import { AppState } from 'react-native';

import type { DueReminder } from '@/engine/announcements';
import { translate, type Language } from '@/i18n/translate';

import { createAnnouncer } from './announcer';
import { playChime, stopChime } from './chime';
import { speak, stopSpeaking } from './speech';

let spokenLanguage: Language = 'en';

// One for the whole app, so remounting a screen does not repeat a reminder.
const announce = createAnnouncer({
  playChime,
  speak: (text) => speak(text, spokenLanguage),
  stop: () => {
    stopChime();
    stopSpeaking().catch((error: unknown) => console.error('Could not stop the voice', error));
  },
});

function spokenText({ kind, dose }: DueReminder, language: Language) {
  const medicine = dose.medicineName;
  if (kind === 'repeat') return translate(language, 'speech.repeat', { medicine });
  return translate(language, 'speech.first', {
    medicine,
    dose: dose.doseText,
    food: translate(language, `food.${dose.food}`),
  });
}

type Options = { language: Language; voiceOn: boolean };

/** Sounds each due reminder once. Quiet in the background, where the phone's notification takes over. */
export function useAnnouncements(reminders: DueReminder[], { language, voiceOn }: Options) {
  useEffect(() => {
    const isOpen = AppState.currentState !== 'background';
    spokenLanguage = language;
    void announce(
      isOpen
        ? reminders.map((reminder) => ({
            key: reminder.key,
            text: voiceOn ? spokenText(reminder, language) : null,
          }))
        : [],
    );
  }, [reminders, language, voiceOn]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') void announce([]);
    });
    return () => {
      subscription.remove();
      void announce([]);
    };
  }, []);
}
