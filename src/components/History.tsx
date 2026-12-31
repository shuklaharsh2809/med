import { useState } from 'react';

import { countWeek, groupByDay } from '@/engine/history';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';
import { useHistory } from '@/services/useHistory';

import { AppText } from './AppText';
import { Button } from './Button';
import { HistoryDayCard } from './HistoryDayCard';
import { Notice } from './Notice';
import { WeekChart } from './WeekChart';

const FIRST_DAYS = 7;

export function History() {
  const { t } = useLanguage();
  const { now } = useReminders();
  const history = useHistory();
  const [showsAll, setShowsAll] = useState(false);
  if (history === null) return null;
  if (history === 'failed') return <Notice tone="alert" text={t('history.failed')} />;

  const days = groupByDay(history, now);
  if (days.length === 0) return <AppText>{t('history.empty')}</AppText>;
  const shown = showsAll ? days : days.slice(0, FIRST_DAYS);
  return (
    <>
      <WeekChart week={countWeek(history, now)} />
      {shown.map((day) => (
        <HistoryDayCard key={day.date} day={day} now={now} />
      ))}
      {shown.length < days.length && (
        <Button label={t('history.older')} kind="secondary" onPress={() => setShowsAll(true)} />
      )}
    </>
  );
}
