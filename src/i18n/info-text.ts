import type { Lang } from '@/i18n/strings';

// The welcome tag, the guide and "About this project". Turkish and English are written separately.

type Try = { title: string; time: string; how: string; look: string; go: string };
type Row = { name: string; detail: string };

export type InfoText = {
  welcome: {
    label: string;
    kicker: string;
    title: string;
    body: { split: string; wide: string; phone: string };
    first: { split: string; phone: string };
    guide: string;
    about: string;
    close: string;
  };
  guide: {
    title: string;
    lead: string;
    screens: string;
    client: string;
    salon: string;
    clientRows: Row[];
    salonRows: Row[];
    views: { desktop: string; phone: string };
    tries: string;
    triesLead: string;
    look: string;
    list: Try[];
    notes: string;
    noteRows: string[];
    reset: { open: string; body: string; yes: string; no: string; done: string };
    about: string;
  };
  about: {
    title: string;
    lead: string;
    use: string;
    useSteps: string[];
    fullGuide: string;
    skills: string;
    skillRows: Row[];
    tools: string;
    toolRows: Row[];
    uses: string;
    useRows: Row[];
    later: string;
    laterRows: string[];
    licence: string;
    licenceText: string;
  };
};

const tr: InfoText = {
  welcome: {
    label: 'Tanıtım kartı',
    kicker: 'Konsept çalışma · flouHAN Software',
    title: 'Müşteri randevu alır, salon defterinde görür.',
    body: {
      split: 'Pintail, New York’ta altı şubesi olan kurgusal bir kuaför zinciri. Solda müşteri uygulaması, sağda salonun randevu defteri var; ikisi aynı veriyi kullanır.',
      wide: 'Pintail, New York’ta altı şubesi olan kurgusal bir kuaför zinciri. Salonun tarafına üstteki “Salon” seçimiyle geçebilirsiniz.',
      phone: 'Pintail, New York’ta kurgusal bir kuaför zinciri.',
    },
    first: {
      split: 'Önce şunu deneyin: soldan bir saat seçip randevu alın, sağdaki deftere düştüğünü görün.',
      phone: 'Önce şunu deneyin: bir saat etiketine dokunup randevu alın.',
    },
    guide: 'Nasıl kullanılır',
    about: 'Bu proje hakkında',
    close: 'Kartı kapat',
  },
  guide: {
    title: 'Nasıl kullanılır',
    lead: 'Pintail, New York’ta altı şubesi olan kurgusal bir kuaför zinciri. Müşteri telefondan hizmet, uzman ve saat seçip randevu alır. Salon aynı randevuyu kendi defterinde görür; iptal edilen saati bekleyen birine verir.',
    screens: 'Ekranlar',
    client: 'Müşteri tarafı',
    salon: 'Salon tarafı',
    clientRows: [
      { name: 'Randevu al', detail: 'Sıradaki randevunuzun bileti, hizmetler ve her birinin ilk boş saatleri.' },
      { name: 'Randevularım', detail: 'Yaklaşan ve geçmiş randevular. Saati değiştirme ve iptal buradan.' },
      { name: 'Salonlar', detail: 'Harita, salon sayfaları, uzmanlar ve salon seçimi.' },
    ],
    salonRows: [
      { name: 'Defter', detail: 'Günün randevuları uzman uzman. Hafta görünümü, “gelmedi” işareti ve boşalan saatler.' },
      { name: 'Bekleme', detail: 'Bekleme listesi ve boşalan saat teklifleri, kalan süreleriyle.' },
      { name: 'Saatler', detail: 'Açılış saatleri, uzmanların çalıştığı günler ve izin ekleme.' },
    ],
    views: {
      desktop: 'Üstteki seçimle yalnız müşteri tarafını, yalnız salonu ya da ikisini yan yana görürsünüz.',
      phone: 'Telefonda salonun tarafına sağ alttaki “E” düğmesiyle açılan Hesabım’dan geçilir.',
    },
    tries: 'Önce bunları deneyin',
    triesLead: 'Her biri bir iki dakika sürer. Sırayla yaparsanız biri ötekinin sonucunu gösterir.',
    look: 'Neye bakın',
    list: [
      {
        title: 'Randevu alın',
        time: '1 dk',
        how: 'Randevu al ekranında bir saat etiketine dokunun, uzmanı seçin ve onaylayın.',
        look: '“Fark etmez” seçiliyse kime atandığınız yazar. Masaüstünde randevu sağdaki deftere “Yeni · uygulamadan” diye düşer. “Takvime ekle” gerçek bir takvim dosyası indirir.',
        go: 'Randevu al',
      },
      {
        title: 'Kaş randevunuzu iptal edin',
        time: '1 dk',
        how: 'Randevularım’da biletteki “İptal et”e dokunun ve onaylayın.',
        look: 'Ücretsiz iptal için son saat yazar. Boşalan saat bekleme listesindeki Mina T.’ye 15 dakikalığına teklif edilir; defterde kesik çerçeveyle görünür.',
        go: 'Randevularım',
      },
      {
        title: 'Boşalan saati birine verin',
        time: '1 dk',
        how: 'Salonun defterinde kesik çerçeveli saate dokunun, listeden birine “Randevu ver”i seçin.',
        look: 'Kişi defterde “Bekleme listesinden” diye işaretlenir; bekleme listesinde “Randevuya geçti” olur.',
        go: 'Defteri aç',
      },
      {
        title: 'Bir uzmana izin ekleyin',
        time: '2 dk',
        how: 'Saatler bölümünde bir uzmanın yanındaki “İzin ekle”ye dokunun, gün ve süre seçin.',
        look: 'Hafta görünümünde o günler “İzinli” olur. Müşteri tarafında o uzmana o günlerde saat çıkmaz.',
        go: 'Saatler',
      },
    ],
    notes: 'Bilmeniz gerekenler',
    noteRows: [
      'Salonlar, uzmanlar ve müşteriler kurgusal. Takvim gerçek: saatler New York’a göre işler, resmî tatillerde salonlar kapalıdır.',
      'Yaptıklarınız yalnız bu tarayıcıda saklanır, hiçbir yere gönderilmez.',
      'Bu demoda ödeme, SMS ve bildirim yok; ilgili yerlerde bu açıkça yazar.',
    ],
    reset: {
      open: 'Demoyu sıfırla',
      body: 'Aldığınız randevular, iptaller, bekleme kayıtları, “gelmedi” işaretleri ve izinler silinir. Dil ve tema kalır.',
      yes: 'Evet, sıfırla',
      no: 'Vazgeç',
      done: 'Demo ilk hâline döndü.',
    },
    about: 'Bu proje hakkında',
  },
  about: {
    title: 'Bu proje hakkında',
    lead: 'Pintail, flouHAN Software’in konsept çalışmasıdır: New York’ta altı şubeli kurgusal bir kuaför zinciri için randevu uygulaması. Müşterinin telefonu ve salonun defteri aynı veriyi kullanır.',
    use: 'Nasıl kullanılır',
    useSteps: [
      'Randevu al ekranında bir hizmetin ilk boş saatine dokunun.',
      'Uzmanı ve saati seçip onaylayın; bilet ana ekranın en üstüne gelir.',
      'Biletten saati değiştirin ya da iptal edin.',
      'Salon tarafında randevunun deftere düştüğünü, boşalan saatin bekleyen birine gittiğini görün.',
    ],
    fullGuide: 'Rehberin tamamı',
    skills: 'Bu projede yapılan işler',
    skillRows: [
      { name: 'Mobil uygulama geliştirme', detail: 'React Native ve Expo ile yazıldı. Bu demo aynı kodun web çıktısıdır; uygulama mağazada değildir.' },
      { name: 'Müsaitlik hesabı', detail: 'Boş saatler 15 dakikalık ızgarada; uzmanın çalışma saati, molası, izni, resmî tatiller ve en az 60 dakika önceden alma kuralı birlikte hesaplanır.' },
      { name: 'Takvim ve saat dilimi', detail: 'Saatler New York’a göre. ABD tatilleri her yıl için hesaplanır (Şükran Günü kasımın dördüncü perşembesi). “Takvime ekle” .ics dosyası üretir.' },
      { name: 'İş kuralları', detail: 'Ücretsiz iptal için son saat, geç iptalde %50 ücret, boşalan saatin bekleme listesine 15 dakikalığına teklif edilmesi, “gelmedi” işareti.' },
      { name: 'Veri modelleme ve tohum veri', detail: '6 salon, 43 uzman, 26 hizmet. Her günün defteri tekrarlanabilir biçimde üretilir; aynı gün her açılışta aynı randevuları gösterir.' },
      { name: 'Durum yönetimi ve yerel kayıt', detail: 'Müşteri ve salon aynı kaydı paylaşır. Randevular, iptaller, bekleme kayıtları ve izinler cihazda saklanır.' },
      { name: 'Harita ve vektör çizim', detail: 'New York haritası SVG ile elle çizildi; kemer biçimli iğneler ve mesafe hesabı.' },
      { name: 'Duyarlı arayüz', detail: 'Telefon, tablet ve masaüstü için ayrı kabuk. Masaüstünde müşteri uygulaması ve salon defteri yan yana.' },
      { name: 'Erişilebilirlik (WCAG 2.1 AA)', detail: 'Ekran okuyucu adları, odak yönetimi, en küçük yazı 14 px, telefonda en küçük dokunma hedefi 44 px.' },
      { name: 'İki dilli arayüz', detail: 'Türkçe ve İngilizce ayrı ayrı yazıldı. Saat, tarih ve mesafe her dilin kendi alışkanlığıyla: 14.30 ve km, 2:30 PM ve mil.' },
      { name: 'Test otomasyonu', detail: 'Playwright ile uçtan uca denemeler: her ekran yedi genişlikte, Türkçe açık ve İngilizce koyu temada; axe ile erişilebilirlik taraması; ayrıca veri denetimi.' },
    ],
    tools: 'Diller ve araçlar',
    toolRows: [
      { name: 'Dil', detail: 'TypeScript' },
      { name: 'Arayüz', detail: 'React Native 0.88, React 19' },
      { name: 'Uygulama çatısı', detail: 'Expo SDK 58, Expo Router' },
      { name: 'Çizim', detail: 'react-native-svg' },
      { name: 'Kayıt', detail: 'AsyncStorage' },
      { name: 'Yazı tipleri', detail: 'Gloock, Schibsted Grotesk' },
      { name: 'Test', detail: 'Playwright, axe-core, Node.js betikleri' },
    ],
    uses: 'Bu yapıyla neler yapılabilir',
    useRows: [
      { name: 'Kuaför, berber, güzellik ve tırnak salonları', detail: 'Tek koltuklu bir stüdyodan çok şubeli bir zincire kadar.' },
      { name: 'Klinikler', detail: 'Fizyoterapi, diş, diyetisyen: farklı seans süreleri ve uzman takvimleri.' },
      { name: 'Spor ve eğitim', detail: 'Kort ve stüdyo kiralama, özel ders, kontenjanlı grup dersleri.' },
      { name: 'Bireysel işler', detail: 'Kişisel antrenör, fotoğrafçı, danışman ya da öğretmen için kendi randevu uygulaması.' },
    ],
    later: 'Eklenebilecekler (bu demoda yok)',
    laterRows: [
      'Sunucu, müşteri hesapları ve çok kullanıcılı salon girişi',
      'Çevrim içi ödeme ve kapora',
      'SMS ve bildirimle hatırlatma',
      'Google ve Apple takvimiyle eşitleme',
      'App Store ve Google Play’de yayın',
    ],
    licence: 'Lisans',
    licenceText: 'Tasarım ve kaynak kod flouHAN Software’e aittir. Kaynak kod incelenmek için yayımlanır; izinsiz kopyalanamaz, değiştirilemez ve kullanılamaz.',
  },
};

