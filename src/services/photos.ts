import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

const folder = () => new Directory(Paths.document, 'prescriptions');
const fileFor = (fileName: string) => new File(folder(), fileName);

/** The folder's place can change after an app update, so join it only when showing the photo. */
export const photoUri = (fileName: string) => fileFor(fileName).uri;

export type PhotoSource = 'camera' | 'library';

/** The name of the saved photo, null if the user went back, or 'cameraOff' without permission. */
export async function takePhoto(source: PhotoSource, now: number): Promise<{ fileName: string } | 'cameraOff' | null> {
  if (source === 'library') return keep(await ImagePicker.launchImageLibraryAsync({ quality: 0.8 }), now);
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) return 'cameraOff';
  return keep(await ImagePicker.launchCameraAsync({ quality: 0.8 }), now);
}

/** Android can close the app while the camera is open. This brings back the photo taken then. */
export async function takeLeftoverPhoto(now: number) {
  const result = await ImagePicker.getPendingResultAsync();
  return result && 'canceled' in result ? keep(result, now) : null;
}

/** Moves the photo out of temporary storage, so no second copy is left behind. */
async function keep(result: ImagePicker.ImagePickerResult, now: number) {
  if (result.canceled) return null;
  const [asset] = result.assets;
  const ending = /\.(\w+)$/.exec(asset.uri)?.[1] ?? 'jpg';
  const fileName = `${now}.${ending}`;
  folder().create({ idempotent: true, intermediates: true });
  await new File(asset.uri).move(fileFor(fileName));
  return { fileName };
}

export function deletePhoto(fileName: string) {
  const file = fileFor(fileName);
  if (file.exists) file.delete();
}

/** Also clears the picker's own temporary copies. */
export function deleteAllPhotos() {
  for (const directory of [folder(), new Directory(Paths.cache, 'ImagePicker')]) {
    if (directory.exists) directory.delete();
  }
}
