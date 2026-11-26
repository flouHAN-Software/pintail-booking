import type { Lang } from './strings.ts';

// Client screens: home, the appointment ticket and the bookings list.

export type BookText = {
  home: { title: string; services: string; noneSoon: string; tierRange: (a: string, b: string) => string; from: (p: string) => string; free: string; costFree: string; today: string; tomorrow: string; changeSalon: string };
  ticket: {
    next: string;
    countdown: (min: number) => string;
    countdownShort: (min: number) => string;
    started: string;
    withWhom: (name: string) => string;
    cancelBy: string;
    cancelPassed: string;
    start: string;
    end: string;
    payAtSalon: string;
    demo: string;
    open: string;
    close: string;
  };
  bookings: {
    title: string;
    upcoming: string;
    past: string;
    none: string;
    status: { done: string; cancelled: string; noshow: string; moved: string; late: string };
    note: string;
    formula: string;
  };
};

function trCountdown(min: number) {
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  if (d > 0) return h ? `${d} gün ${h} saat sonra` : `${d} gün sonra`;
  if (h > 0) return m ? `${h} saat ${m} dakika sonra` : `${h} saat sonra`;
  return `${m} dakika sonra`;
}

function enCountdown(min: number) {
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  const p = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (d > 0) return h ? `in ${p(d, 'day')}, ${p(h, 'hour')}` : `in ${p(d, 'day')}`;
  if (h > 0) return m ? `in ${p(h, 'hour')}, ${p(m, 'minute')}` : `in ${p(h, 'hour')}`;
  return `in ${p(m, 'minute')}`;
}

export const bookText: Record<Lang, BookText> = {
  tr: {
    home: {
      title: 'Randevu al',
      services: 'Hizmetler ve ilk boş saatler',
      noneSoon: 'Önümüzdeki üç haftada boş saat yok.',
      tierRange: (a, b) => `${a}–${b}, uzmanın kademesine göre`,
      from: (p) => `${p} ve üzeri`,
      free: 'İlk boş saatler',
      costFree: 'Ücretsiz',
      today: 'Bugün',
      tomorrow: 'Yarın',
      changeSalon: 'Salon değiştir',
    },
    ticket: {
      next: 'Sıradaki randevunuz',
      countdown: trCountdown,
      countdownShort: (min) => (min >= 1440 ? `${Math.floor(min / 1440)} gün` : min >= 60 ? `${Math.floor(min / 60)} sa ${min % 60 ? `${min % 60} dk` : ''}`.trim() : `${min} dk`),
      started: 'Randevunuz şu an sürüyor',
      withWhom: (name) => `Uzman: ${name}`,
      cancelBy: 'Ücretsiz iptal için son saat',
      cancelPassed: 'Ücretsiz iptal süresi geçti; iptal ederseniz hizmet bedelinin %50’si alınır.',
      start: 'Randevu',
      end: 'Bitiş',
      payAtSalon: 'salonda ödenir',
      demo: 'Demo: kart bilgisi alınmaz, bildirim gönderilmez.',
      open: 'Randevu biletini aç',
      close: 'Kapat',
    },
    bookings: {
      title: 'Randevularım',
      upcoming: 'Yaklaşan',
      past: 'Geçmiş ve iptal edilenler',
      none: 'Yaklaşan randevunuz yok.',
      status: { done: 'Tamamlandı', cancelled: 'İptal edildi', noshow: 'Gelinmedi', moved: 'Değiştirildi', late: 'Geç iptal' },
      note: 'Uzmanın notu',
      formula: 'Renk formülü',
    },
  },
  en: {
    home: {
      title: 'Book',
      services: 'Services and the next free times',
      noneSoon: 'Nothing free in the next three weeks.',
      tierRange: (a, b) => `${a}–${b}, depending on the stylist’s level`,
      from: (p) => `from ${p}`,
      free: 'Next free times',
      costFree: 'Free',
      today: 'Today',
      tomorrow: 'Tomorrow',
      changeSalon: 'Change salon',
    },
    ticket: {
      next: 'Your next appointment',
      countdown: enCountdown,
      countdownShort: (min) => (min >= 1440 ? `${Math.floor(min / 1440)} day${Math.floor(min / 1440) === 1 ? '' : 's'}` : min >= 60 ? `${Math.floor(min / 60)} hr ${min % 60 ? `${min % 60} min` : ''}`.trim() : `${min} min`),
      started: 'Your appointment is happening now',
      withWhom: (name) => `with ${name}`,
      cancelBy: 'Free cancellation until',
      cancelPassed: 'The free cancellation window has passed. Cancelling now costs half the service price.',
      start: 'Appointment',
      end: 'Ends',
      payAtSalon: 'pay at the salon',
      demo: 'Demo: no card details are taken and no notifications are sent.',
      open: 'Open appointment ticket',
      close: 'Close',
    },
    bookings: {
      title: 'My appointments',
      upcoming: 'Upcoming',
      past: 'Past and cancelled',
      none: 'No upcoming appointments.',
      status: { done: 'Done', cancelled: 'Cancelled', noshow: 'Missed', moved: 'Moved', late: 'Late cancellation' },
      note: 'Stylist’s note',
      formula: 'Colour formula',
    },
  },
};
