import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { textFor } from '../lib/announcement';
import { useSettings } from '../lib/settings';
import { useAnnouncement } from '../lib/useAnnouncement';
import { Icon } from './Icon';
import { Button } from './kit';
import { useColors } from './theme';

/** Message de l'administrateur, en haut de l'accueil. */
export function NewsCard() {
  const c = useColors();
  const { settings, t, rtl } = useSettings();
  const { message, close } = useAnnouncement();
  if (!message) return null;
  const { link } = message;
  return (
    <View style={[s.card, { backgroundColor: c.glow }]}>
      <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'flex-start' }}>
        <Text style={[s.text, { color: c.ink, textAlign: rtl ? 'right' : 'left' }]}>{textFor(message, settings.lang)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t('closeMessage')} onPress={close} style={s.close}><Icon name="stop" color={c.soft} size={20} /></Pressable>
      </View>
      {link && <Button kind="plain" label={`${t('learnMore')} · ${/^https:\/\/([^/?#]+)/i.exec(link)![1]}`} onPress={() => Linking.openURL(link)} />}
    </View>
  );
}
const s = StyleSheet.create({
  card: { borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12, gap: 8 },
  text: { flex: 1, fontSize: 16, lineHeight: 24, paddingVertical: 10 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
