import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { useSettings } from '@/data/settings-context';
import type { TextKey } from '@/i18n/en';
import { useLanguage } from '@/i18n/language';
import { findVoice, speak, stopSpeaking } from '@/services/speech';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Notice } from '../Notice';
import { OptionButtons } from '../OptionButtons';

const isIphone = Platform.OS === 'ios';

export function VoiceSettings() {
  const { t, language } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const [problems, setProblems] = useState<TextKey[]>([]);
  const isTesting = useRef(false);

  // The message is about one language, and the voice must not go on after leaving.
  useEffect(
    () => () => {
      setProblems([]);
      if (isTesting.current) void stopSpeaking();
    },
    [language],
  );

  const test = async () => {
    if (isTesting.current) return;
    isTesting.current = true;
    try {
      const voice = await findVoice(language);
      setProblems(
        voice
          ? []
          : [
              language === 'hi' ? 'settings.noHindiVoice' : 'settings.noEnglishVoice',
              isIphone ? 'settings.addVoiceIphone' : 'settings.addVoiceAndroid',
            ],
      );
      if (voice) await speak(t('settings.testSpoken'), language);
    } catch (error) {
      console.error('Could not test the voice', error);
      setProblems(['settings.voiceFailed']);
    }
    isTesting.current = false;
  };

  return (
    <>
      <OptionButtons
        title={t('settings.voice')}
        value={settings.voiceOn ? 'on' : 'off'}
        onChange={(value) => updateSettings({ voiceOn: value === 'on' })}
        options={[
          { value: 'on', label: t('common.on') },
          { value: 'off', label: t('common.off') },
        ]}
      />
      {isIphone && <AppText>{t('settings.silentNote')}</AppText>}
      <Button label={t('settings.testVoice')} icon="voice" kind="secondary" onPress={() => void test()} />
      {problems.length > 0 && <Notice tone="alert" text={problems.map((key) => t(key)).join(' ')} />}
    </>
  );
}
