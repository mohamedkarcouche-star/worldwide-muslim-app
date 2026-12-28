import type { FeastId } from './hijri';
import type { UiLang } from './i18n';

export const HIJRI_MONTHS: Record<UiLang, string[]> = {
  fr: ['Mouharram', 'Safar', 'Rabi al-awwal', 'Rabi ath-thani', 'Joumada al-oula', 'Joumada ath-thania', 'Rajab', 'Chaabane', 'Ramadan', 'Chawwal', 'Dhou al-qi‘da', 'Dhou al-hijja'],
  en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'],
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
  es: ['Muharram', 'Safar', 'Rabi al-awwal', 'Rabi al-thani', 'Yumada al-ula', 'Yumada al-ajira', 'Rayab', 'Shaabán', 'Ramadán', 'Shawwal', 'Dhul-qada', 'Dhul-hiyya'],
  tr: ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'],
  id: ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'],
};
export const FEAST_NAMES: Record<UiLang, Record<FeastId, string>> = {
  fr: { newYear: 'Nouvel an hégirien', ashura: 'Achoura', mawlid: 'Mawlid (naissance du Prophète ﷺ)', isra: 'Al-Isra wal-Miraj', midShaban: 'Mi-Chaabane', ramadan: 'Début du Ramadan', qadr: '27e nuit de Ramadan', fitr: 'Aïd al-Fitr', arafah: 'Jour d’Arafat', adha: 'Aïd al-Adha' },
  en: { newYear: 'Islamic New Year', ashura: 'Ashura', mawlid: 'Mawlid (birth of the Prophet ﷺ)', isra: 'Al-Isra wal-Miraj', midShaban: 'Mid-Shaban', ramadan: 'Start of Ramadan', qadr: '27th night of Ramadan', fitr: 'Eid al-Fitr', arafah: 'Day of Arafah', adha: 'Eid al-Adha' },
  ar: { newYear: 'رأس السنة الهجرية', ashura: 'عاشوراء', mawlid: 'المولد النبوي الشريف ﷺ', isra: 'الإسراء والمعراج', midShaban: 'نصف شعبان', ramadan: 'بداية رمضان', qadr: 'ليلة السابع والعشرين من رمضان', fitr: 'عيد الفطر', arafah: 'يوم عرفة', adha: 'عيد الأضحى' },
  es: { newYear: 'Año nuevo islámico', ashura: 'Ashura', mawlid: 'Mawlid (nacimiento del Profeta ﷺ)', isra: 'Al-Isra wal-Miraj', midShaban: 'Mitad de Shaabán', ramadan: 'Inicio de Ramadán', qadr: 'Noche 27 de Ramadán', fitr: 'Eid al-Fitr', arafah: 'Día de Arafat', adha: 'Eid al-Adha' },
  tr: { newYear: 'Hicri yılbaşı', ashura: 'Aşure Günü', mawlid: 'Mevlid (Peygamberimizin ﷺ doğumu)', isra: 'Miraç', midShaban: 'Berat', ramadan: 'Ramazan başlangıcı', qadr: 'Ramazanın 27. gecesi', fitr: 'Ramazan Bayramı', arafah: 'Arefe günü', adha: 'Kurban Bayramı' },
  id: { newYear: 'Tahun Baru Hijriah', ashura: 'Asyura', mawlid: 'Maulid Nabi ﷺ', isra: 'Isra Mikraj', midShaban: 'Nisfu Syakban', ramadan: 'Awal Ramadan', qadr: 'Malam ke-27 Ramadan', fitr: 'Idulfitri', arafah: 'Hari Arafah', adha: 'Iduladha' },
};
const locale = (lang: UiLang) => (lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : lang);
/** Date civile écrite dans la langue de l'app ; `day` est compté en temps universel. */
export const civil = (day: number, lang: UiLang, parts: Intl.DateTimeFormatOptions) =>
  new Date(day * 86_400_000).toLocaleDateString(locale(lang), { ...parts, timeZone: 'UTC' });
