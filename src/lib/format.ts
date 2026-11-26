import { weekday, ymd, type Day } from '@/data/time';
import type { Lang } from '@/i18n/strings';

// Dates, times, prices and distances in each language's own conventions.
// Turkish: 14.30, "Cmt 28 Kas", km with a decimal comma. English (US salon): 2:30 PM, "Sat, Nov 28", miles.
// Written out by hand so every phone and browser prints exactly the same thing.

const TR_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const TR_DAYS_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const TR_MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const TR_MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function fmtTime(min: number, lang: Lang) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const mm = String(m).padStart(2, '0');
  if (lang === 'tr') return `${String(h).padStart(2, '0')}.${mm}`;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

// Shorter English form for hours lists: "10 AM", "8:30 PM".
export function fmtHour(min: number, lang: Lang) {
  if (lang === 'tr') return fmtTime(min, lang);
  const h = Math.floor(min / 60);
  const m = min % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
}

export function weekdayName(wd: number, lang: Lang, short = false) {
  return (lang === 'tr' ? (short ? TR_DAYS_SHORT : TR_DAYS) : short ? EN_DAYS_SHORT : EN_DAYS)[wd];
}

export function fmtDayShort(day: Day, lang: Lang) {
  const { m, d } = ymd(day);
  const wd = weekday(day);
  return lang === 'tr' ? `${TR_DAYS_SHORT[wd]} ${d} ${TR_MONTHS_SHORT[m - 1]}` : `${EN_DAYS_SHORT[wd]}, ${EN_MONTHS_SHORT[m - 1]} ${d}`;
}

export function fmtDayLong(day: Day, lang: Lang) {
  const { m, d } = ymd(day);
  const wd = weekday(day);
  return lang === 'tr' ? `${TR_DAYS[wd]} ${d} ${TR_MONTHS[m - 1]}` : `${EN_DAYS[wd]}, ${EN_MONTHS[m - 1]} ${d}`;
}

// A short span of days: "23–29 Kasım" / "Nov 23–29", or across months "30 Kas – 6 Ara" / "Nov 30 – Dec 6".
export function fmtRange(a: Day, b: Day, lang: Lang) {
  const x = ymd(a);
  const y = ymd(b);
  if (a === b) return lang === 'tr' ? `${x.d} ${TR_MONTHS[x.m - 1]}` : `${EN_MONTHS_SHORT[x.m - 1]} ${x.d}`;
  if (lang === 'tr') return x.m === y.m ? `${x.d}–${y.d} ${TR_MONTHS[x.m - 1]}` : `${x.d} ${TR_MONTHS_SHORT[x.m - 1]} – ${y.d} ${TR_MONTHS_SHORT[y.m - 1]}`;
  return x.m === y.m ? `${EN_MONTHS_SHORT[x.m - 1]} ${x.d}–${y.d}` : `${EN_MONTHS_SHORT[x.m - 1]} ${x.d} – ${EN_MONTHS_SHORT[y.m - 1]} ${y.d}`;
}

export function fmtDuration(min: number, lang: Lang) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (lang === 'tr') return [h ? `${h} sa` : '', m ? `${m} dk` : ''].filter(Boolean).join(' ');
  return [h ? `${h} hr` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
}

export function fmtMoney(usd: number) {
  return `$${usd}`;
}

export function fmtDistance(km: number, lang: Lang) {
  if (lang === 'tr') return `${km.toFixed(1).replace('.', ',')} km`;
  return `${(km * 0.621371).toFixed(1)} mi`;
}

// Monday-first in Turkish, Sunday-first in American English.
export function weekOrder(lang: Lang) {
  return lang === 'tr' ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
}
