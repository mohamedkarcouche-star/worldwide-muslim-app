import type { Ref } from 'react';
import { View, type HostInstance } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { PrayerName } from '../lib/prayer';
import { CityScene } from './CityScene';
import { H, range, star8, W } from './sceneKit';
import { GOLD, NIGHT } from './theme';

export const WALLPAPER = { width: 1290, height: 2796 };
const TALL = (360 * WALLPAPER.height) / WALLPAPER.width;
const TOP = 226; // place de l'horloge du téléphone
const STARS = range(46).map((i) => ({ x: (i * 75.4877666 * 3.6) % 360, y: (i * 56.9840291 * 2.2) % TOP, r: 0.5 + ((i * 7) % 5) * 0.22 }));

/** Fond d'écran de téléphone, sans texte : le décor sous un ciel libre pour l'horloge. */
export function WallpaperCard({ ref, width, minute, times }: { ref: Ref<HostInstance>; width: number; minute: number; times: Record<PrayerName, Date> }) {
  const k = width / 360;
  const scene = width * (H / W);
  return (
    <View ref={ref} collapsable={false} style={{ width, height: TALL * k, backgroundColor: NIGHT[0], overflow: 'hidden' }}>
      <View style={{ width, height: TOP * k }}>
        <Svg width={width} height={TOP * k} viewBox={`0 0 360 ${TOP}`}>
          {STARS.map((st, i) => <Circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#fff" opacity={0.45} />)}
          <Path d={star8(180, TOP - 22, 9) + star8(152, TOP - 22, 4) + star8(208, TOP - 22, 4)} fill={NIGHT[1]} stroke={GOLD} strokeWidth={1} />
        </Svg>
      </View>
      <View style={{ width, height: scene, overflow: 'hidden' }}><CityScene minute={minute} times={times} active={false} scale={width / W} still /></View>
      <View style={{ height: 1.5 * k, backgroundColor: GOLD }} />
    </View>
  );
}
