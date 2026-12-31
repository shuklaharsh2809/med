import { StyleSheet, View } from 'react-native';

import { useSettings } from '@/data/settings-context';
import { canUndo } from '@/engine/actions';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

/** Sits above the tabs for 10 seconds after a dose is confirmed, whichever tab is open. */
export function UndoBar() {
  const { t } = useLanguage();
  const { role } = useSettings().settings;
  const { doses, now, undo } = useReminders();
  if (role !== 'patient') return null;
  return doses
    .filter((dose) => canUndo(dose, now))
    .map((dose) => (
      <View key={dose.id} style={styles.bar}>
        <View style={styles.message} accessibilityLiveRegion="polite">
          <Icon name="tick" color="teal" />
          <AppText variant="strong" color="tealDark" style={styles.text}>
            {t('dose.confirmed', { medicine: dose.medicineName })}
          </AppText>
        </View>
        <Button label={t('dose.undo')} kind="secondary" onPress={() => undo(dose.id)} />
      </View>
    ));
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.medium,
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.small,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.teal,
  },
  // At very large text the button moves below, instead of squeezing the medicine name.
  message: {
    minWidth: '60%',
    flexGrow: 1,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  text: { flexShrink: 1 },
});
