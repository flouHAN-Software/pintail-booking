import type { ToneKey } from '../theme/tokens.ts';
import type { Text } from './holidays.ts';

// Service menu. Hair prices depend on the stylist's level, as in most New York salons.
// Levels and prices were set against public New York price lists (Nov 2026):
// cut and blow-dry $65-300, blow-dry $40-120, root colour $100-200, balayage $170-775.
// Pintail sits in the upper middle of those ranges.

export type Tier = 'stilist' | 'kidemli' | 'direktor';
export type Family = ToneKey;

export type Service = {
  id: string;
  family: Family;
  name: Text;
  minutes: number;
  price: number | Record<Tier, number>;
  from?: boolean; // "from" price: the final price depends on hair length and thickness
  cancelHours: number; // free cancellation up to this many hours before
  note?: Text;
};

export const families: { key: Family; name: Text }[] = [
  { key: 'kesim', name: { tr: 'Kesim ve şekillendirme', en: 'Cuts & styling' } },
  { key: 'renk', name: { tr: 'Renk', en: 'Colour' } },
  { key: 'bakim', name: { tr: 'Bakım', en: 'Treatments' } },
  { key: 'tirnak', name: { tr: 'Tırnak', en: 'Nails' } },
  { key: 'kas', name: { tr: 'Kaş ve kirpik', en: 'Brows & lashes' } },
  { key: 'makyaj', name: { tr: 'Makyaj', en: 'Make-up' } },
];

const tier = (stilist: number, kidemli: number, direktor: number) => ({ stilist, kidemli, direktor });

