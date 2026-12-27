import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export type Picture = string;
export const makePicture = (view: RefObject<HostInstance | null>, width: number, height: number): Promise<Picture> =>
  captureRef(view, { format: 'png', result: 'tmpfile', width, height, fileName: 'mon-ciel' });
export async function sharePicture(picture: Picture, _text: string) {
  await Sharing.shareAsync(picture, { mimeType: 'image/png', UTI: 'public.png' });
}
