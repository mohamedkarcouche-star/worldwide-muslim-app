import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isSafeLink, MAX_TEXT, publishUrl, REPO, textFor, type Announcement } from '../lib/announcement';
import { loadAnnouncement } from '../lib/useAnnouncement';
import { BackBar, Button } from '../ui/kit';
import { useColors } from '../ui/theme';

const DAYS = [1, 3, 7, 30];
const FIELDS = [['fr', 'Message en français'], ['en', 'En anglais (facultatif)'], ['ar', 'En arabe (facultatif)']] as const;

/** Espace du propriétaire, en français seulement. L'ouvrir ne donne aucun pouvoir : GitHub vérifie l'identité au moment de publier. */
export default function AdminScreen() {
  const c = useColors();
  const [text, setText] = useState<Record<string, string>>({});
  const [link, setLink] = useState('');
  const [days, setDays] = useState(3);
  const [current, setCurrent] = useState<Announcement | null | 'loading' | 'failed'>('loading');
  const refresh = () => { setCurrent('loading'); loadAnnouncement().then(setCurrent, () => setCurrent('failed')); };
  useEffect(refresh, []);

  const filled = Object.fromEntries(Object.entries(text).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  const badLink = !!link.trim() && !isSafeLink(link.trim());
  const ready = !!filled.fr && !badLink;
  const until = new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  const publish = () => { if (ready) Linking.openURL(publishUrl({ text: filled, until, ...(link.trim() ? { link: link.trim() } : {}) })); };
  const input = [s.input, { color: c.ink, borderColor: c.line, backgroundColor: c.card }];
  const shown = current && typeof current === 'object' ? current : null;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title="Administration" />
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <Text style={[s.text, { color: c.soft }]}>Réservé au propriétaire. GitHub vérifie votre compte à la publication : personne d'autre ne peut publier.</Text>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.title, { color: c.ink }]}>Message en ligne</Text>
          <Text style={[s.text, { color: c.ink }]}>
            {current === 'loading' ? 'Lecture…' : current === 'failed' ? 'Lecture impossible. Vérifiez votre connexion.' : shown ? `${textFor(shown, 'fr')}\n(jusqu'au ${shown.until.split('-').reverse().join('/')})` : 'Aucun message.'}
          </Text>
          <Button kind="plain" label="Actualiser" onPress={refresh} />
          {shown && <Button kind="plain" label="Retirer ce message" onPress={() => Linking.openURL(publishUrl({ clear: true }))} />}
        </View>
        <Text style={[s.title, { color: c.ink }]}>Nouveau message</Text>
        {FIELDS.map(([lang, label]) => (
          <View key={lang} style={{ gap: 4 }}>
            <Text style={[s.label, { color: c.soft }]}>{label}</Text>
            <TextInput multiline maxLength={MAX_TEXT} accessibilityLabel={label} value={text[lang] ?? ''} onChangeText={(v) => setText({ ...text, [lang]: v })}
              style={[input, { minHeight: 84, textAlignVertical: 'top', textAlign: lang === 'ar' ? 'right' : 'left' }]} />
          </View>
        ))}
        <View style={{ gap: 4 }}>
          <Text style={[s.label, { color: badLink ? c.danger : c.soft }]}>{badLink ? 'Le lien doit commencer par https://' : 'Lien https (facultatif)'}</Text>
          <TextInput accessibilityLabel="Lien" value={link} onChangeText={setLink} autoCapitalize="none" autoCorrect={false} inputMode="url" style={input} />
        </View>
        <View style={s.chips}>
          {DAYS.map((d) => (
            <Pressable key={d} accessibilityRole="radio" aria-checked={d === days} onPress={() => setDays(d)} style={[s.chip, { borderColor: d === days ? c.accent : c.line, backgroundColor: d === days ? c.glow : 'transparent' }]}>
              <Text style={{ fontSize: 15, color: d === days ? c.accent : c.ink }}>{d === 1 ? '1 jour' : `${d} jours`}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ opacity: ready ? 1 : 0.5 }}><Button label="Publier" onPress={publish} /></View>
        <Text style={[s.text, { color: c.soft }]}>GitHub s'ouvre avec le message déjà écrit : touchez le bouton vert pour confirmer. Le message arrive dans les apps en 5 à 10 minutes.</Text>
        <Text style={[s.title, { color: c.ink }]}>Sécurité</Text>
        <Button kind="plain" label="Double vérification de mon compte" onPress={() => Linking.openURL('https://github.com/settings/security')} />
        <Button kind="plain" label="Qui a accès à l'app" onPress={() => Linking.openURL(`https://github.com/${REPO}/settings/access`)} />
        <Button kind="plain" label="Historique des modifications" onPress={() => Linking.openURL(`https://github.com/${REPO}/activity`)} />
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { padding: 16, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  card: { borderRadius: 24, padding: 18, gap: 10 },
  title: { fontSize: 18, lineHeight: 26, fontWeight: '600' },
  text: { fontSize: 15, lineHeight: 22 },
  label: { fontSize: 14, lineHeight: 20 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', borderWidth: 1, borderRadius: 22, paddingHorizontal: 14 },
});
