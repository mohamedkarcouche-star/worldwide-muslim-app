import type { UiLang } from '../../lib/i18n';
import type { CapitalId } from './capitals';

const LANGS: UiLang[] = ['fr', 'en', 'ar', 'es', 'tr', 'id'];
const NAMES: Record<CapitalId, string> = {
  rabat: 'Rabat|Rabat|الرباط|Rabat|Rabat|Rabat', tunis: 'Tunis|Tunis|تونس|Túnez|Tunus|Tunis', cairo: 'Le Caire|Cairo|القاهرة|El Cairo|Kahire|Kairo',
  dakar: 'Dakar|Dakar|داكار|Dakar|Dakar|Dakar', bamako: 'Bamako|Bamako|باماكو|Bamako|Bamako|Bamako', abuja: 'Abuja|Abuja|أبوجا|Abuya|Abuja|Abuja',
  riyadh: 'Riyad|Riyadh|الرياض|Riad|Riyad|Riyadh', abuDhabi: 'Abou Dabi|Abu Dhabi|أبوظبي|Abu Dabi|Abu Dabi|Abu Dhabi', doha: 'Doha|Doha|الدوحة|Doha|Doha|Doha',
  kuwait: 'Koweït|Kuwait City|الكويت|Kuwait|Kuveyt|Kuwait', muscat: 'Mascate|Muscat|مسقط|Mascate|Maskat|Muskat', amman: 'Amman|Amman|عمّان|Amán|Amman|Amman',
  baghdad: 'Bagdad|Baghdad|بغداد|Bagdad|Bağdat|Baghdad', damascus: 'Damas|Damascus|دمشق|Damasco|Şam|Damaskus', quds: 'Al-Qods|Al-Quds|القدس|Al-Quds|Kudüs|Al-Quds',
  tehran: 'Téhéran|Tehran|طهران|Teherán|Tahran|Teheran', ankara: 'Ankara|Ankara|أنقرة|Ankara|Ankara|Ankara', istanbul: 'Istanbul|Istanbul|إسطنبول|Estambul|İstanbul|Istanbul',
  islamabad: 'Islamabad|Islamabad|إسلام آباد|Islamabad|İslamabad|Islamabad', dhaka: 'Dacca|Dhaka|دكا|Daca|Dakka|Dhaka', delhi: 'New Delhi|New Delhi|نيودلهي|Nueva Delhi|Yeni Delhi|New Delhi',
  kualaLumpur: 'Kuala Lumpur|Kuala Lumpur|كوالالمبور|Kuala Lumpur|Kuala Lumpur|Kuala Lumpur', jakarta: 'Jakarta|Jakarta|جاكرتا|Yakarta|Cakarta|Jakarta', bandar: 'Bandar Seri Begawan|Bandar Seri Begawan|بندر سري بكاوان|Bandar Seri Begawan|Bandar Seri Begawan|Bandar Seri Begawan',
  paris: 'Paris|Paris|باريس|París|Paris|Paris', london: 'Londres|London|لندن|Londres|Londra|London', berlin: 'Berlin|Berlin|برلين|Berlín|Berlin|Berlin', rome: 'Rome|Rome|روما|Roma|Roma|Roma',
  brussels: 'Bruxelles|Brussels|بروكسل|Bruselas|Brüksel|Brussel', sarajevo: 'Sarajevo|Sarajevo|سراييفو|Sarajevo|Saraybosna|Sarajevo', washington: 'Washington|Washington|واشنطن|Washington|Washington|Washington',
};
export const capitalName = (id: CapitalId, lang: UiLang) => NAMES[id].split('|')[LANGS.indexOf(lang)];
