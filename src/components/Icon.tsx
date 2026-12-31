import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, type ColorName } from '@/theme/colors';
import { useTextSize } from '@/theme/text-size';

const symbols = {
  clock: { ios: 'clock.fill', android: 'schedule' },
  bell: { ios: 'bell.fill', android: 'notifications' },
  tick: { ios: 'checkmark.circle.fill', android: 'check_circle' },
  alert: { ios: 'exclamationmark.circle.fill', android: 'error' },
  medicine: { ios: 'pills.fill', android: 'medication' },
  family: { ios: 'person.2.fill', android: 'group' },
  refill: { ios: 'shippingbox.fill', android: 'local_shipping' },
  more: { ios: 'line.3.horizontal', android: 'menu' },
  add: { ios: 'plus.circle.fill', android: 'add_circle' },
  remove: { ios: 'minus.circle.fill', android: 'do_not_disturb_on' },
  edit: { ios: 'pencil', android: 'edit' },
  calendar: { ios: 'calendar', android: 'calendar_month' },
  back: { ios: 'chevron.left', android: 'arrow_back' },
  camera: { ios: 'camera.fill', android: 'photo_camera' },
  photo: { ios: 'photo.fill', android: 'photo_library' },
  prescription: { ios: 'doc.text.fill', android: 'description' },
  history: { ios: 'clock.arrow.circlepath', android: 'history' },
  plans: { ios: 'star.fill', android: 'star' },
  settings: { ios: 'gearshape.fill', android: 'settings' },
  voice: { ios: 'speaker.wave.2.fill', android: 'volume_up' },
  delete: { ios: 'trash.fill', android: 'delete' },
  info: { ios: 'info.circle.fill', android: 'info' },
} satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof symbols;

type Props = { name: IconName; color: ColorName; size?: number };

/** Hidden from screen readers because a word always appears beside it. */
export function Icon({ name, color, size = 26 }: Props) {
  const { scale } = useTextSize();
  const { fontScale } = useWindowDimensions();
  // Android draws symbols as text, which already follows the phone's font size setting.
  const points = size * scale * (Platform.OS === 'ios' ? fontScale : 1);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SymbolView
        name={symbols[name]}
        size={points}
        tintColor={colors[color]}
        style={Platform.OS === 'android' && [styles.fitSymbol, { minWidth: points, minHeight: points }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Without this the box keeps its size while the symbol grows, and cuts it off.
  fitSymbol: { width: 'auto', height: 'auto' },
});
