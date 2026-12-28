import { createContext, use, useState, type ReactNode } from 'react';

import { textScale, type TextSize } from './sizes';

type TextSizeValue = { textSize: TextSize; scale: number; setTextSize: (size: TextSize) => void };

const TextSizeContext = createContext<TextSizeValue | null>(null);

type Props = { initial?: TextSize; children: ReactNode };

export function TextSizeProvider({ initial = 'normal', children }: Props) {
  const [textSize, setTextSize] = useState(initial);
  return <TextSizeContext value={{ textSize, scale: textScale[textSize], setTextSize }}>{children}</TextSizeContext>;
}

export function useTextSize() {
  const value = use(TextSizeContext);
  if (!value) throw new Error('useTextSize needs a TextSizeProvider');
  return value;
}
