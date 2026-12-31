import { useLanguage } from '@/i18n/language';
import { useTextSize } from '@/theme/text-size';

import { OptionButtons } from '../OptionButtons';

export function DisplaySettings() {
  const { t, language, setLanguage } = useLanguage();
  const { textSize, setTextSize } = useTextSize();
  return (
    <>
      <OptionButtons
        title={t('settings.language')}
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'hi', label: t('language.hi') },
          { value: 'en', label: t('language.en') },
        ]}
      />
      <OptionButtons
        title={t('settings.textSize')}
        value={textSize}
        onChange={setTextSize}
        options={[
          { value: 'normal', label: t('textSize.normal') },
          { value: 'large', label: t('textSize.large') },
          { value: 'xlarge', label: t('textSize.xlarge') },
        ]}
      />
    </>
  );
}
