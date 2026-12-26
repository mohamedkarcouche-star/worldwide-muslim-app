const fr = {
  alerts: "Alertes de prière", alertOff: "Désactivées", alertBeep: "Bip", alertMakkah: "Adhan de La Mecque", alertMadinah: "Adhan de Médine", alertTime: "C'est l'heure : {p}", alertTest: "Faire un essai", alertWebHelp: "Version web : l'alerte sonne seulement quand l'application est ouverte à l'écran. Vérifiez que le téléphone n'est pas en silencieux.", alertAppHelp: "L'alerte sonne même si l'application est fermée. Ouvrez l'application au moins une fois tous les 10 jours pour renouveler les horaires.", alertDenied: "Notifications refusées. Autorisez-les dans les réglages du téléphone.", alertCredits: "Enregistrements :",
  tabTasbeeh: "Tasbeeh", listen: "Écouter", pause: "Pause", stop: "Arrêter", previous: "Verset précédent", next: "Verset suivant", playVerse: "Écouter le verset {n}", reciter: "Récitateur", reciterHelp: "L'écoute demande une connexion Internet.", audioError: "Lecture impossible. Vérifiez votre connexion, puis réessayez.", afterPrayer: "Après la prière", goal: "Objectif", free: "Libre", reset: "Remettre à zéro", undo: "Annuler un grain", tapToCount: "Touchez pour compter", rounds: "Séries terminées : {n}", complete: "Série terminée",
  enableCompass: "Activer la boussole", compassDenied: "Boussole refusée. Fermez puis rouvrez l'application et autorisez l'accès aux mouvements.",
  tabHadith: "Hadiths", searchHadith: "Mot, phrase ou numéro", hadiths: "{n} hadiths", results: "{n} résultats", noHadith: "Aucun hadith trouvé", hadithNo: "n° {n}", hadithNote: "Traduction indicative, parfois abrégée. En cas de doute, référez-vous au texte arabe et à une personne de science.", noTranslation: "Traduction non disponible pour ce hadith.", quranLanguage: "Traduction du Coran et des hadiths", translationHelp: "Les hadiths sont traduits en français et en anglais. Pour les autres langues, la traduction anglaise s’affiche.",
  tabPrayer: 'Prière', tabQuran: 'Coran', settings: 'Réglages', back: 'Retour',
  fajr: 'Fajr', sunrise: 'Lever du soleil', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
  nextIn: 'dans {t}', locating: 'Recherche de votre position…', accuracy: 'précision ± {m} m', lastKnown: 'dernière position connue',
  locationDenied: "La localisation n'est pas autorisée. Autorisez-la ou choisissez une ville.",
  locationFailed: 'Position introuvable. Vérifiez que le GPS est activé.', retry: 'Réessayer', chooseCity: 'Choisir une ville', openSettings: 'Ouvrir les réglages du téléphone',
  qibla: 'Qibla', qiblaFacing: 'Vous êtes face à la qibla', turnRight: 'Tournez de {d}° à droite', turnLeft: 'Tournez de {d}° à gauche',
  fromNorth: '{d}° depuis le nord', noCompass: 'Boussole indisponible sur cet appareil', calibrate: 'Boussole imprécise : faites un 8 avec le téléphone, loin du métal.',
  toMakkah: '{k} km de La Mecque', mosques: 'Mosquées à proximité', myPosition: 'Ma position (GPS)',
  search: 'Rechercher une sourate', resume: 'Reprendre la lecture', verses: '{n} versets', meccan: 'Mecquoise', medinan: 'Médinoise', noResult: 'Aucune sourate trouvée', showTranslation: 'Traduction',
  appLanguage: "Langue de l'application", location: 'Position', method: 'Méthode de calcul', auto: 'Automatique selon le pays', asrRule: "Calcul de l'Asr", standard: 'Standard (chaféite, malikite, hanbalite)', hanafi: 'Hanafite',
  methodHelp: 'Les horaires sont calculés. En cas d’écart, suivez ceux de votre mosquée ou changez de méthode.',
};
export type Strings = typeof fr;
export type StringKey = keyof Strings;
const en: Strings = {
  alerts: "Prayer alerts", alertOff: "Off", alertBeep: "Beep", alertMakkah: "Makkah adhan", alertMadinah: "Madinah adhan", alertTime: "It is time for {p}", alertTest: "Try it", alertWebHelp: "Web version: the alert only sounds while the app is open on screen. Check that the phone is not on silent.", alertAppHelp: "The alert sounds even when the app is closed. Open the app at least once every 10 days to renew the times.", alertDenied: "Notifications were denied. Allow them in the phone settings.", alertCredits: "Recordings:",
  tabTasbeeh: "Tasbeeh", listen: "Listen", pause: "Pause", stop: "Stop", previous: "Previous verse", next: "Next verse", playVerse: "Listen to verse {n}", reciter: "Reciter", reciterHelp: "Listening needs an internet connection.", audioError: "Cannot play. Check your connection, then try again.", afterPrayer: "After prayer", goal: "Goal", free: "Open", reset: "Reset", undo: "Undo one bead", tapToCount: "Tap to count", rounds: "Rounds completed: {n}", complete: "Round complete",
  enableCompass: "Turn on compass", compassDenied: "Compass access was denied. Close and reopen the app, then allow motion access.",
  tabHadith: "Hadith", searchHadith: "Word, phrase or number", hadiths: "{n} hadiths", results: "{n} results", noHadith: "No hadith found", hadithNo: "no. {n}", hadithNote: "Indicative translation, sometimes abridged. When in doubt, refer to the Arabic text and to a scholar.", noTranslation: "No translation available for this hadith.", quranLanguage: "Quran and hadith translation", translationHelp: "Hadiths are translated into French and English. For other languages, the English translation is shown.",
  tabPrayer: 'Prayer', tabQuran: 'Quran', settings: 'Settings', back: 'Back',
  fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
  nextIn: 'in {t}', locating: 'Finding your position…', accuracy: 'accurate to ± {m} m', lastKnown: 'last known position',
  locationDenied: 'Location is not allowed. Allow it or choose a city.',
  locationFailed: 'Position not found. Check that GPS is on.', retry: 'Try again', chooseCity: 'Choose a city', openSettings: 'Open phone settings',
  qibla: 'Qibla', qiblaFacing: 'You are facing the qibla', turnRight: 'Turn {d}° right', turnLeft: 'Turn {d}° left',
  fromNorth: '{d}° from north', noCompass: 'No compass on this device', calibrate: 'Compass is inaccurate: move the phone in a figure 8, away from metal.',
  toMakkah: '{k} km from Makkah', mosques: 'Nearby mosques', myPosition: 'My position (GPS)',
  search: 'Search for a surah', resume: 'Continue reading', verses: '{n} verses', meccan: 'Meccan', medinan: 'Medinan', noResult: 'No surah found', showTranslation: 'Translation',
  appLanguage: 'App language', location: 'Position', method: 'Calculation method', auto: 'Automatic, by country', asrRule: 'Asr calculation', standard: 'Standard (Shafi, Maliki, Hanbali)', hanafi: 'Hanafi',
  methodHelp: 'Times are calculated. If they differ, follow your mosque or change the method.',
};
const ar: Strings = {
  alerts: "تنبيهات الصلاة", alertOff: "متوقفة", alertBeep: "صفير", alertMakkah: "أذان مكة", alertMadinah: "أذان المدينة", alertTime: "حان وقت {p}", alertTest: "تجربة", alertWebHelp: "نسخة الويب: يعمل التنبيه فقط والتطبيق مفتوح على الشاشة. تأكد أن الهاتف ليس على الوضع الصامت.", alertAppHelp: "يعمل التنبيه حتى لو كان التطبيق مغلقًا. افتح التطبيق مرة كل 10 أيام على الأقل لتجديد المواقيت.", alertDenied: "رُفضت الإشعارات. اسمح بها في إعدادات الهاتف.", alertCredits: "التسجيلات:",
  tabTasbeeh: "التسبيح", listen: "استماع", pause: "إيقاف مؤقت", stop: "إيقاف", previous: "الآية السابقة", next: "الآية التالية", playVerse: "الاستماع إلى الآية {n}", reciter: "القارئ", reciterHelp: "الاستماع يحتاج إلى اتصال بالإنترنت.", audioError: "تعذّر التشغيل. تحقق من الاتصال ثم أعد المحاولة.", afterPrayer: "بعد الصلاة", goal: "الهدف", free: "حر", reset: "تصفير", undo: "تراجع عن حبة", tapToCount: "المس للعد", rounds: "الجولات المكتملة: {n}", complete: "اكتملت الجولة",
  enableCompass: "تشغيل البوصلة", compassDenied: "لم يُسمح بالبوصلة. أغلق التطبيق ثم افتحه واسمح بالوصول إلى الحركة.",
  tabHadith: "الحديث", searchHadith: "كلمة أو جملة أو رقم", hadiths: "{n} حديث", results: "{n} نتيجة", noHadith: "لم يُعثر على حديث", hadithNo: "رقم {n}", hadithNote: "الترجمة تقريبية وقد تكون مختصرة. عند الشك ارجع إلى النص العربي وأهل العلم.", noTranslation: "لا توجد ترجمة لهذا الحديث.", quranLanguage: "ترجمة القرآن والحديث", translationHelp: "الأحاديث مترجمة إلى الفرنسية والإنجليزية. وتظهر الترجمة الإنجليزية لبقية اللغات.",
  tabPrayer: 'الصلاة', tabQuran: 'القرآن', settings: 'الإعدادات', back: 'رجوع',
  fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء',
  nextIn: 'بعد {t}', locating: 'جارٍ تحديد موقعك…', accuracy: 'الدقة ± {m} م', lastKnown: 'آخر موقع معروف',
  locationDenied: 'لم يُسمح بتحديد الموقع. اسمح به أو اختر مدينة.', locationFailed: 'تعذّر تحديد الموقع. تأكد من تشغيل GPS.', retry: 'إعادة المحاولة', chooseCity: 'اختيار مدينة', openSettings: 'فتح إعدادات الهاتف',
  qibla: 'القبلة', qiblaFacing: 'أنت باتجاه القبلة', turnRight: 'استدر {d}° إلى اليمين', turnLeft: 'استدر {d}° إلى اليسار',
  fromNorth: '{d}° من الشمال', noCompass: 'البوصلة غير متوفرة على هذا الجهاز', calibrate: 'البوصلة غير دقيقة: حرّك الهاتف على شكل 8 بعيدًا عن المعادن.',
  toMakkah: '{k} كم إلى مكة', mosques: 'المساجد القريبة', myPosition: 'موقعي (GPS)',
  search: 'ابحث عن سورة', resume: 'متابعة القراءة', verses: '{n} آية', meccan: 'مكية', medinan: 'مدنية', noResult: 'لا توجد سورة', showTranslation: 'الترجمة',
  appLanguage: 'لغة التطبيق', location: 'الموقع', method: 'طريقة الحساب', auto: 'تلقائي حسب البلد', asrRule: 'حساب العصر', standard: 'الجمهور (شافعي، مالكي، حنبلي)', hanafi: 'حنفي',
  methodHelp: 'المواقيت محسوبة. عند الاختلاف اتبع مسجدك أو غيّر الطريقة.',
};
const es: Strings = {
  alerts: "Avisos de oración", alertOff: "Desactivados", alertBeep: "Pitido", alertMakkah: "Adhan de La Meca", alertMadinah: "Adhan de Medina", alertTime: "Es la hora: {p}", alertTest: "Probar", alertWebHelp: "Versión web: el aviso solo suena con la aplicación abierta en pantalla. Comprueba que el teléfono no esté en silencio.", alertAppHelp: "El aviso suena aunque la aplicación esté cerrada. Ábrela al menos una vez cada 10 días para renovar los horarios.", alertDenied: "Notificaciones rechazadas. Permítelas en los ajustes del teléfono.", alertCredits: "Grabaciones:",
  tabTasbeeh: "Tasbih", listen: "Escuchar", pause: "Pausa", stop: "Detener", previous: "Versículo anterior", next: "Versículo siguiente", playVerse: "Escuchar el versículo {n}", reciter: "Recitador", reciterHelp: "Para escuchar se necesita conexión a internet.", audioError: "No se puede reproducir. Comprueba la conexión y reinténtalo.", afterPrayer: "Después de la oración", goal: "Objetivo", free: "Libre", reset: "Poner a cero", undo: "Deshacer una cuenta", tapToCount: "Toca para contar", rounds: "Series completadas: {n}", complete: "Serie completada",
  enableCompass: "Activar la brújula", compassDenied: "Brújula no permitida. Cierra y vuelve a abrir la aplicación y permite el acceso al movimiento.",
  tabHadith: "Hadices", searchHadith: "Palabra, frase o número", hadiths: "{n} hadices", results: "{n} resultados", noHadith: "Ningún hadiz encontrado", hadithNo: "n.º {n}", hadithNote: "Traducción orientativa, a veces abreviada. En caso de duda, consulta el texto árabe y a un sabio.", noTranslation: "Traducción no disponible para este hadiz.", quranLanguage: "Traducción del Corán y los hadices", translationHelp: "Los hadices están traducidos al francés y al inglés. Para los demás idiomas se muestra la traducción inglesa.",
  tabPrayer: 'Oración', tabQuran: 'Corán', settings: 'Ajustes', back: 'Volver',
  fajr: 'Fajr', sunrise: 'Amanecer', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
  nextIn: 'en {t}', locating: 'Buscando tu posición…', accuracy: 'precisión ± {m} m', lastKnown: 'última posición conocida',
  locationDenied: 'La ubicación no está permitida. Permítela o elige una ciudad.', locationFailed: 'No se encontró la posición. Comprueba que el GPS esté activado.', retry: 'Reintentar', chooseCity: 'Elegir una ciudad', openSettings: 'Abrir ajustes del teléfono',
  qibla: 'Qibla', qiblaFacing: 'Estás mirando a la qibla', turnRight: 'Gira {d}° a la derecha', turnLeft: 'Gira {d}° a la izquierda',
  fromNorth: '{d}° desde el norte', noCompass: 'Este dispositivo no tiene brújula', calibrate: 'Brújula imprecisa: mueve el teléfono en forma de 8, lejos del metal.',
  toMakkah: 'a {k} km de La Meca', mosques: 'Mezquitas cercanas', myPosition: 'Mi posición (GPS)',
  search: 'Buscar una sura', resume: 'Seguir leyendo', verses: '{n} versículos', meccan: 'Mequí', medinan: 'Mediní', noResult: 'Ninguna sura encontrada', showTranslation: 'Traducción',
  appLanguage: 'Idioma de la aplicación', location: 'Posición', method: 'Método de cálculo', auto: 'Automático según el país', asrRule: 'Cálculo del Asr', standard: 'Estándar (shafií, malikí, hanbalí)', hanafi: 'Hanafí',
  methodHelp: 'Los horarios son calculados. Si difieren, sigue los de tu mezquita o cambia de método.',
};
const tr: Strings = {
  alerts: "Namaz uyarıları", alertOff: "Kapalı", alertBeep: "Bip", alertMakkah: "Mekke ezanı", alertMadinah: "Medine ezanı", alertTime: "Vakit girdi: {p}", alertTest: "Dene", alertWebHelp: "Web sürümü: uyarı yalnızca uygulama ekranda açıkken çalar. Telefonun sessizde olmadığını kontrol edin.", alertAppHelp: "Uyarı uygulama kapalıyken de çalar. Vakitleri yenilemek için uygulamayı en az 10 günde bir açın.", alertDenied: "Bildirimlere izin verilmedi. Telefon ayarlarından izin verin.", alertCredits: "Kayıtlar:",
  tabTasbeeh: "Tesbih", listen: "Dinle", pause: "Duraklat", stop: "Durdur", previous: "Önceki ayet", next: "Sonraki ayet", playVerse: "{n}. ayeti dinle", reciter: "Kâri", reciterHelp: "Dinlemek için internet bağlantısı gerekir.", audioError: "Çalınamıyor. Bağlantınızı kontrol edip tekrar deneyin.", afterPrayer: "Namazdan sonra", goal: "Hedef", free: "Serbest", reset: "Sıfırla", undo: "Bir tane geri al", tapToCount: "Saymak için dokunun", rounds: "Tamamlanan tur: {n}", complete: "Tur tamamlandı",
  enableCompass: "Pusulayı aç", compassDenied: "Pusula izni verilmedi. Uygulamayı kapatıp yeniden açın ve hareket erişimine izin verin.",
  tabHadith: "Hadis", searchHadith: "Kelime, cümle veya numara", hadiths: "{n} hadis", results: "{n} sonuç", noHadith: "Hadis bulunamadı", hadithNo: "no. {n}", hadithNote: "Çeviri bilgi amaçlıdır, bazen kısaltılmıştır. Şüphede Arapça metne ve bir âlime başvurun.", noTranslation: "Bu hadisin çevirisi yok.", quranLanguage: "Kur’an ve hadis çevirisi", translationHelp: "Hadisler Fransızca ve İngilizceye çevrilmiştir. Diğer dillerde İngilizce çeviri gösterilir.",
  tabPrayer: 'Namaz', tabQuran: 'Kur’an', settings: 'Ayarlar', back: 'Geri',
  fajr: 'İmsak', sunrise: 'Güneş', dhuhr: 'Öğle', asr: 'İkindi', maghrib: 'Akşam', isha: 'Yatsı',
  nextIn: '{t} sonra', locating: 'Konumunuz bulunuyor…', accuracy: 'doğruluk ± {m} m', lastKnown: 'bilinen son konum',
  locationDenied: 'Konum izni yok. İzin verin veya bir şehir seçin.', locationFailed: 'Konum bulunamadı. GPS’in açık olduğunu kontrol edin.', retry: 'Tekrar dene', chooseCity: 'Şehir seç', openSettings: 'Telefon ayarlarını aç',
  qibla: 'Kıble', qiblaFacing: 'Kıbleye dönüksünüz', turnRight: '{d}° sağa dönün', turnLeft: '{d}° sola dönün',
  fromNorth: 'kuzeyden {d}°', noCompass: 'Bu cihazda pusula yok', calibrate: 'Pusula hassas değil: telefonu metalden uzakta 8 çizerek hareket ettirin.',
  toMakkah: 'Mekke’ye {k} km', mosques: 'Yakındaki camiler', myPosition: 'Konumum (GPS)',
  search: 'Sure ara', resume: 'Okumaya devam et', verses: '{n} ayet', meccan: 'Mekki', medinan: 'Medeni', noResult: 'Sure bulunamadı', showTranslation: 'Meal',
  appLanguage: 'Uygulama dili', location: 'Konum', method: 'Hesaplama yöntemi', auto: 'Ülkeye göre otomatik', asrRule: 'İkindi hesabı', standard: 'Standart (Şafii, Maliki, Hanbeli)', hanafi: 'Hanefi',
  methodHelp: 'Vakitler hesaplanır. Fark varsa caminizi izleyin veya yöntemi değiştirin.',
};
const id: Strings = {
  alerts: "Pengingat salat", alertOff: "Nonaktif", alertBeep: "Bip", alertMakkah: "Azan Makkah", alertMadinah: "Azan Madinah", alertTime: "Waktunya {p}", alertTest: "Coba", alertWebHelp: "Versi web: pengingat hanya berbunyi saat aplikasi terbuka di layar. Pastikan ponsel tidak senyap.", alertAppHelp: "Pengingat berbunyi meski aplikasi ditutup. Buka aplikasi minimal sekali setiap 10 hari untuk memperbarui jadwal.", alertDenied: "Notifikasi ditolak. Izinkan di pengaturan ponsel.", alertCredits: "Rekaman:",
  tabTasbeeh: "Tasbih", listen: "Dengarkan", pause: "Jeda", stop: "Hentikan", previous: "Ayat sebelumnya", next: "Ayat berikutnya", playVerse: "Dengarkan ayat {n}", reciter: "Qari", reciterHelp: "Mendengarkan memerlukan koneksi internet.", audioError: "Tidak dapat diputar. Periksa koneksi, lalu coba lagi.", afterPrayer: "Setelah salat", goal: "Target", free: "Bebas", reset: "Atur ulang", undo: "Batalkan satu butir", tapToCount: "Ketuk untuk menghitung", rounds: "Putaran selesai: {n}", complete: "Putaran selesai",
  enableCompass: "Aktifkan kompas", compassDenied: "Akses kompas ditolak. Tutup dan buka lagi aplikasi, lalu izinkan akses gerakan.",
  tabHadith: "Hadis", searchHadith: "Kata, frasa, atau nomor", hadiths: "{n} hadis", results: "{n} hasil", noHadith: "Hadis tidak ditemukan", hadithNo: "no. {n}", hadithNote: "Terjemahan bersifat panduan, kadang diringkas. Jika ragu, rujuk teks Arab dan seorang ulama.", noTranslation: "Terjemahan tidak tersedia untuk hadis ini.", quranLanguage: "Terjemahan Al-Qur’an dan hadis", translationHelp: "Hadis diterjemahkan ke bahasa Prancis dan Inggris. Untuk bahasa lain, terjemahan Inggris ditampilkan.",
  tabPrayer: 'Salat', tabQuran: 'Al-Qur’an', settings: 'Pengaturan', back: 'Kembali',
  fajr: 'Subuh', sunrise: 'Terbit', dhuhr: 'Zuhur', asr: 'Asar', maghrib: 'Magrib', isha: 'Isya',
  nextIn: '{t} lagi', locating: 'Mencari posisi Anda…', accuracy: 'akurasi ± {m} m', lastKnown: 'posisi terakhir',
  locationDenied: 'Lokasi tidak diizinkan. Izinkan atau pilih kota.', locationFailed: 'Posisi tidak ditemukan. Pastikan GPS aktif.', retry: 'Coba lagi', chooseCity: 'Pilih kota', openSettings: 'Buka pengaturan ponsel',
  qibla: 'Kiblat', qiblaFacing: 'Anda menghadap kiblat', turnRight: 'Putar {d}° ke kanan', turnLeft: 'Putar {d}° ke kiri',
  fromNorth: '{d}° dari utara', noCompass: 'Perangkat ini tidak punya kompas', calibrate: 'Kompas kurang akurat: gerakkan ponsel membentuk angka 8, jauh dari logam.',
  toMakkah: '{k} km dari Makkah', mosques: 'Masjid terdekat', myPosition: 'Posisi saya (GPS)',
  search: 'Cari surah', resume: 'Lanjutkan membaca', verses: '{n} ayat', meccan: 'Makkiyah', medinan: 'Madaniyah', noResult: 'Surah tidak ditemukan', showTranslation: 'Terjemahan',
  appLanguage: 'Bahasa aplikasi', location: 'Posisi', method: 'Metode perhitungan', auto: 'Otomatis menurut negara', asrRule: 'Perhitungan Asar', standard: 'Standar (Syafi’i, Maliki, Hanbali)', hanafi: 'Hanafi',
  methodHelp: 'Waktu dihitung. Jika berbeda, ikuti masjid Anda atau ganti metode.',
};
export const STRINGS = { fr, en, ar, es, tr, id };
export type UiLang = keyof typeof STRINGS;
export const UI_LANGS: Record<UiLang, string> = { fr: 'Français', en: 'English', ar: 'العربية', es: 'Español', tr: 'Türkçe', id: 'Bahasa Indonesia' };
export function translateKey(lang: UiLang, key: StringKey, vars: Record<string, string | number> = {}) {
  return STRINGS[lang][key].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}
export const ALERT_LABEL = { off: 'alertOff', beep: 'alertBeep', makkah: 'alertMakkah', madinah: 'alertMadinah' } as const satisfies Record<string, StringKey>;
