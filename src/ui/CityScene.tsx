import { useIsFocused } from 'expo-router';
import { Platform } from 'react-native';
import { useCreation, type Creation } from '../lib/customScene';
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

function useDrawn(minute: number, scene?: SceneId): DrawnScene | Creation {
  const { settings } = useSettings();
  const creation = useCreation();
  const wanted = scene ?? settings.scene;
  if (wanted === 'daily') return sceneOfDay(minute);
  return wanted === 'custom' ? creation || 'algiers' : wanted;
}
/** Seule la baie d'Alger est animée ; les autres décors sont des images fixes. */
export const useAnimated = (minute: number) => useDrawn(minute) === 'algiers';

/** Le décor choisi (ou `scene`, s'il est imposé). */
export function CityScene({ scene, ...props }: SceneProps & { scene?: SceneId }) {
  const drawn = useDrawn(props.minute, scene);
  // Web : deux écrans superposés se partageraient leurs dégradés ; seul celui qu'on regarde dessine son décor.
  const focused = useIsFocused();
  if (Platform.OS === 'web' && !focused) return null;
  if (drawn === 'algiers') return <Algiers {...props} />;
  const fixed = { ...props, active: false, still: true };
  if (typeof drawn === 'object') return <CustomScene {...fixed} creation={drawn} />;
  if (drawn === 'madinah') return <Madinah {...fixed} />;
  return <Skyline {...fixed} id={drawn} />;
}
