import { useSettings } from '@/data/settings-context';

import { textScale, type TextSize } from './sizes';

export function useTextSize() {
  const { settings, updateSettings } = useSettings();
  const { textSize } = settings;
  return {
    textSize,
    scale: textScale[textSize],
    setTextSize: (next: TextSize) => updateSettings({ textSize: next }),
  };
}
