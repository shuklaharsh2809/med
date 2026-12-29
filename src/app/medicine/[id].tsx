import { Redirect, useLocalSearchParams } from 'expo-router';

import { MedicineForm } from '@/components/medicine-form/MedicineForm';
import { Screen } from '@/components/Screen';
import { SharedWithFamily } from '@/components/SharedWithFamily';
import { toDateKey } from '@/engine/dates';
import { wasTakenToday } from '@/engine/doses';
import { draftOf, emptyDraft } from '@/engine/medicine-draft';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

/** `/medicine/new` adds a medicine. Any other ID edits that one. */
export default function MedicineScreen() {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { medicines, doses, now, access, addMedicine, editMedicine } = useReminders();
  if (access === null) return null;

  const isNew = id === 'new';
  const medicine = medicines.find((item) => item.id === id);
  if (!isNew && !medicine) return <Redirect href="/medicines" />;

  const today = toDateKey(now);
  return (
    <SharedWithFamily whenOff={(notice) => <Screen title={t('tab.medicines')}>{notice}</Screen>}>
      <MedicineForm
        title={t(isNew ? 'medicine.add' : 'medicine.editTitle')}
        initial={medicine ? draftOf(medicine) : emptyDraft(today)}
        today={today}
        canSaveAnytime={!isNew}
        timesNote={wasTakenToday(id, doses, now) ? t('medicine.timesNote') : undefined}
        onSave={(opened, draft) => (isNew ? addMedicine(draft) : editMedicine(id, opened, draft))}
      />
    </SharedWithFamily>
  );
}
