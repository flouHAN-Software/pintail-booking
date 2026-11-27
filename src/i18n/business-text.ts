import type { Lang } from './strings.ts';

// Salon mode: appointment book, waitlist and hours.
// Turkish avoids case endings after names and numbers ("Teklif edildi: Nadia H.").

export type BusinessText = {
  mode: string;
  sections: string;
  tabs: { book: string; waitlist: string; hours: string };
  prev: string;
  next: string;
  today: string;
  book: {
    closedHoliday: (name: string) => string;
    closedWeekly: string;
    nextOpen: string;
    showingNext: (closed: string, day: string) => string;
    notIn: string;
    noshow: string;
    freed: string;
    offeredTo: (who: string) => string;
    fromApp: string;
    newFromApp: string;
    reopened: string;
    now: string;
    count: (n: number) => string;
    scroll: string;
    staffColumns: string;
    left: string;
    right: string;
  };
  waitlist: {
    lead: string;
    states: { offered: string; waiting: string; expired: string; booked: string };
    left: (m: number) => string;
    anyone: string;
    added: (d: number) => string;
    slot: string;
    want: string;
    stylist: string;
    anyTimeOn: (day: string) => string;
  };
  hours: { weekly: string; team: string };
  view: { label: string; day: string; week: string };
  detail: {
    service: string;
    time: string;
    stylist: string;
    source: string;
    sources: { seed: string; me: string; app: string; desk: string };
    status: string;
    states: { booked: string; done: string; noshow: string };
    markNoShow: string;
    undoNoShow: string;
    notYet: string;
    close: string;
  };
  freed: {
    title: (time: string) => string;
    give: string;
    giveTo: string;
    given: (who: string) => string;
    nobodyFits: string;
    fromWaitlist: string;
  };
  leave: {
    on: string;
    note: string;
    add: string;
    title: (name: string) => string;
    from: string;
    length: string;
    days: (n: number) => string;
    reason: string;
    reasons: { annual: string; training: string; sick: string };
    save: string;
    remove: string;
    added: string;
    range: (from: string, to: string) => string;
    listTitle: string;
    affected: (n: number) => string;
    addFor: (name: string) => string;
    removeFor: (name: string) => string;
  };
  week: {
    legend: string;
    closed: string;
    off: string;
    leave: string;
    cell: (pct: number, n: number) => string;
    open: (who: string, day: string, pct: number, n: number) => string;
    offFor: (who: string, day: string) => string;
    leaveFor: (who: string, day: string) => string;
    closedFor: (day: string) => string;
    prev: string;
    next: string;
    earlier: string;
    later: string;
    thisWeek: string;
    staff: string;
  };
};

