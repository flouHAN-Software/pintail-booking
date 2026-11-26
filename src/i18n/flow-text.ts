import type { Lang } from './strings.ts';

// The booking flow: pick who, day and time; review; done.
// Turkish avoids case endings after times and names ("son saat: Cuma 27 Kasım 14.30").

export type FlowText = {
  back: string;
  notOffered: string;
  who: string;
  anyone: string;
  anyoneSub: string;
  day: string;
  time: string;
  groups: { morning: string; afternoon: string; evening: string };
  closed: string;
  full: string;
  free: (n: number) => string;
  noneThisDay: string;
  joinWait: string;
  joined: string;
  pickTime: string;
  assigned: (name: string, n: number) => string;
  cont: string;
  review: {
    title: string;
    when: string;
    stylist: string;
    salon: string;
    price: string;
    payAtSalon: string;
    cancelBy: (when: string) => string;
    late: string;
    confirm: string;
    change: string;
    demo: string;
  };
  actions: { change: string; cancel: string };
  cancel: {
    title: string;
    free: (deadline: string) => string;
    late: (fee: string) => string;
    confirm: string;
    keep: string;
    done: string;
    offered: (who: string) => string;
    noOne: string;
  };
  replace: { banner: (when: string) => string; lateNote: string; doneTitle: string };
  done: {
    title: string;
    calendar: string;
    mine: string;
    home: string;
    landed: string;
  };
};

export const flowText: Record<Lang, FlowText> = {
  tr: {
    back: 'Geri',
    notOffered: 'Bu hizmet seçili salonda yapılmıyor.',
    who: 'Kiminle?',
    anyone: 'Fark etmez',
    anyoneSub: 'ilk boş uzman',
    day: 'Gün',
    time: 'Saat',
    groups: { morning: 'Öğleden önce', afternoon: 'Öğleden sonra', evening: 'Akşam' },
    closed: 'Kapalı',
    full: 'Dolu',
    free: (n) => `${n} boş`,
    noneThisDay: 'Bu gün boş saat yok.',
    joinWait: 'Bekleme listesine yazılın',
    joined: 'Bekleme listesindesiniz. Bu gün bir saat boşalırsa 15 dakikalığına size teklif edilir. Demoda bildirim gönderilmez.',
    pickTime: 'Bir saat seçin',
    assigned: (name, n) => (n > 1 ? `Bu saatte ${n} uzman boş; randevunuz ${name} ile.` : `Bu saatte boş olan uzman: ${name}.`),
    cont: 'Devam',
    review: {
      title: 'Randevuyu onaylayın',
      when: 'Zaman',
      stylist: 'Uzman',
      salon: 'Salon',
      price: 'Fiyat',
      payAtSalon: 'salonda ödenir',
      cancelBy: (when) => `Ücretsiz iptal için son saat: ${when}. Sonrasında iptal ederseniz hizmet bedelinin %50’si alınır.`,
      late: 'Bu randevu ücretsiz iptal süresinin içinde kalıyor; iptal ederseniz hizmet bedelinin %50’si alınır.',
      confirm: 'Randevuyu onayla',
      change: 'Saati değiştir',
      demo: 'Demo: kart bilgisi alınmaz, bildirim gönderilmez.',
    },
    actions: { change: 'Saati değiştir', cancel: 'İptal et' },
    cancel: {
      title: 'Randevuyu iptal et',
      free: (deadline) => `Ücretsiz iptal için son saat: ${deadline}. Bu iptal için ücret alınmaz.`,
      late: (fee) => `Ücretsiz iptal süresi geçti. İptal ederseniz ${fee} alınır (hizmet bedelinin %50’si). Demoda ödeme alınmaz.`,
      confirm: 'Randevuyu iptal et',
      keep: 'Vazgeç',
      done: 'Randevunuz iptal edildi.',
      offered: (who) => `Saat, bekleme listesinde bu hizmeti en uzun süredir bekleyen kişiye 15 dakikalığına teklif edildi: ${who}`,
      noOne: 'Bekleme listesinde bu hizmeti bekleyen yok; saat yeniden boş görünüyor.',
    },
    replace: {
      banner: (when) => `Değiştirdiğiniz randevu: ${when}. Yeni saati onaylayınca eski randevu iptal edilir ve saati bekleme listesine açılır.`,
      lateNote: 'Eski randevunun ücretsiz iptal süresi geçti; değişiklik geç iptal sayılır ve hizmet bedelinin %50’si alınır.',
      doneTitle: 'Randevunuz değiştirildi',
    },
    done: {
      title: 'Randevunuz alındı',
      calendar: 'Takvime ekle',
      mine: 'Randevularım',
      home: 'Ana ekrana dön',
      landed: 'Randevu salonun defterine de düştü.',
    },
  },
  en: {
    back: 'Back',
    notOffered: 'This salon doesn’t offer this service.',
    who: 'Who with?',
    anyone: 'Anyone',
    anyoneSub: 'first free',
    day: 'Day',
    time: 'Time',
    groups: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' },
    closed: 'Closed',
    full: 'Full',
    free: (n) => `${n} free`,
    noneThisDay: 'Nothing free on this day.',
    joinWait: 'Join the waitlist',
    joined: 'You’re on the waitlist. If a slot frees up on this day, it’s yours to take for 15 minutes. The demo sends no notifications.',
    pickTime: 'Pick a time',
    assigned: (name, n) => (n > 1 ? `${n} stylists are free at this time; you’re booked with ${name}.` : `${name} is the stylist free at this time.`),
    cont: 'Continue',
    review: {
      title: 'Confirm your appointment',
      when: 'When',
      stylist: 'Stylist',
      salon: 'Salon',
      price: 'Price',
      payAtSalon: 'pay at the salon',
      cancelBy: (when) => `Free cancellation until ${when}. After that, cancelling costs half the service price.`,
      late: 'This is already inside the free cancellation window: cancelling costs half the service price.',
      confirm: 'Confirm appointment',
      change: 'Change the time',
      demo: 'Demo: no card details are taken and no notifications are sent.',
    },
    actions: { change: 'Change the time', cancel: 'Cancel' },
    cancel: {
      title: 'Cancel this appointment',
      free: (deadline) => `Free cancellation until ${deadline}, so there’s no charge.`,
      late: (fee) => `The free cancellation window has passed. Cancelling now costs ${fee}, half the service price. The demo takes no payment.`,
      confirm: 'Cancel appointment',
      keep: 'Keep it',
      done: 'Your appointment is cancelled.',
      offered: (who) => `The slot went to the person who has waited longest for this service, for 15 minutes: ${who}`,
      noOne: 'No one is waiting for this service, so the slot is simply open again.',
    },
    replace: {
      banner: (when) => `Moving your appointment on ${when}. Once you confirm the new time, the old one is cancelled and offered to the waitlist.`,
      lateNote: 'The old appointment is past its free cancellation time, so moving it counts as a late cancellation: half the service price.',
      doneTitle: 'Your appointment is moved',
    },
    done: {
      title: 'You’re booked',
      calendar: 'Add to calendar',
      mine: 'My appointments',
      home: 'Back to booking',
      landed: 'It’s in the salon’s book too.',
    },
  },
};
