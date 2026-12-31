import { Platform } from 'react-native';

import { useLanguage } from '@/i18n/language';
import { openPhoneSettings } from '@/services/notification-access';
import { useReminders } from '@/services/RemindersProvider';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Notice } from '../Notice';

/** What the phone allows. Coming back from the phone's settings updates it. */
export function ReminderStatus() {
  const { t } = useLanguage();
  const { access, allowNotifications, allowOnTimeAlarms } = useReminders();
  if (!access) return null;
  const { notifications, onTime } = access;
  return (
    <>
      <AppText variant="heading">{t('settings.reminders')}</AppText>
      <Notice
        tone={notifications ? 'info' : 'alert'}
        text={t(notifications ? 'settings.remindersOn' : 'notification.off')}
      />
      {notifications ? (
        <Button label={t('settings.openPhone')} kind="secondary" onPress={() => void openPhoneSettings()} />
      ) : (
        <Button label={t('notification.allow')} onPress={() => void allowNotifications()} />
      )}
      {Platform.OS === 'android' && (
        <>
          <Notice tone={onTime ? 'info' : 'alert'} text={t(onTime ? 'settings.onTime' : 'notification.late')} />
          {/* The phone opens its alarm page only while alarms are not allowed. */}
          {!onTime && <Button label={t('notification.allowAlarms')} onPress={() => void allowOnTimeAlarms()} />}
        </>
      )}
    </>
  );
}
