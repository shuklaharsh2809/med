import { en, type TextKey } from './en';
import { hi } from './hi';

export type Language = 'hi' | 'en';
export type TextParams = Record<string, string | number>;

const texts: Record<Language, Record<TextKey, string>> = { en, hi };

export function translate(language: Language, key: TextKey, params: TextParams = {}) {
  return texts[language][key].replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = params[name];
    if (value === undefined) throw new Error(`Text "${key}" needs a value for "${name}"`);
    return String(value);
  });
}
