import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useSyncExternalStore } from 'react';

/** Photo ou dessin de l'utilisateur, utilisé comme décor. Il reste sur son téléphone. */
export interface Creation { uri: string; width: number; height: number }
const KEY = 'creation.v1';
const LONGEST = 1400;

let current: Creation | null = null;
const listeners = new Set<() => void>();
const set = (value: Creation | null) => { current = value; listeners.forEach((f) => f()); };
AsyncStorage.getItem(KEY).then((raw) => { if (raw && !current) set(JSON.parse(raw)); }).catch(() => {});

export const useCreation = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => current, () => null);

/** Ouvre la photothèque. Renvoie false si l'utilisateur n'a rien choisi. */
export async function pickCreation(): Promise<boolean> {
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  const asset = picked.canceled ? null : picked.assets[0];
  if (!asset) return false;
  // Réduite avant d'être gardée : la mémoire de l'app est comptée.
  const context = ImageManipulator.manipulate(asset.uri);
  const first = await context.renderAsync();
  const k = Math.min(1, LONGEST / Math.max(first.width, first.height));
  const image = k < 1 ? await context.resize({ width: Math.round(first.width * k), height: Math.round(first.height * k) }).renderAsync() : first;
  const saved = await image.saveAsync({ base64: true, compress: 0.72, format: SaveFormat.JPEG });
  if (!saved.base64) throw new Error('image');
  const uri = saved.base64.startsWith('data:') ? saved.base64 : `data:image/jpeg;base64,${saved.base64}`;
  const creation = { uri, width: saved.width, height: saved.height };
  await AsyncStorage.setItem(KEY, JSON.stringify(creation));
  set(creation);
  return true;
}
export async function removeCreation() {
  await AsyncStorage.removeItem(KEY);
  set(null);
}
