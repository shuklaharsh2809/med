import { useRef, useState } from 'react';

import { parseAmount } from '@/engine/stock';
import { useLanguage } from '@/i18n/language';

import { Button } from './Button';
import { TextField } from './Field';

type Props = { onSave: (received: string) => Promise<void>; onCancel: () => void };

/** Asks how much arrived. The amount is added to what is already there. */
export function StockForm({ onSave, onCancel }: Props) {
  const { t } = useLanguage();
  const [received, setReceived] = useState('');
  const [showError, setShowError] = useState(false);
  const isSaving = useRef(false);
  const isValid = Boolean(parseAmount(received));

  const save = async () => {
    setShowError(!isValid);
    // A double tap must not add the stock twice.
    if (!isValid || isSaving.current) return;
    isSaving.current = true;
    await onSave(received);
    isSaving.current = false;
  };

  return (
    <>
      <TextField
        label={t('refill.received')}
        help={t('refill.receivedHelp')}
        value={received}
        onChangeText={setReceived}
        keyboardType="decimal-pad"
        error={showError && !isValid ? t('problem.qtyPerDose') : null}
      />
      <Button label={t('form.save')} onPress={() => void save()} />
      <Button label={t('form.cancel')} kind="secondary" onPress={onCancel} />
    </>
  );
}
