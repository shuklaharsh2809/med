import { createContext, use, useState, type ReactNode } from 'react';

import type { TextKey } from './en';
import { translate, type Language, type TextParams } from './translate';

type LanguageValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TextKey, params?: TextParams) => string;
};

const LanguageContext = createContext<LanguageValue | null>(null);

type Props = { initial?: Language; children: ReactNode };

export function LanguageProvider({ initial = 'en', children }: Props) {
  const [language, setLanguage] = useState(initial);
  const t = (key: TextKey, params?: TextParams) => translate(language, key, params);
  return <LanguageContext value={{ language, setLanguage, t }}>{children}</LanguageContext>;
}

export function useLanguage() {
  const value = use(LanguageContext);
  if (!value) throw new Error('useLanguage needs a LanguageProvider');
  return value;
}
