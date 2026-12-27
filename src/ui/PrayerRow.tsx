import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ALERT_PRAYERS, ALERT_SOUNDS, type AlertSound } from '../lib/alerts';
import { ALERT_LABEL } from '../lib/i18n';
import * as notifier from '../lib/notifier';
import type { PrayerName } from '../lib/prayer';
import { useSettings } from '../lib/settings';
import { Icon } from './Icon';
import { Button } from './kit';
import { Lantern } from './ornaments';
import { DISPLAY, useColors } from './theme';

/** Une prière et son horaire. Un toucher ouvre le choix de son alerte. */
export function PrayerRow({ prayer, time, next, open, onToggle }: { prayer: PrayerName; time: string; next: boolean; open: boolean; onToggle: () => void }) {
  const c = useColors();
  const { settings, update, t, rtl } = useSettings();
  const [denied, setDenied] = useState(false);
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;
  const sound = settings.alerts[prayer] ?? 'off';
  const color = next ? c.accent : prayer === 'sunrise' ? c.soft : c.ink;
  const line = (
    <>
      <Lantern width={24} lit={next} line={next ? c.accent : c.soft} />
      <Text style={[s.name, align, { color, fontFamily: next ? DISPLAY : undefined }]}>{t(prayer)}</Text>
      {sound !== 'off' && <Text numberOfLines={1} style={[s.sound, { color: c.accent }]}>{t(SHORT[sound])}</Text>}
      {prayer !== 'sunrise' && <Icon name="bell" size={19} color={sound === 'off' ? c.soft : c.accent} fill={sound !== 'off'} />}
      <Text style={[s.time, { color, fontWeight: next ? '700' : '500' }]}>{time}</Text>
    </>
  );
  // Le lever du soleil n'est pas une prière : pas d'alerte.
  if (prayer === 'sunrise') return <View accessible style={[s.row, row, next && { backgroundColor: c.glow }]}>{line}</View>;

  const choose = async (value: AlertSound) => {
    const ok = value === 'off' || await notifier.askPermission().catch(() => false);
    setDenied(!ok);
    if (ok) update({ alerts: { ...settings.alerts, [prayer]: value } });
  };
  return (
    <View style={[{ borderRadius: 18 }, open && { borderWidth: 1, borderColor: c.accent }]}>
      <Pressable accessibilityRole="button" aria-expanded={open} accessibilityLabel={`${t(prayer)}, ${time}, ${t(ALERT_LABEL[sound])}`} onPress={onToggle}
        style={({ pressed }) => [s.row, row, next && { backgroundColor: c.glow }, pressed && { opacity: 0.7 }]}>
        {line}
      </Pressable>
      {open && (
        <View style={s.panel}>
          {ALERT_SOUNDS.map((k) => (
            <Pressable key={k} accessibilityRole="radio" aria-checked={k === sound} onPress={() => choose(k)}
              style={[s.option, row, { borderColor: k === sound ? c.accent : c.line, backgroundColor: k === sound ? c.glow : 'transparent' }]}>
              <Text style={[align, { flex: 1, fontSize: 16, color: k === sound ? c.accent : c.ink, fontWeight: k === sound ? '700' : '400' }]}>{t(ALERT_LABEL[k])}</Text>
              {k === sound && <Icon name="check" color={c.accent} size={20} />}
            </Pressable>
          ))}
          {denied && <Text accessibilityRole="alert" style={[s.help, align, { color: c.danger }]}>{t('alertDenied')}</Text>}
          {sound !== 'off' && <Button label={t('alertTest')} onPress={() => notifier.test(sound, t('alertTime', { p: t(prayer) }), t('alerts'))} />}
          <Button kind="plain" label={t('applyAll')} onPress={() => update({ alerts: Object.fromEntries(ALERT_PRAYERS.map((p) => [p, sound])) })} />
          {sound !== 'off' && <Text style={[s.help, align, { color: c.soft }]}>{t(notifier.RINGS_WHEN_CLOSED ? 'alertAppHelp' : 'alertWebHelp')}</Text>}
        </View>
      )}
    </View>
  );
}
const SHORT = { beep: 'alertBeep', makkah: 'shortMakkah', madinah: 'shortMadinah' } as const;

const s = StyleSheet.create({
  row: { gap: 12, alignItems: 'center', minHeight: 54, borderRadius: 18, paddingHorizontal: 14 },
  name: { flex: 1, fontSize: 18, lineHeight: 28 },
  sound: { fontSize: 13 },
  time: { fontSize: 19, fontVariant: ['tabular-nums'] },
  panel: { padding: 12, gap: 10 },
  option: { minHeight: 48, borderWidth: 1, borderRadius: 24, alignItems: 'center', paddingHorizontal: 18 },
  help: { fontSize: 14, lineHeight: 20 },
});