const en: InfoText = {
  welcome: {
    label: 'Introduction',
    kicker: 'Concept project · flouHAN Software',
    title: 'A client books, and the salon sees it in its book.',
    body: {
      split: 'Pintail is a fictional hair salon chain with six locations in New York. The client app is on the left, the salon’s appointment book on the right, and both run on the same data.',
      wide: 'Pintail is a fictional hair salon chain with six locations in New York. Switch to the salon’s side with “Salon” at the top.',
      phone: 'Pintail is a fictional New York hair salon chain.',
    },
    first: {
      split: 'Try this first: book a time on the left and watch it land in the book on the right.',
      phone: 'Try this first: tap a time tag and book it.',
    },
    guide: 'How it works',
    about: 'About this project',
    close: 'Close this card',
  },
  guide: {
    title: 'How it works',
    lead: 'Pintail is a fictional hair salon chain with six locations in New York. Clients pick a service, a stylist and a time on their phone. The salon sees the same appointment in its book, and hands a cancelled slot to someone on the waitlist.',
    screens: 'Screens',
    client: 'The client’s side',
    salon: 'The salon’s side',
    clientRows: [
      { name: 'Book', detail: 'Your next appointment as a ticket, the services, and the first free times for each.' },
      { name: 'Bookings', detail: 'Upcoming and past appointments. Change the time or cancel from here.' },
      { name: 'Salons', detail: 'The map, each salon’s page, its stylists, and choosing your salon.' },
    ],
    salonRows: [
      { name: 'Book', detail: 'The day’s appointments, stylist by stylist. Week view, no-shows and freed slots.' },
      { name: 'Waitlist', detail: 'Who is waiting, and the live offers for freed slots with time left.' },
      { name: 'Hours', detail: 'Opening hours, who works which days, and time off.' },
    ],
    views: {
      desktop: 'The switch at the top shows the client’s side, the salon’s, or both side by side.',
      phone: 'On a phone, the salon’s side is in My account, the “E” at the bottom right.',
    },
    tries: 'Try these first',
    triesLead: 'Each takes a minute or two. Done in order, each one shows the result of the last.',
    look: 'What to look for',
    list: [
      {
        title: 'Book an appointment',
        time: '1 min',
        how: 'On Book, tap a time tag, choose a stylist and confirm.',
        look: 'With “Anyone” chosen, it tells you who you got. On a desktop the booking lands in the book on the right as “New · from the app”. “Add to calendar” downloads a real calendar file.',
        go: 'Book',
      },
      {
        title: 'Cancel your brow appointment',
        time: '1 min',
        how: 'In Bookings, tap “Cancel” on the ticket and confirm.',
        look: 'It states the free-cancellation deadline. The freed slot is offered to Mina T. on the waitlist for 15 minutes and shows in the book with a dashed edge.',
        go: 'Bookings',
      },
      {
        title: 'Give a freed slot to someone',
        time: '1 min',
        how: 'In the salon’s book, tap the dashed slot and choose “Book them in” for someone on the list.',
        look: 'The booking is marked “From the waitlist”, and the person shows as “Booked in” on the waitlist.',
        go: 'Open the book',
      },
      {
        title: 'Give a stylist time off',
        time: '2 min',
        how: 'In Hours, tap “Add time off” next to a stylist, then pick the days.',
        look: 'The week view shows those days as “Off”, and clients can no longer book that stylist on them.',
        go: 'Hours',
      },
    ],
    notes: 'Good to know',
    noteRows: [
      'The salons, stylists and clients are made up. The calendar is real: times run on New York time, and the salons close on public holidays.',
      'What you do is kept in this browser only and sent nowhere.',
      'There are no payments, texts or notifications in this demo, and the app says so where it matters.',
    ],
    reset: {
      open: 'Reset the demo',
      body: 'Clears your bookings, cancellations, waitlist places, no-shows and time off. Language and theme stay.',
      yes: 'Yes, reset',
      no: 'Keep it',
      done: 'The demo is back to how it started.',
    },
    about: 'About this project',
  },
  about: {
    title: 'About this project',
    lead: 'Pintail is a concept project by flouHAN Software: a booking app for a fictional hair salon chain with six locations in New York. The client’s phone and the salon’s book share one set of data.',
    use: 'How to use it',
    useSteps: [
      'On Book, tap the first free time of a service.',
      'Choose a stylist and a time, and confirm. The ticket moves to the top of the home screen.',
      'Change the time or cancel from the ticket.',
      'On the salon’s side, see the booking land in the book and a freed slot go to someone waiting.',
    ],
    fullGuide: 'The full guide',
    skills: 'What was built',
    skillRows: [
      { name: 'Mobile app development', detail: 'Written in React Native with Expo. This demo is the web build of the same code; the app is not in an app store.' },
      { name: 'Availability engine', detail: 'Free times on a 15-minute grid, worked out from each stylist’s hours, break and time off, public holidays, and a 60-minute minimum notice.' },
      { name: 'Calendars and time zones', detail: 'Everything runs on New York time. US holidays are calculated for any year (Thanksgiving is the fourth Thursday in November). “Add to calendar” writes an .ics file.' },
      { name: 'Business rules', detail: 'A free-cancellation deadline, a 50% late-cancellation fee, freed slots offered to the waitlist for 15 minutes, and no-shows.' },
      { name: 'Data modelling and seed data', detail: '6 salons, 43 stylists, 26 services. Each day’s book is generated reproducibly, so the same day always shows the same appointments.' },
      { name: 'State and local storage', detail: 'Client and salon share one record. Bookings, cancellations, waitlist places and time off are stored on the device.' },
      { name: 'Maps and vector drawing', detail: 'A hand-drawn SVG map of New York, arch-shaped pins and distance.' },
      { name: 'Responsive interface', detail: 'A separate frame for phone, tablet and desktop. On a desktop the client app and the salon’s book sit side by side.' },
      { name: 'Accessibility (WCAG 2.1 AA)', detail: 'Screen reader names, focus management, 14 px minimum text, 44 px minimum touch targets on phones.' },
      { name: 'Bilingual interface', detail: 'English and Turkish written separately. Times, dates and distances follow each language: 2:30 PM and miles, 14.30 and km.' },
      { name: 'Test automation', detail: 'End-to-end runs in Playwright: every screen at seven widths, in Turkish with the light theme and English with the dark, with axe accessibility scans, plus a data check.' },
    ],
    tools: 'Languages and tools',
    toolRows: [
      { name: 'Language', detail: 'TypeScript' },
      { name: 'Interface', detail: 'React Native 0.88, React 19' },
      { name: 'Framework', detail: 'Expo SDK 58, Expo Router' },
      { name: 'Drawing', detail: 'react-native-svg' },
      { name: 'Storage', detail: 'AsyncStorage' },
      { name: 'Typefaces', detail: 'Gloock, Schibsted Grotesk' },
      { name: 'Testing', detail: 'Playwright, axe-core, Node.js scripts' },
    ],
    uses: 'What this can be used for',
    useRows: [
      { name: 'Hair, barber, beauty and nail salons', detail: 'From a one-chair studio to a chain with many locations.' },
      { name: 'Clinics', detail: 'Physiotherapy, dental, nutrition: different session lengths and practitioner calendars.' },
      { name: 'Sport and teaching', detail: 'Court and studio hire, private lessons, group classes with limited places.' },
      { name: 'Independent professionals', detail: 'A booking app of your own as a personal trainer, photographer, consultant or tutor.' },
    ],
    later: 'What could be added (not in this demo)',
    laterRows: ['A server, client accounts and staff sign-in', 'Online payments and deposits', 'Text and push reminders', 'Google and Apple Calendar sync', 'Release on the App Store and Google Play'],
    licence: 'Licence',
    licenceText: 'The design and source code belong to flouHAN Software. The source is published to be read; it may not be copied, changed or used without permission.',
  },
};

export const infoText: Record<Lang, InfoText> = { tr, en };
