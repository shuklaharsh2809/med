import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

import { Button } from './Button';
import { Notice } from './Notice';

/** Shows nothing when reminders are allowed and on time. */
export function ReminderAccessNotice() {
  const { t } = useLanguage();
  const { access, allowNotifications, allowOnTimeAlarms } = useReminders();
  if (!access) return null;
  if (!access.notifications) {
    return (
      <>
        <Notice tone="alert" text={t('notification.off')} />
        <Button label={t('notification.allow')} onPress={allowNotifications} />
      </>
    );
  }
  if (access.onTime) return null;
  return (
    <>
      <Notice tone="alert" text={t('notification.late')} />
      <Button label={t('notification.allowAlarms')} onPress={allowOnTimeAlarms} />
    </>
  );
}
