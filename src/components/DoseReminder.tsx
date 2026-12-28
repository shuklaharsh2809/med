import { useEffect, useMemo } from 'react';
import { AccessibilityInfo, Modal, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '@/data/settings-context';
import { canSnooze } from '@/engine/actions';
import { dueReminders } from '@/engine/announcements';
import { formatTime } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';
import { useAnnouncements } from '@/services/useAnnouncements';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

const keepOpen = () => {};

/** Covers the whole screen while a dose is due. Only the patient sees and hears it. */
export function DoseReminder() {
  const { t, language } = useLanguage();
  const { role, voiceOn } = useSettings().settings;
  const { doses, now, confirm, snooze } = useReminders();
  const reminders = useMemo(() => (role === 'patient' ? dueReminders(doses, now) : []), [role, doses, now]);
  useAnnouncements(reminders, { language, voiceOn });

  const [reminder] = reminders;
  const key = reminder?.key;
  const spoken = reminder && `${t('notification.title')}. ${reminder.dose.medicineName}`;
  useEffect(() => {
    if (key && spoken) AccessibilityInfo.announceForAccessibility(spoken);
  }, [key, spoken]);

  if (!reminder) return null;
  const { dose, kind } = reminder;
  const others = reminders.length - 1;
  return (
    // The back button does nothing: a reminder needs an answer.
    <Modal animationType="none" onRequestClose={keepOpen}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.content}>
            <Icon name="bell" color="ink" size={64} />
            <AppText variant="heading" style={styles.centred}>
              {t(kind === 'first' ? 'notification.title' : 'notification.repeatTitle')}
            </AppText>
            <AppText variant="time">{formatTime(dose.time)}</AppText>
            <AppText variant="time" style={styles.centred}>
              {dose.medicineName}
            </AppText>
            <AppText variant="heading" accessibilityRole="text" style={styles.centred}>
              {dose.doseText}
            </AppText>
            <AppText variant="strong" style={styles.centred}>
              {t(`food.${dose.food}`)}
            </AppText>
            {others > 0 && <AppText style={styles.centred}>{t('reminder.more', { count: others })}</AppText>}
          </ScrollView>
          <View style={styles.buttons}>
            <Button label={t('dose.markTaken')} icon="tick" onPress={() => confirm(dose.id)} />
            {canSnooze(dose, now) && (
              <Button label={t('dose.later')} icon="clock" kind="secondary" onPress={() => snooze(dose.id)} />
            )}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.amber },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.medium,
    padding: spacing.large,
  },
  centred: { textAlign: 'center' },
  buttons: { gap: spacing.medium, padding: spacing.large },
});
