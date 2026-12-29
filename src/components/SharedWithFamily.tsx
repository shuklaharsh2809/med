import type { ReactNode } from 'react';

import { useSettings } from '@/data/settings-context';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

import { Notice } from './Notice';

/** Wrap anything about doses or medicines. Family sees it only while the patient allows it. */
export function SharedWithFamily({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const { role } = useSettings().settings;
  const { patients } = useReminders();
  if (role === 'family' && !patients.some((patient) => patient.familyPermission)) {
    return <Notice text={t('family.sharingOff')} />;
  }
  return children;
}
