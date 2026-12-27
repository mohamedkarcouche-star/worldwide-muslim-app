import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { QR_PATH, QR_SIZE } from '../lib/link';

export function QrCode({ size }: { size: number }) {
  const m = 3; // marge blanche nécessaire à la lecture
  const n = QR_SIZE + 2 * m;
  return (
    <View style={{ width: size, height: size }} accessibilityLabel="QR code"><Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
      <Rect width={n} height={n} rx={2} fill="#fff" /><Path d={QR_PATH} transform={`translate(${m} ${m})`} fill="#1A1240" />
    </Svg></View>
  );
}
