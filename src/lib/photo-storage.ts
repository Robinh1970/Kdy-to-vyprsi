import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';

async function persistAsset(itemId: string, asset: ImagePicker.ImagePickerAsset): Promise<string> {
  if (Platform.OS === 'web') {
    return `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`;
  }

  const dir = new Directory(Paths.document, 'item-photos');
  if (!dir.exists) dir.create({ intermediates: true });

  const extension = asset.uri.split('.').pop()?.split('?')[0] || 'jpg';
  const destination = new File(dir, `${itemId}-${Date.now()}.${extension}`);
  await new File(asset.uri).copy(destination);
  return destination.uri;
}

export function deletePersistedPhoto(uri: string | undefined) {
  if (!uri || Platform.OS === 'web') return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Soubor už nemusí existovat – nevadí.
  }
}

/** Vyfotí účtenku fotoaparátem a trvale ji uloží. Vrátí undefined, pokud uživatel zruší nebo nepovolí přístup. */
export async function capturePhoto(itemId: string): Promise<string | undefined> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Přístup k fotoaparátu', 'Pro vyfocení účtenky povolte aplikaci přístup k fotoaparátu v nastavení.');
    return undefined;
  }

  const result = await ImagePicker.launchCameraAsync({ quality: 0.7, base64: Platform.OS === 'web' });
  if (result.canceled || !result.assets[0]) return undefined;

  return persistAsset(itemId, result.assets[0]);
}

/** Vybere fotku z galerie a trvale ji uloží. Vrátí undefined, pokud uživatel zruší nebo nepovolí přístup. */
export async function pickPhotoFromLibrary(itemId: string): Promise<string | undefined> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Přístup k fotogalerii', 'Pro výběr fotky povolte aplikaci přístup k fotogalerii v nastavení.');
    return undefined;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    base64: Platform.OS === 'web',
  });
  if (result.canceled || !result.assets[0]) return undefined;

  return persistAsset(itemId, result.assets[0]);
}