export const businessText: Record<Lang, BusinessText> = {
  tr: {
    mode: 'Salon modu',
    sections: 'Salon bölümleri',
    tabs: { book: 'Defter', waitlist: 'Bekleme', hours: 'Saatler' },
    prev: 'Önceki gün',
    next: 'Sonraki gün',
    today: 'Bugün',
    book: {
      closedHoliday: (name) => `Salon bu gün kapalı · ${name}`,
      closedWeekly: 'Salon bu gün kapalı',
      nextOpen: 'Açık olan ilk güne git',
      showingNext: (closed, day) => `Bugün kapalı (${closed}). ${day} defteri gösteriliyor.`,
      notIn: 'Bu gün çalışmayanlar',
      noshow: 'Gelmedi',
      freed: 'Boşaldı',
      offeredTo: (who) => `Teklif edildi: ${who}`,
      fromApp: 'Uygulamadan',
      newFromApp: 'Yeni · uygulamadan',
      reopened: 'Saat yeniden açık',
      now: 'Şu an',
      count: (n) => `${n} randevu`,
      scroll: 'Randevu defteri, yana kaydırılabilir',
      staffColumns: 'Uzmanlar',
      left: 'Soldaki uzmanları göster',
      right: 'Sağdaki uzmanları göster',
    },
    waitlist: {
      lead: 'Bir saat boşalınca sıradaki kişiye 15 dakikalığına teklif edilir; almazsa bir sonrakine geçer.',
      states: { offered: 'Teklif edildi', waiting: 'Bekliyor', expired: 'Süresi doldu', booked: 'Randevuya geçti' },
      left: (m) => `${m} dk kaldı`,
      anyone: 'Fark etmez',
      added: (d) => (d === 0 ? 'Bugün eklendi' : `${d} gün önce eklendi`),
      slot: 'Teklif edilen saat',
      want: 'İstediği zaman',
      stylist: 'Uzman',
      anyTimeOn: (day) => `${day}, herhangi bir saat`,
    },
    hours: { weekly: 'Haftalık saatler', team: 'Uzmanların günleri' },
    view: { label: 'Defter görünümü', day: 'Gün', week: 'Hafta' },
    detail: {
      service: 'Hizmet',
      time: 'Zaman',
      stylist: 'Uzman',
      source: 'Nereden',
      sources: { seed: 'Salondan', me: 'Uygulamadan', app: 'Uygulamadan', desk: 'Bekleme listesinden' },
      status: 'Durum',
      states: { booked: 'Bekleniyor', done: 'Geldi', noshow: 'Gelmedi' },
      markNoShow: 'Gelmedi olarak işaretle',
      undoNoShow: 'Gelmedi işaretini kaldır',
      notYet: 'Randevu saati gelmeden “gelmedi” işaretlenemez.',
      close: 'Kapat',
    },
    freed: {
      title: (time) => `Boşalan saat · ${time}`,
      give: 'Randevu ver',
      giveTo: 'Bekleme listesinden ver',
      given: (who) => `Randevu verildi: ${who}`,
      nobodyFits: 'Bekleme listesinde bu saate sığan ve bu uzmanın yaptığı hizmeti bekleyen kimse yok.',
      fromWaitlist: 'Bekleme listesinden',
    },
    leave: {
      on: 'İzinli',
      note: 'İzinde: yeni randevu alınmıyor. Bu gündeki randevular yeniden planlanmalı.',
      add: 'İzin ekle',
      title: (name) => `İzin ekle · ${name}`,
      from: 'Başlangıç',
      length: 'Süre',
      days: (n) => `${n} gün`,
      reason: 'Neden',
      reasons: { annual: 'Yıllık izin', training: 'Eğitim', sick: 'Hastalık' },
      save: 'İzni kaydet',
      remove: 'Kaldır',
      added: 'İzin eklendi. O günlerde bu uzmana yeni randevu alınmıyor; var olanlar defterde işaretli.',
      range: (from, to) => (from === to ? from : `${from} – ${to}`),
      listTitle: 'Eklenen izinler',
      affected: (n) => (n ? `Bu günlerde ${n} randevu var; defterde “yeniden planlanmalı” diye görünecek.` : 'Bu günlerde randevu yok.'),
      addFor: (name) => `İzin ekle: ${name}`,
      removeFor: (name) => `Kaldır: ${name}`,
    },
    week: {
      legend: 'Her kutu, uzmanın o günkü çalışma süresinin ne kadarının dolu olduğunu gösterir. Güne geçmek için dokunun.',
      closed: 'Kapalı',
      off: 'Yok',
      leave: 'İzin',
      cell: (pct, n) => `%${pct} · ${n}`,
      open: (who, day, pct, n) => `${who}, ${day}: %${pct} dolu, ${n} randevu`,
      offFor: (who, day) => `${who}, ${day}: çalışmıyor`,
      leaveFor: (who, day) => `${who}, ${day}: İzinli`,
      closedFor: (day) => `${day}: salon kapalı`,
      prev: 'Önceki hafta',
      next: 'Sonraki hafta',
      earlier: 'Önceki günleri göster',
      later: 'Sonraki günleri göster',
      thisWeek: 'Bu hafta',
      staff: 'Uzman',
    },
  },
  en: {
    mode: 'Salon mode',
    sections: 'Salon sections',
    tabs: { book: 'Book', waitlist: 'Waitlist', hours: 'Hours' },
    prev: 'Previous day',
    next: 'Next day',
    today: 'Today',
    book: {
      closedHoliday: (name) => `The salon is closed on this day · ${name}`,
      closedWeekly: 'The salon is closed on this day',
      nextOpen: 'Go to the next open day',
      showingNext: (closed, day) => `Closed today (${closed}). Showing ${day}.`,
      notIn: 'Not working this day',
      noshow: 'No-show',
      freed: 'Freed up',
      offeredTo: (who) => `Offered to ${who}`,
      fromApp: 'From the app',
      newFromApp: 'New · from the app',
      reopened: 'Open again',
      now: 'Now',
      count: (n) => `${n} appointments`,
      scroll: 'Appointment book, scrolls sideways',
      staffColumns: 'Stylists',
      left: 'Show the stylists on the left',
      right: 'Show the stylists on the right',
    },
    waitlist: {
      lead: 'When a slot frees up, the next person gets 15 minutes to take it. If they don’t, it moves down the list.',
      states: { offered: 'Offered', waiting: 'Waiting', expired: 'Expired', booked: 'Booked in' },
      left: (m) => `${m} min left`,
      anyone: 'Anyone',
      added: (d) => (d === 0 ? 'added today' : `added ${d} day${d === 1 ? '' : 's'} ago`),
      slot: 'Slot offered',
      want: 'Wants',
      stylist: 'Stylist',
      anyTimeOn: (day) => `${day}, any time`,
    },
    hours: { weekly: 'Weekly hours', team: 'Who works when' },
    view: { label: 'Book view', day: 'Day', week: 'Week' },
    detail: {
      service: 'Service',
      time: 'Time',
      stylist: 'Stylist',
      source: 'Booked',
      sources: { seed: 'At the salon', me: 'In the app', app: 'In the app', desk: 'From the waitlist' },
      status: 'Status',
      states: { booked: 'Expected', done: 'Arrived', noshow: 'No-show' },
      markNoShow: 'Mark as no-show',
      undoNoShow: 'Undo no-show',
      notYet: 'A no-show can only be marked once the appointment time has come.',
      close: 'Close',
    },
    freed: {
      title: (time) => `Freed slot · ${time}`,
      give: 'Book them in',
      giveTo: 'Give it to someone waiting',
      given: (who) => `Booked in: ${who}`,
      nobodyFits: 'No one on the waitlist fits this slot and wants a service this stylist does.',
      fromWaitlist: 'From the waitlist',
    },
    leave: {
      on: 'Off',
      note: 'Off: no new bookings. Appointments already on this day need moving.',
      add: 'Add time off',
      title: (name) => `Time off · ${name}`,
      from: 'Starts',
      length: 'Length',
      days: (n) => `${n} day${n === 1 ? '' : 's'}`,
      reason: 'Reason',
      reasons: { annual: 'Holiday', training: 'Training', sick: 'Sick leave' },
      save: 'Save time off',
      remove: 'Remove',
      added: 'Time off saved. No new bookings for this stylist on those days; existing ones are marked in the book.',
      range: (from, to) => (from === to ? from : `${from} – ${to}`),
      listTitle: 'Time off added',
      affected: (n) => (n ? `${n} appointment${n === 1 ? ' is' : 's are'} already booked on these days; the book will flag ${n === 1 ? 'it' : 'them'} to move.` : 'Nothing is booked on these days.'),
      addFor: (name) => `Add time off: ${name}`,
      removeFor: (name) => `Remove: ${name}`,
    },
    week: {
      legend: 'Each box shows how much of the stylist’s working day is booked. Tap to open that day.',
      closed: 'Closed',
      off: 'Off',
      leave: 'Time off',
      cell: (pct, n) => `${pct}% · ${n}`,
      open: (who, day, pct, n) => `${who}, ${day}: ${pct}% booked, ${n} appointments`,
      offFor: (who, day) => `${who}, ${day}: not working`,
      leaveFor: (who, day) => `${who}, ${day}: Off`,
      closedFor: (day) => `${day}: salon closed`,
      prev: 'Previous week',
      next: 'Next week',
      earlier: 'Show earlier days',
      later: 'Show later days',
      thisWeek: 'This week',
      staff: 'Stylist',
    },
  },
};
