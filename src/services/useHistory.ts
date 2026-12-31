import { useEffect, useState } from 'react';

import { listDoses } from '@/data/doses';
import { useDatabase } from '@/data/StorageProvider';
import { addDays, toDateKey } from '@/engine/dates';
import { HISTORY_DAYS } from '@/engine/history';
import type { Dose } from '@/engine/types';

import { useReminders } from './RemindersProvider';

/** Null while loading. Reads again whenever a dose changes. */
export function useHistory(): Dose[] | 'failed' | null {
  const database = useDatabase();
  const { doses, now } = useReminders();
  const [history, setHistory] = useState<Dose[] | 'failed' | null>(null);

  useEffect(() => {
    if (now === 0) return;
    let isOld = false;
    const today = toDateKey(now);
    listDoses(database, addDays(today, 1 - HISTORY_DAYS), today)
      .catch((error: unknown) => {
        console.error('Could not read the history', error);
        return 'failed' as const;
      })
      .then((result) => {
        if (!isOld) setHistory(result);
      });
    return () => {
      isOld = true;
    };
  }, [database, doses, now]);

  return history;
}
