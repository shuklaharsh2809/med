import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import { toDateKey, toEpoch, toTime } from '@/engine/dates';
import { addTime, stepAmount, type DraftProblem, type MedicineDraft } from '@/engine/medicine-draft';
import { formatDate, formatTime } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { spacing } from '@/theme/sizes';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Field, TextField } from '../Field';
import { OptionButtons } from '../OptionButtons';
import { WarningLine } from '../WarningLine';
import type { PickRequest } from './usePicker';

export type StepProps = {
  draft: MedicineDraft;
  today: string;
  update: (change: (draft: MedicineDraft) => Partial<MedicineDraft>) => void;
  /** The message for a problem, or null while there is nothing to show. */
  errorFor: (...problems: DraftProblem[]) => string | null;
  pick: (request: PickRequest) => void;
  /** Shown with the times, for example when a change starts tomorrow. */
  timesNote?: string;
};

const QTY_STEP = 0.5;
const FIRST_TIME = '08:00';

function AboutStep({ draft, update, errorFor }: StepProps) {
  const { t } = useLanguage();
  const foodError = errorFor('food');
  return (
    <>
      <TextField
        label={t('medicine.name')}
        value={draft.name}
        onChangeText={(name) => update(() => ({ name }))}
        error={errorFor('name')}
      />
      <TextField
        label={t('medicine.doseText')}
        value={draft.doseText}
        onChangeText={(doseText) => update(() => ({ doseText }))}
        error={errorFor('doseText')}
        autoCapitalize="none"
      />
      <OptionButtons
        title={t('medicine.food')}
        value={draft.food}
        onChange={(food) => update(() => ({ food }))}
        options={[
          { value: 'before', label: t('food.before') },
          { value: 'after', label: t('food.after') },
        ]}
      />
      {foodError && <WarningLine text={foodError} />}
    </>
  );
}

function TimesStep({ draft, today, update, errorFor, pick, timesNote }: StepProps) {
  const { t } = useLanguage();
  const openPicker = () =>
    pick({
      mode: 'time',
      title: t('medicine.addTime'),
      value: new Date(toEpoch(today, FIRST_TIME)),
      onPick: (picked) => update(({ times }) => ({ times: addTime(times, toTime(picked.getTime())) })),
    });
  return (
    <Field label={t('medicine.times')} help={timesNote} error={errorFor('noTimes', 'sameTime')}>
      {draft.times.map((time, index) => (
        <View key={`${time} ${index}`} style={styles.time}>
          <AppText variant="time">{formatTime(time)}</AppText>
          <Button
            label={t('medicine.remove')}
            spokenLabel={t('medicine.removeTime', { time: formatTime(time) })}
            icon="remove"
            kind="secondary"
            onPress={() => update(({ times }) => ({ times: times.filter((_, other) => other !== index) }))}
          />
        </View>
      ))}
      <Button label={t('medicine.addTime')} icon="add" kind="secondary" onPress={openPicker} />
    </Field>
  );
}

type DateFieldProps = Pick<StepProps, 'today' | 'pick'> & {
  label: string;
  value: string | null;
  emptyText: string;
  error?: string | null;
  onPick: (date: string) => void;
};

function DateField({ label, value, emptyText, error, today, pick, onPick }: DateFieldProps) {
  const shown = value === null ? emptyText : formatDate(value);
  return (
    <Field label={label} error={error}>
      <Button
        label={shown}
        spokenLabel={`${label}, ${shown}`}
        icon="calendar"
        kind="secondary"
        onPress={() =>
          pick({
            mode: 'date',
            title: label,
            value: new Date(toEpoch(value ?? today, '00:00')),
            onPick: (picked) => onPick(toDateKey(picked.getTime())),
          })
        }
      />
    </Field>
  );
}

function DatesStep({ draft, today, update, errorFor, pick }: StepProps) {
  const { t } = useLanguage();
  return (
    <>
      <DateField
        label={t('medicine.startDate')}
        value={draft.startDate}
        emptyText={t('form.choose')}
        today={today}
        pick={pick}
        onPick={(startDate) => update(() => ({ startDate }))}
      />
      <DateField
        label={t('medicine.endDate')}
        value={draft.endDate}
        emptyText={t('medicine.noEndDate')}
        error={errorFor('endDate')}
        today={today}
        pick={pick}
        onPick={(endDate) => update(() => ({ endDate }))}
      />
      {draft.endDate !== null && (
        <Button
          label={t('medicine.noEndDate')}
          icon="remove"
          kind="secondary"
          onPress={() => update(() => ({ endDate: null }))}
        />
      )}
    </>
  );
}

function StockStep({ draft, today, update, errorFor, pick }: StepProps) {
  const { t } = useLanguage();
  const stepQty = (change: number) => update(({ qtyPerDose }) => ({ qtyPerDose: stepAmount(qtyPerDose, change) }));
  return (
    <>
      <OptionButtons
        title={t('medicine.unit')}
        value={draft.unit}
        onChange={(unit) => update(() => ({ unit }))}
        options={[
          { value: 'tablet', label: t('unit.tablet') },
          { value: 'ml', label: t('unit.ml') },
          { value: 'other', label: t('unit.other') },
        ]}
      />
      <TextField
        label={t('medicine.qty')}
        help={t('medicine.qtyHelp')}
        value={draft.qtyPerDose}
        onChangeText={(qtyPerDose) => update(() => ({ qtyPerDose }))}
        keyboardType="decimal-pad"
        error={errorFor('qtyPerDose')}>
        <Button label={t('amount.more')} icon="add" kind="secondary" onPress={() => stepQty(QTY_STEP)} />
        <Button label={t('amount.less')} icon="remove" kind="secondary" onPress={() => stepQty(-QTY_STEP)} />
      </TextField>
      <TextField
        label={t('medicine.stock')}
        value={draft.stock}
        onChangeText={(stock) => update(() => ({ stock }))}
        keyboardType="decimal-pad"
        error={errorFor('stock')}
      />
      <DateField
        label={t('medicine.expiry')}
        value={draft.expiryDate}
        emptyText={t('form.choose')}
        error={errorFor('expiryDate')}
        today={today}
        pick={pick}
        onPick={(expiryDate) => update(() => ({ expiryDate }))}
      />
    </>
  );
}

type Step = { problems: DraftProblem[]; Fields: ComponentType<StepProps> };

export const steps: Step[] = [
  { problems: ['name', 'doseText', 'food'], Fields: AboutStep },
  { problems: ['noTimes', 'sameTime'], Fields: TimesStep },
  { problems: ['endDate'], Fields: DatesStep },
  { problems: ['qtyPerDose', 'stock', 'expiryDate'], Fields: StockStep },
];

const styles = StyleSheet.create({
  // The button moves below the time when large text needs the width.
  time: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
});
