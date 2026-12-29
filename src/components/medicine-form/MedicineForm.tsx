import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

import { findProblems, type DraftProblem, type MedicineDraft } from '@/engine/medicine-draft';
import { useLanguage } from '@/i18n/language';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/sizes';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Confirm } from '../Confirm';
import { Notice } from '../Notice';
import { Screen } from '../Screen';
import { steps } from './steps';
import { usePicker } from './usePicker';

type Props = {
  title: string;
  initial: MedicineDraft;
  today: string;
  /** An existing medicine is already complete, so it can be saved from any step. */
  canSaveAnytime: boolean;
  timesNote?: string;
  /** False when it could not be saved. The form then stays open. */
  onSave: (opened: MedicineDraft, draft: MedicineDraft) => Promise<boolean>;
};

export function MedicineForm({ title, initial, today, canSaveAnytime, timesNote, onSave }: Props) {
  const { t } = useLanguage();
  const [opened] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [stepIndex, setStepIndex] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const isSaving = useRef(false);
  const { pick, panel, closePanel } = usePicker();

  const { Fields, problems: stepProblems } = steps[stepIndex];
  const problems = findProblems(draft);
  const shown = showErrors ? problems.filter((problem) => stepProblems.includes(problem)) : [];
  const isLast = stepIndex === steps.length - 1;

  const errorFor = (...wanted: DraftProblem[]) => {
    const problem = shown.find((item) => wanted.includes(item));
    return problem ? t(`problem.${problem}`) : null;
  };

  const goTo = (index: number) => {
    setShowErrors(false);
    setStepIndex(index);
  };

  const next = () => {
    if (problems.some((problem) => stepProblems.includes(problem))) setShowErrors(true);
    else goTo(stepIndex + 1);
  };

  const save = async () => {
    const firstWrong = steps.findIndex((step) => step.problems.some((problem) => problems.includes(problem)));
    if (firstWrong !== -1) {
      setStepIndex(firstWrong);
      setShowErrors(true);
      return;
    }
    // A double tap must not save twice.
    if (isSaving.current) return;
    isSaving.current = true;
    const saved = await onSave(opened, draft);
    isSaving.current = false;
    if (saved) router.back();
  };

  const back = () => {
    if (panel) closePanel();
    else if (isLeaving) setIsLeaving(false);
    else if (stepIndex > 0) goTo(stepIndex - 1);
    else if (draft === opened) router.back();
    else setIsLeaving(true);
  };

  // Android's own back button does the same as the one on screen.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  });

  const question = isLeaving && (
    <Confirm
      question={t('form.leaveTitle')}
      yes={t('form.leave')}
      no={t('form.stay')}
      onYes={() => router.back()}
      onNo={() => setIsLeaving(false)}
    />
  );
  const inPlaceOfForm = panel || question || null;

  return (
    // A new key starts each step from the top.
    <Screen key={`${stepIndex} ${inPlaceOfForm === null}`} title={title} hasTabs={false}>
      {inPlaceOfForm ?? (
        <>
          <AppText variant="strong">{t('form.step', { step: stepIndex + 1, total: steps.length })}</AppText>
          <Fields
            draft={draft}
            today={today}
            update={(change) => setDraft((current) => ({ ...current, ...change(current) }))}
            errorFor={errorFor}
            pick={pick}
            timesNote={timesNote}
          />
          {/* Repeats the first problem here, because its field may have scrolled off the screen. */}
          {shown.length > 0 && <Notice tone="alert" text={t(`problem.${shown[0]}`)} />}
          <View style={styles.actions}>
            {(isLast || canSaveAnytime) && <Button label={t('form.save')} onPress={() => void save()} />}
            {!isLast && <Button label={t('form.next')} kind={canSaveAnytime ? 'secondary' : 'primary'} onPress={next} />}
            <Button label={t(stepIndex === 0 ? 'form.cancel' : 'form.back')} kind="secondary" onPress={back} />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // The line keeps these apart from a chosen option, which looks similar.
  actions: { gap: spacing.medium, paddingTop: spacing.large, borderTopWidth: 2, borderTopColor: colors.teal },
});