export const services: Service[] = [
  { id: 'kesim-fon', family: 'kesim', name: { tr: 'Kesim ve fön', en: 'Cut & blow-dry' }, minutes: 60, price: tier(115, 145, 185), cancelHours: 24 },
  { id: 'erkek-kesim', family: 'kesim', name: { tr: 'Erkek kesimi', en: 'Men’s cut' }, minutes: 45, price: tier(75, 90, 110), cancelHours: 24 },
  { id: 'kakul', family: 'kesim', name: { tr: 'Kakül kesimi', en: 'Fringe trim' }, minutes: 15, price: 25, cancelHours: 24 },
  { id: 'fon', family: 'kesim', name: { tr: 'Fön', en: 'Blow-dry' }, minutes: 45, price: tier(70, 80, 95), cancelHours: 24 },
  {
    id: 'topuz',
    family: 'kesim',
    name: { tr: 'Topuz ve özel gün saçı', en: 'Updo & occasion hair' },
    minutes: 60,
    price: tier(135, 155, 175),
    cancelHours: 48,
  },
  { id: 'dip-boya', family: 'renk', name: { tr: 'Dip boya', en: 'Root colour' }, minutes: 90, price: tier(135, 150, 175), cancelHours: 24 },
  {
    id: 'dip-boya-fon',
    family: 'renk',
    name: { tr: 'Dip boya ve fön', en: 'Root colour & blow-dry' },
    minutes: 120,
    price: tier(185, 205, 235),
    cancelHours: 24,
  },
  { id: 'tum-boya', family: 'renk', name: { tr: 'Tüm saç boya', en: 'All-over colour' }, minutes: 120, price: tier(165, 185, 215), cancelHours: 24 },
  {
    id: 'balyaj',
    family: 'renk',
    name: { tr: 'Balyaj', en: 'Balayage' },
    minutes: 210,
    price: tier(340, 380, 440),
    from: true,
    cancelHours: 48,
    note: {
      tr: 'İlk balyajınızsa önce 15 dakikalık ücretsiz renk danışmanlığı önerilir.',
      en: 'First balayage with us? A free 15-minute colour consultation first is a good idea.',
    },
  },
  {
    id: 'yarim-rofle',
    family: 'renk',
    name: { tr: 'Yarım röfle', en: 'Partial highlights' },
    minutes: 150,
    price: tier(210, 240, 275),
    cancelHours: 48,
  },
  { id: 'gloss', family: 'renk', name: { tr: 'Tonlama (gloss)', en: 'Gloss' }, minutes: 45, price: tier(85, 95, 110), cancelHours: 24 },
  {
    id: 'renk-danisma',
    family: 'renk',
    name: { tr: 'Renk danışmanlığı', en: 'Colour consultation' },
    minutes: 15,
    price: 0,
    cancelHours: 2,
    note: {
      tr: 'Ücretsiz. Saçınıza bakılır, gerekirse küçük bir tutamda renk denemesi yapılır.',
      en: 'Free. A colourist looks at your hair and can test the shade on a small strand.',
    },
  },
  {
    id: 'keratin',
    family: 'bakim',
    name: { tr: 'Keratin bakımı', en: 'Keratin smoothing' },
    minutes: 150,
    price: tier(350, 390, 420),
    from: true,
    cancelHours: 48,
  },
  { id: 'bag-bakim', family: 'bakim', name: { tr: 'Bağ onarıcı bakım', en: 'Bond repair treatment' }, minutes: 30, price: 55, cancelHours: 24 },
  { id: 'sac-derisi', family: 'bakim', name: { tr: 'Saç derisi bakımı', en: 'Scalp treatment' }, minutes: 30, price: 65, cancelHours: 24 },
  {
    id: 'maske-fon',
    family: 'bakim',
    name: { tr: 'Nem maskesi ve fön', en: 'Hydrating mask & blow-dry' },
    minutes: 60,
    price: tier(95, 105, 120),
    cancelHours: 24,
  },
  { id: 'kalici-oje', family: 'tirnak', name: { tr: 'Kalıcı oje', en: 'Gel manicure' }, minutes: 45, price: 55, cancelHours: 24 },
  { id: 'manikur', family: 'tirnak', name: { tr: 'Manikür', en: 'Classic manicure' }, minutes: 30, price: 35, cancelHours: 24 },
  { id: 'pedikur', family: 'tirnak', name: { tr: 'Pedikür', en: 'Classic pedicure' }, minutes: 45, price: 55, cancelHours: 24 },
  { id: 'oje-cikarma', family: 'tirnak', name: { tr: 'Kalıcı oje çıkarma', en: 'Gel removal' }, minutes: 15, price: 15, cancelHours: 24 },
  { id: 'kas-laminasyon', family: 'kas', name: { tr: 'Kaş laminasyonu', en: 'Brow lamination' }, minutes: 45, price: 95, cancelHours: 24 },
  { id: 'kas-sekil', family: 'kas', name: { tr: 'Kaş şekillendirme', en: 'Brow shaping' }, minutes: 15, price: 35, cancelHours: 24 },
  { id: 'kirpik-lifting', family: 'kas', name: { tr: 'Kirpik lifting ve boya', en: 'Lash lift & tint' }, minutes: 60, price: 110, cancelHours: 24 },
  { id: 'makyaj', family: 'makyaj', name: { tr: 'Makyaj', en: 'Event make-up' }, minutes: 60, price: 125, cancelHours: 48 },
  { id: 'gelin-prova', family: 'makyaj', name: { tr: 'Gelin makyajı provası', en: 'Bridal make-up trial' }, minutes: 90, price: 195, cancelHours: 72 },
  {
    id: 'gelin',
    family: 'makyaj',
    name: { tr: 'Gelin makyajı', en: 'Bridal make-up' },
    minutes: 90,
    price: 295,
    cancelHours: 168,
    note: { tr: 'Ücretsiz iptal düğünden 7 gün öncesine kadar.', en: 'Free cancellation up to 7 days before the wedding.' },
  },
];

export const serviceById = Object.fromEntries(services.map((s) => [s.id, s])) as Record<string, Service>;

export function priceFor(s: Service, t: Tier) {
  return typeof s.price === 'number' ? s.price : s.price[t];
}

export function priceRange(s: Service): [number, number] {
  if (typeof s.price === 'number') return [s.price, s.price];
  return [s.price.stilist, s.price.direktor];
}

export const tierName: Record<Tier, Text> = {
  stilist: { tr: 'Stilist', en: 'Stylist' },
  kidemli: { tr: 'Kıdemli', en: 'Senior' },
  direktor: { tr: 'Direktör', en: 'Director' },
};
