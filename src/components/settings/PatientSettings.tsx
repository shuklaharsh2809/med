import { useState } from 'react';

import { defaultSettings } from '@/data/settings';
import { useSettings } from '@/data/settings-context';
import { useLanguage } from '@/i18n/language';
import { useReminders } from '@/services/RemindersProvider';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Card } from '../Card';
import { Confirm } from '../Confirm';
import { OptionButtons } from '../OptionButtons';

/** Only the patient may change what is shared, or delete everything. */
export function PatientSettings() {
  const { t } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const { patients, share, deleteData } = useReminders();
  const [isAsking, setIsAsking] = useState(false);
  if (settings.role !== 'patient') return null;

  // Leaves this screen, because the app shows Welcome until setup is done again.
  const deleteAll = async () => {
    if (await deleteData()) updateSettings(defaultSettings);
  };

  return (
    <>
      <OptionButtons
        title={t('settings.sharing')}
        value={patients.some((patient) => patient.familyPermission) ? 'on' : 'off'}
        onChange={(value) => void share(value === 'on')}
        options={[
          { value: 'on', label: t('common.on') },
          { value: 'off', label: t('common.off') },
        ]}
      />
      <AppText>{t('settings.sharingHelp')}</AppText>
      {isAsking ? (
        <Card tone="alert">
          <Confirm
            question={t('settings.deleteTitle')}
            details={t('settings.deleteBody')}
            yes={t('settings.delete')}
            no={t('form.cancel')}
            onYes={() => void deleteAll()}
            onNo={() => setIsAsking(false)}
          />
        </Card>
      ) : (
        <Button label={t('settings.delete')} icon="delete" kind="alert" onPress={() => setIsAsking(true)} />
      )}
    </>
  );
}
