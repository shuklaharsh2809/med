import { useEffect, useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card, type CardTone } from '@/components/Card';
import { Notice } from '@/components/Notice';
import { ReminderAccessNotice } from '@/components/ReminderAccessNotice';
import { Screen } from '@/components/Screen';
import { StatusBadge } from '@/components/StatusBadge';
import { listMedicines } from '@/data/medicines';
import { useDatabase } from '@/data/StorageProvider';
import { canConfirm, canSnooze } from '@/engine/actions';
import { toDateKey } from '@/engine/dates';
import { getStatus } from '@/engine/status';
import type { DoseStatus, Medicine } from '@/engine/types';
import { formatTime } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import type { Language } from '@/i18n/translate';
import { useReminders } from '@/services/RemindersProvider';
import type { TextSize } from '@/theme/sizes';
import { useTextSize } from '@/theme/text-size';

const languages: Language[] = ['hi', 'en'];
const textSizes: TextSize[] = ['normal', 'large', 'xlarge'];
const tones: Record<DoseStatus, CardTone> = { upcoming: 'plain', due: 'due', taken: 'plain', notConfirmed: 'alert' };

const doNothing = () => {};

// Temporary preview of the shared components. Task 2.1 replaces it with Today.
export default function ComponentPreview() {
  const { t, language, setLanguage } = useLanguage();
  const { textSize, setTextSize } = useTextSize();
  const database = useDatabase();
  const { doses, now, confirm, snooze } = useReminders();
  const [medicines, setMedicines] = useState<Medicine[]>([]);

  useEffect(() => {
    listMedicines(database).then(setMedicines, console.error);
  }, [database, doses]);

  return (
    <Screen title={t('app.name')}>
      <ReminderAccessNotice />
      {languages.map((item) => (
        <Button
          key={item}
          label={t(`language.${item}`)}
          kind={item === language ? 'primary' : 'secondary'}
          icon={item === language ? 'tick' : undefined}
          selected={item === language}
          onPress={() => setLanguage(item)}
        />
      ))}
      {textSizes.map((item) => (
        <Button
          key={item}
          label={t(`textSize.${item}`)}
          kind={item === textSize ? 'primary' : 'secondary'}
          icon={item === textSize ? 'tick' : undefined}
          selected={item === textSize}
          onPress={() => setTextSize(item)}
        />
      ))}
      {medicines.map(({ id, name, doseText, stock }) => (
        <Card key={id}>
          <AppText variant="heading">{name}</AppText>
          <AppText>{doseText}</AppText>
          <AppText>{t('stock.left', { count: stock })}</AppText>
        </Card>
      ))}
      {doses
        .filter((dose) => dose.date === toDateKey(now))
        .map((dose) => (
          <Card key={dose.id} tone={tones[getStatus(dose, now)]}>
            <StatusBadge status={getStatus(dose, now)} />
            <AppText variant="time">{formatTime(dose.time)}</AppText>
            <AppText variant="heading">{dose.medicineName}</AppText>
            {canConfirm(dose, now) && <Button label={t('dose.markTaken')} onPress={() => confirm(dose.id)} />}
            {canSnooze(dose, now) && <Button label={t('dose.later')} kind="secondary" onPress={() => snooze(dose.id)} />}
          </Card>
        ))}
      <Notice text={t('family.alert')} tone="alert" />
      <Notice text={t('safety.note')} />
      <Button label={t('settings.delete')} kind="alert" onPress={doNothing} />
    </Screen>
  );
}
