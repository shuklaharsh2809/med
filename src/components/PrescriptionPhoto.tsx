import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { toDateKey } from '@/engine/dates';
import { formatDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { photoUri } from '@/services/photos';
import { usePrescriptions } from '@/services/usePrescriptions';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/sizes';

import { Button } from './Button';
import { Confirm } from './Confirm';
import { Notice } from './Notice';

/** The whole photo, as large as the phone allows. */
export function PrescriptionPhoto({ id }: { id: string }) {
  const { t } = useLanguage();
  const { prescriptions, problem, remove } = usePrescriptions();
  const [isAsking, setIsAsking] = useState(false);
  const [isBroken, setIsBroken] = useState(false);
  const prescription = prescriptions?.find((item) => item.id === id);
  if (!prescription) return null;

  const date = formatDate(toDateKey(prescription.addedAt));
  const deleteIt = async () => {
    if (await remove(prescription)) router.back();
  };
  return (
    <SafeAreaView style={styles.screen}>
      {isBroken ? (
        <View style={styles.photo}>
          <Notice tone="alert" text={t('prescriptions.notShown')} />
        </View>
      ) : (
        <Image
          accessible
          accessibilityLabel={t('prescriptions.photo', { date })}
          source={{ uri: photoUri(prescription.fileUri) }}
          resizeMode="contain"
          onError={() => setIsBroken(true)}
          style={styles.photo}
        />
      )}
      {problem && <Notice tone="alert" text={t(problem)} />}
      {isAsking ? (
        <Confirm
          question={t('prescriptions.deleteTitle')}
          details={t('prescriptions.deleteBody')}
          yes={t('prescriptions.delete')}
          no={t('form.cancel')}
          onYes={() => void deleteIt()}
          onNo={() => setIsAsking(false)}
        />
      ) : (
        <>
          <Button label={t('form.back')} icon="back" onPress={() => router.back()} />
          <Button
            label={t('prescriptions.delete')}
            icon="delete"
            kind="secondary"
            onPress={() => setIsAsking(true)}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: spacing.medium, padding: spacing.large, backgroundColor: colors.bg },
  photo: { flex: 1, width: '100%' },
});
