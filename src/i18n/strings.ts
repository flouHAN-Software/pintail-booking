// Interface text for the shell. Turkish and English are written separately, each in its own natural
// voice; neither is a translation of the other. Screen texts live beside this file (book-text,
// business-text, salon-text).

export type Lang = 'tr' | 'en';

export type Strings = {
  skip: string;
  concept: string;
  conceptNote: string;
  copyright: string;
  nav: { book: string; bookings: string; salons: string; label: string };
  views: { label: string; client: string; split: string; salon: string; live: string };
  account: {
    open: string;
    title: string;
    name: string;
    since: string;
    toSalon: { title: string; body: string };
    toClient: { title: string; body: string };
    language: string;
    theme: string;
    themes: { system: string; light: string; dark: string };
    guide: string;
    about: string;
    close: string;
  };
  chooseSalon: string;
  themeToggle: { toDark: string; toLight: string };
  about: { title: string; lead: string };
  notFound: { title: string; back: string };
};

const tr: Strings = {
  skip: 'İçeriğe geç',
  concept: 'Konsept çalışma',
  conceptNote: 'Pintail kurgusal bir salon zinciridir. Bu uygulama flouHAN Software’in konsept çalışmasıdır.',
  copyright: '© 2026 flouHAN Software. Tüm hakları saklıdır.',
  nav: { book: 'Randevu al', bookings: 'Randevular', salons: 'Salonlar', label: 'Uygulama menüsü' },
  views: {
    label: 'Görünüm',
    client: 'Müşteri',
    split: 'Yan yana',
    salon: 'Salon',
    live: 'Aynı veri: soldan alınan randevu sağdaki deftere düşer.',
  },
  account: {
    open: 'Hesabım: Elif Demir',
    title: 'Hesabım',
    name: 'Elif Demir',
    since: 'Pintail müşterisi, 2023’ten beri',
    toSalon: { title: 'Salon moduna geç', body: 'Randevu defteri, bekleme listesi ve çalışma saatleri; salonun gördüğü taraf.' },
    toClient: { title: 'Müşteri moduna dön', body: 'Randevu alma, randevularınız ve salonlar.' },
    language: 'Dil',
    theme: 'Tema',
    themes: { system: 'Sistem', light: 'Gündüz', dark: 'Gece' },
    guide: 'Nasıl kullanılır',
    about: 'Bu proje hakkında',
    close: 'Kapat',
  },
  chooseSalon: 'Salon seçin',
  themeToggle: { toDark: 'Gece temasına geç', toLight: 'Gündüz temasına geç' },
  about: {
    title: 'Bu proje hakkında',
    lead: 'Bu sayfa son parçada yazılacak: uygulama nasıl kullanılır, bu projede neler yapıldı, hangi diller ve araçlar kullanıldı, lisans.',
  },
  notFound: { title: 'Bu sayfa yok', back: 'Randevu ekranına dön' },
};

const en: Strings = {
  skip: 'Skip to content',
  concept: 'Concept project',
  conceptNote: 'Pintail is a fictional salon chain. This app is a concept project by flouHAN Software.',
  copyright: '© 2026 flouHAN Software. All rights reserved.',
  nav: { book: 'Book', bookings: 'Bookings', salons: 'Salons', label: 'App menu' },
  views: {
    label: 'View',
    client: 'Client',
    split: 'Side by side',
    salon: 'Salon',
    live: 'One set of data: book on the left and it lands in the salon’s book on the right.',
  },
  account: {
    open: 'My account: Elif Demir',
    title: 'My account',
    name: 'Elif Demir',
    since: 'Pintail client since 2023',
    toSalon: { title: 'Switch to salon mode', body: 'The appointment book, waitlist and hours, as the salon team sees them.' },
    toClient: { title: 'Back to client mode', body: 'Booking, your appointments and the salons.' },
    language: 'Language',
    theme: 'Theme',
    themes: { system: 'System', light: 'Light', dark: 'Dark' },
    guide: 'How it works',
    about: 'About this project',
    close: 'Close',
  },
  chooseSalon: 'Choose a salon',
  themeToggle: { toDark: 'Switch to dark theme', toLight: 'Switch to light theme' },
  about: {
    title: 'About this project',
    lead: 'Written in the final part: how to use the app, what was built, the languages and tools, and the licence.',
  },
  notFound: { title: 'This page doesn’t exist', back: 'Back to booking' },
};

export const strings: Record<Lang, Strings> = { tr, en };
