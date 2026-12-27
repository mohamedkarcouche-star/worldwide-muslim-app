import { useIsFocused } from 'expo-router';
import { Platform } from 'react-native';
import { useCreation } from '../lib/customScene';
import { translateKey, type UiLang } from '../lib/i18n';
import { sceneOfDay, type DrawnScene, type SceneId } from '../lib/scenes';
import { useSettings } from '../lib/settings';
import { Algiers } from './Algiers';
import { capitalName } from './cities/names';
import { CustomScene } from './CustomScene';
import { Madinah } from './Madinah';
import type { SceneProps } from './sceneKit';
import { Skyline } from './Skyline';

export function sceneName(scene: SceneId, lang: UiLang): string {
  if (scene === 'custom') return translateKey(lang, 'myCreation');
  if (scene === 'daily') return translateKey(lang, 'cityOfDay');
  if (scene === 'algiers') return translateKey(lang, 'sceneAlgiers');
  if (scene === 'madinah') return translateKey(lang, 'sceneMadinah');
  return capitalName(scene, lang);
}

/** Le décor choisi (ou `scene`, s'il est imposé). */
export function CityScene({ scene, ...props }: SceneProps & { scene?: SceneId }) {
  const { settings } = useSettings();
  const creation = useCreation();
  // Web : deux écrans superposés se partageraient leurs dégradés ; seul celui qu'on regarde dessine son décor.
  const focused = useIsFocused();
  if (Platform.OS === 'web' && !focused) return null;
  const wanted = scene ?? settings.scene;
  if (wanted === 'custom' && creation) return <CustomScene {...props} creation={creation} />;
  const drawn: DrawnScene = wanted === 'daily' ? sceneOfDay(props.minute) : wanted === 'custom' ? 'algiers' : wanted;
  if (drawn === 'algiers') return <Algiers {...props} />;
  if (drawn === 'madinah') return <Madinah {...props} />;
  return <Skyline {...props} id={drawn} />;
}
