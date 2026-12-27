import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pickCreation, removeCreation, useCreation } from '../lib/customScene';
import { SCENES, type SceneId } from '../lib/scenes';
import { useSettings } from '../lib/settings';
import { useSchedule } from '../lib/useSchedule';
import { CityScene, sceneName } from '../ui/CityScene';
import { Icon } from '../ui/Icon';
import { BackBar, Button } from '../ui/kit';
import { H, W } from '../ui/sceneKit';
import { NIGHT, useColors } from '../ui/theme';

const COLUMNS = 3;
const GAP = 10;
const TILES: SceneId[] = ['custom', 'daily', ...SCENES];

export default function Scenery() {
  const c = useColors();
  const { settings, update, t } = useSettings();
  const { width } = useWindowDimensions();
  const { now, schedule } = useSchedule();
  const creation = useCreation();
  const [failed, setFailed] = useState(false);
  const page = Math.min(width, 640) - 32;
  const tile = (page - GAP * (COLUMNS - 1)) / COLUMNS;
  const big = Math.min(page, 300);
  const scene = { minute: Math.floor(now.getTime() / 60_000), times: schedule ? schedule.today : null, active: false, still: true };

  const add = async () => {
    setFailed(false);
    try { if (await pickCreation()) update({ scene: 'custom' }); } catch { setFailed(true); }
  };
  const choose = (id: SceneId) => (id === 'custom' && !creation ? add() : update({ scene: id }));

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={t('scenery')} />
      <FlatList
        data={TILES} keyExtractor={(id) => id} numColumns={COLUMNS} initialNumToRender={9} windowSize={5} maxToRenderPerBatch={6}
        extraData={[settings.scene, scene.minute, !!schedule, creation]}
        columnWrapperStyle={{ gap: GAP }} contentContainerStyle={[s.list, { width: page + 32 }]}
        ListHeaderComponent={(
          <View style={s.head}>
            <View style={[s.frame, { width: big, height: big * (H / W) }]}><CityScene {...scene} scale={big / W} /></View>
            <Text style={[s.name, { color: c.ink }]}>{sceneName(settings.scene, settings.lang)}</Text>
            <View style={s.actions}>
              <Button label={t('shareOrWallpaper')} onPress={() => router.push('/share')} />
              <Button kind="plain" label={t(creation ? 'changeCreation' : 'addCreation')} onPress={add} />
              {creation && <Button kind="plain" label={t('removeCreation')} onPress={() => { removeCreation(); if (settings.scene === 'custom') update({ scene: 'algiers' }); }} />}
              {failed && <Text style={[s.note, { color: c.danger }]}>{t('creationFailed')}</Text>}
              <Text style={[s.note, { color: c.soft }]}>{t('creationHelp')}</Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => {
          const on = item === settings.scene;
          const empty = item === 'custom' && !creation;
          const label = sceneName(item, settings.lang);
          return (
            <Pressable accessibilityRole="radio" aria-checked={on} accessibilityLabel={label} onPress={() => choose(item)} style={{ width: tile, marginBottom: 14 }}>
              <View style={[s.frame, s.center, { width: tile, height: tile * (H / W), borderWidth: on ? 3 : 0, borderColor: c.accent }]}>
                {empty ? <Icon name="add" color="#FFE9B8" size={40} /> : <CityScene {...scene} scene={item} scale={tile / W} />}
              </View>
              <Text numberOfLines={2} style={[s.label, { color: on ? c.accent : c.ink, fontWeight: on ? '700' : '400' }]}>{label}</Text>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  list: { padding: 16, alignSelf: 'center' },
  head: { alignItems: 'center', gap: 12, paddingBottom: 20 },
  frame: { borderRadius: 14, overflow: 'hidden', backgroundColor: NIGHT[0] },
  center: { alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 20, fontWeight: '600' },
  actions: { alignSelf: 'stretch', gap: 10 },
  note: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  label: { fontSize: 14, lineHeight: 19, textAlign: 'center', marginTop: 6 },
});
