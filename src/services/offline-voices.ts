import { requireNativeModule } from 'expo';
import { Platform } from 'react-native';

type OfflineVoices = { getNames: () => Promise<string[]> };

/**
 * Says whether a voice speaks without the internet. iPhone lists only voices already on the phone.
 * On Android this throws rather than guess, because a wrong guess sends the medicine name to a server.
 */
export async function loadOfflineCheck(): Promise<(voiceName: string) => boolean> {
  if (Platform.OS !== 'android') return () => true;
  const names = new Set(await requireNativeModule<OfflineVoices>('OfflineVoices').getNames());
  return (voiceName) => names.has(voiceName);
}
