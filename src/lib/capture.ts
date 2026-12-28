import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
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

export async function makeJpeg(view: RefObject<HostInstance | null>, width: number, height: number) {
  const data = atob(await captureRef(view, { format: 'jpg', quality: 0.88, result: 'base64', width, height }));
  return Uint8Array.from(data, (ch) => ch.charCodeAt(0));
}
export const canPrint = true;
export type Pdf = string;
export async function makePdfFile(bytes: Uint8Array<ArrayBuffer>, name: string): Promise<Pdf> {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(bytes);
  return file.uri;
}
export const sharePdf = (pdf: Pdf) => Sharing.shareAsync(pdf, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
export const printPdf = (pdf: Pdf) => Print.printAsync({ uri: pdf });
