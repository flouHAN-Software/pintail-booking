import type { Lang } from './strings.ts';

// Salon screens. Turkish avoids case endings after numbers ("kapanış 20.00", not "20.00'de"),
// because the right ending depends on how the number is read aloud.

export type SalonText = {
  lead: string;
  selected: string;
  team: (n: number) => string;
  openNow: (close: string) => string;
  closedHoliday: (name: string) => string;
  closedToday: string;
  closedNow: string;
  opens: (day: string, time: string) => string;
  today: string;
  tomorrow: string;
  choose: string;
  chosen: string;
  bookHere: string;
  hours: string;
  closed: string;
  todayTag: string;
  holidays: string;
  noHolidays: string;
  earlyClose: (time: string) => string;
  people: string;
  inToday: string;
  notToday: string;
  leave: (reason: string, back: string) => string;
  leaveRange: (reason: string, from: string, back: string) => string;
  offers: string;
  opened: (year: number) => string;
  back: string;
  notFound: string;
  fromDemo: string;
  map: {
    you: string;
    pin: (name: string, distance: string) => string;
    sheet: string;
    grow: string;
    shrink: string;
    see: string;
    nearest: string;
  };
};

export const salonText: Record<Lang, SalonText> = {
  tr: {
    lead: 'New York’taki altı Pintail salonu. Uzaklıklar demoda sabit bir noktaya, Washington Square Park’a göre hesaplanıyor.',
    selected: 'Seçili salon',
    team: (n) => `${n} uzman`,
    openNow: (close) => `Şu an açık · kapanış ${close}`,
    closedHoliday: (name) => `Bugün kapalı · ${name}`,
    closedToday: 'Bugün kapalı',
    closedNow: 'Şu an kapalı',
    opens: (day, time) => `Açılış ${day} ${time}`,
    today: 'bugün',
    tomorrow: 'yarın',
    choose: 'Bu salonu seç',
    chosen: 'Seçili salonunuz',
    bookHere: 'Bu salonda randevu al',
    hours: 'Çalışma saatleri',
    closed: 'Kapalı',
    todayTag: 'Bugün',
    holidays: 'Tatiller ve kısa günler',
    noHolidays: 'Önümüzdeki iki ayda tatil yok.',
    earlyClose: (time) => `Erken kapanış ${time}`,
    people: 'Uzmanlar',
    inToday: 'Bugün salonda',
    notToday: 'Bugün çalışmıyor',
    leave: (reason, back) => `${reason} · dönüş ${back}`,
    leaveRange: (reason, from, back) => `${reason} ${from} başlıyor, dönüş ${back}`,
    offers: 'Bu salonda',
    opened: (y) => `Açılış yılı ${y}`,
    back: 'Salonlar',
    notFound: 'Bu salon bulunamadı.',
    fromDemo: 'Washington Square Park’a uzaklık',
    map: {
      you: 'Siz buradasınız (demo)',
      pin: (name, distance) => `${name} salonu, ${distance}`,
      sheet: 'Salon listesi',
      grow: 'Listeyi büyüt',
      shrink: 'Listeyi küçült',
      see: 'Salonu gör',
      nearest: 'En yakından uzağa',
    },
  },
  en: {
    lead: 'Six Pintail salons across New York. In the demo, distances are measured from one fixed spot: Washington Square Park.',
    selected: 'Your salon',
    team: (n) => `${n} on the team`,
    openNow: (close) => `Open now · closes ${close}`,
    closedHoliday: (name) => `Closed today · ${name}`,
    closedToday: 'Closed today',
    closedNow: 'Closed now',
    opens: (day, time) => `Opens ${day} at ${time}`,
    today: 'today',
    tomorrow: 'tomorrow',
    choose: 'Choose this salon',
    chosen: 'This is your salon',
    bookHere: 'Book at this salon',
    hours: 'Opening hours',
    closed: 'Closed',
    todayTag: 'Today',
    holidays: 'Holidays and short days',
    noHolidays: 'No holidays in the next two months.',
    earlyClose: (time) => `Closes early at ${time}`,
    people: 'The team',
    inToday: 'In today',
    notToday: 'Not in today',
    leave: (reason, back) => `${reason} · back ${back}`,
    leaveRange: (reason, from, back) => `${reason} from ${from}, back ${back}`,
    offers: 'At this salon',
    opened: (y) => `Opened in ${y}`,
    back: 'Salons',
    notFound: 'This salon doesn’t exist.',
    fromDemo: 'From Washington Square Park',
    map: {
      you: 'You are here (demo)',
      pin: (name, distance) => `${name} salon, ${distance}`,
      sheet: 'Salon list',
      grow: 'Show more of the list',
      shrink: 'Show more of the map',
      see: 'See the salon',
      nearest: 'Nearest first',
    },
  },
};
