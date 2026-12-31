import { router } from 'expo-router';
import { Image, StyleSheet } from 'react-native';

import { toDateKey } from '@/engine/dates';
import { formatDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language';
import { openPhoneSettings } from '@/services/notification-access';
import { photoUri } from '@/services/photos';
import { usePrescriptions } from '@/services/usePrescriptions';
import { radius } from '@/theme/sizes';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Notice } from './Notice';

export function Prescriptions() {
  const { t } = useLanguage();
  const { prescriptions, problem, add } = usePrescriptions();
  return (
    <>
      <Notice text={t('prescriptions.private')} />
      <Button label={t('prescriptions.camera')} icon="camera" onPress={() => void add('camera')} />
      <Button label={t('prescriptions.choose')} icon="photo" kind="secondary" onPress={() => void add('library')} />
      {problem && <Notice tone="alert" text={t(problem)} />}
      {problem === 'prescriptions.cameraOff' && (
        <Button label={t('settings.openPhone')} kind="secondary" onPress={() => void openPhoneSettings()} />
      )}
      {prescriptions?.length === 0 && <AppText>{t('prescriptions.empty')}</AppText>}
      {prescriptions?.map(({ id, fileUri, addedAt }) => {
        const date = formatDate(toDateKey(addedAt));
        const added = t('prescriptions.added', { date });
        return (
          <Card key={id}>
            <Image
              accessible
              accessibilityLabel={t('prescriptions.photo', { date })}
              source={{ uri: photoUri(fileUri) }}
              resizeMode="cover"
              style={styles.photo}
            />
            <AppText variant="strong">{added}</AppText>
            <Button
              label={t('prescriptions.open')}
              spokenLabel={`${t('prescriptions.open')}, ${added}`}
              kind="secondary"
              onPress={() => router.navigate({ pathname: '/prescription/[id]', params: { id } })}
            />
          </Card>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({ photo: { width: '100%', height: 180, borderRadius: radius.button } });
