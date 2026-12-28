import { useSettings } from '@/data/settings-context';

import type { TextKey } from './en';
import { translate, type Language, type TextParams } from './translate';

export function useLanguage() {
  const { settings, updateSettings } = useSettings();
  const { language } = settings;
  return {
    language,
    setLanguage: (next: Language) => updateSettings({ language: next }),
    t: (key: TextKey, params?: TextParams) => translate(language, key, params),
  };
}
