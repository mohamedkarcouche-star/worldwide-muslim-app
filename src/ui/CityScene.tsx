import type { StringKey } from '../lib/i18n';
import { useSettings, type SceneId } from '../lib/settings';
import { Algiers } from './Algiers';
import { Madinah } from './Madinah';
import type { SceneProps } from './sceneKit';

export const SCENES: Record<SceneId, { label: StringKey; View: typeof Algiers }> = {
  algiers: { label: 'sceneAlgiers', View: Algiers },
  madinah: { label: 'sceneMadinah', View: Madinah },
};
/** Le décor choisi dans les réglages. */
export function CityScene(props: SceneProps) {
  const { settings } = useSettings();
  const { View } = SCENES[settings.scene] ?? SCENES.algiers;
  return <View {...props} />;
}
