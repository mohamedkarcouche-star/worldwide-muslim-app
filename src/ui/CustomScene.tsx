import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Image, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Creation } from '../lib/customScene';
import { FILL, H, LAYER, PalaceArch, useScene, W, type SceneProps } from './sceneKit';

/** La création de l'utilisateur, dans le cadre du palais ; elle s'assombrit la nuit comme les autres décors. */
export function CustomScene({ creation, minute, times }: SceneProps & { creation: Creation }) {
  const { colors: k, lights } = useScene(minute, times);
  return (
    <View style={FILL} aria-hidden>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Image href={creation.uri} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
      </Svg>
      <Svg {...LAYER}>
        <Defs><LinearGradient id="veil" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0B0A2A" stopOpacity={0} /><Stop offset="0.45" stopColor="#0B0A2A" stopOpacity={0.62} /><Stop offset="1" stopColor="#0B0A2A" stopOpacity={0.85} /></LinearGradient></Defs>
        <Rect width={W} height={H} fill={k.zenith} opacity={lights * 0.34} />
        <Rect y={350} width={W} height={H - 350} fill="url(#veil)" />
      </Svg>
      <PalaceArch />
    </View>
  );
}
