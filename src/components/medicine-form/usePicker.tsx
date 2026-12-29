import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform } from 'react-native';

import { useLanguage } from '@/i18n/language';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Card } from '../Card';

export type PickRequest = { mode: 'date' | 'time'; title: string; value: Date; onPick: (picked: Date) => void };

/**
 * The phone's own date and time pickers. Android opens a dialog. iPhone has none, so show `panel`
 * in place of the form while it is not null. It is not a Modal, which would block a dose reminder.
 */
export function usePicker() {
  const { t, language } = useLanguage();
  const [request, setRequest] = useState<PickRequest | null>(null);

  const pick = (next: PickRequest) => {
    if (Platform.OS !== 'android') {
      setRequest(next);
      return;
    }
    DateTimePickerAndroid.open({
      mode: next.mode,
      value: next.value,
      is24Hour: false,
      positiveButton: { label: t('form.done') },
      negativeButton: { label: t('form.cancel') },
      onValueChange: (_, picked) => next.onPick(picked),
    });
  };

  const close = () => setRequest(null);
  const panel = request && (
    <Card>
      <AppText variant="heading">{request.title}</AppText>
      <DateTimePicker
        mode={request.mode}
        value={request.value}
        display="spinner"
        themeVariant="light"
        locale={language === 'hi' ? 'hi-IN' : 'en-IN'}
        onValueChange={(_, value) => setRequest({ ...request, value })}
      />
      <Button
        label={t('form.done')}
        icon="tick"
        onPress={() => {
          request.onPick(request.value);
          close();
        }}
      />
      <Button label={t('form.cancel')} kind="secondary" onPress={close} />
    </Card>
  );
  return { pick, panel, closePanel: close };
}
