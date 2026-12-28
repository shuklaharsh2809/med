import type { Language } from '@/i18n/translate';
import type { TextSize } from '@/theme/sizes';

import type { Reader, Writer } from './database';

export type Settings = {
  setupComplete: boolean;
  role: 'patient' | 'family';
  language: Language;
  voiceOn: boolean;
  textSize: TextSize;
  demoMode: boolean;
};

export const defaultSettings: Settings = {
  setupComplete: false,
  role: 'patient',
  language: 'en',
  voiceOn: true,
  textSize: 'normal',
  demoMode: false,
};

export async function loadSettings(reader: Reader): Promise<Settings> {
  const rows = await reader.all<{ key: string; value: string }>('SELECT key, value FROM settings');
  const saved = rows.filter(({ key }) => key in defaultSettings).map(({ key, value }) => [key, JSON.parse(value)]);
  return { ...defaultSettings, ...(Object.fromEntries(saved) as Partial<Settings>) };
}

export async function saveSettings(writer: Writer, changes: Partial<Settings>) {
  for (const [key, value] of Object.entries(changes)) await saveValue(writer, key, value);
}

export async function loadValue(reader: Reader, key: string): Promise<unknown> {
  const row = await reader.first<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  return row ? JSON.parse(row.value) : null;
}

export function saveValue(writer: Writer, key: string, value: string | boolean) {
  return writer.run(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    [key, JSON.stringify(value)],
  );
}
