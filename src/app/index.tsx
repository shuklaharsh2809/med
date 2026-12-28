import { useEffect, useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card, type CardTone } from '@/components/Card';
import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { StatusBadge } from '@/components/StatusBadge';
import { listMedicines } from '@/data/medicines';
import { useDatabase } from '@/data/StorageProvider';
import type { DoseStatus, Medicine } from '@/engine/types';
import { useLanguage } from '@/i18n/language';
import type { Language } from '@/i18n/translate';
import type { TextSize } from '@/theme/sizes';
import { useTextSize } from '@/theme/text-size';

const languages: Language[] = ['hi', 'en'];
const textSizes: TextSize[] = ['normal', 'large', 'xlarge'];
const samples: { status: DoseStatus; tone: CardTone; time: string; medicine: string }[] = [
  { status: 'due', tone: 'due', time: '8:00 AM', medicine: 'Medicine A' },
  { status: 'notConfirmed', tone: 'alert', time: '9:00 AM', medicine: 'Medicine C' },
  { status: 'upcoming', tone: 'plain', time: '1:00 PM', medicine: 'Medicine B' },
  { status: 'taken', tone: 'plain', time: '7:00 AM', medicine: 'Medicine B' },
];

const doNothing = () => {};

// Temporary preview of the shared components. Task 2.1 replaces it with Today.
export default function ComponentPreview() {
  const { t, language, setLanguage } = useLanguage();
  const { textSize, setTextSize } = useTextSize();
  const database = useDatabase();
  const [medicines, setMedicines] = useState<Medicine[]>([]);

  useEffect(() => {
    listMedicines(database).then(setMedicines, console.error);
  }, [database]);

  return (
    <Screen title={t('app.name')}>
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
      {samples.map(({ status, tone, time, medicine }) => (
        <Card key={status} tone={tone}>
          <StatusBadge status={status} />
          <AppText variant="time">{time}</AppText>
          <AppText variant="heading">{medicine}</AppText>
          <AppText>{t('food.after')}</AppText>
          {status === 'due' && <Button label={t('dose.markTaken')} onPress={doNothing} />}
          {status === 'due' && <Button label={t('dose.later')} kind="secondary" onPress={doNothing} />}
        </Card>
      ))}
      <Notice text={t('family.alert')} tone="alert" />
      <Notice text={t('safety.note')} />
      <Button label={t('settings.delete')} kind="alert" onPress={doNothing} />
    </Screen>
  );
}
