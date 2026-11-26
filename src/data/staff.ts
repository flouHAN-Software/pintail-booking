import type { Text } from './holidays.ts';
import type { ShadeKey } from './salons.ts';
import type { Family, Tier } from './services.ts';
import { hm } from './time.ts';

// 43 fictional people across six salons. Each works four or five days, has a break and, for hair,
// a level that sets the price. Leave is given relative to today so the demo always has some.

export type RoleKey = 'renk-direktor' | 'kidemli-renk' | 'renk' | 'kidemli-stilist' | 'stilist' | 'berber' | 'tirnak-kas' | 'tirnak' | 'makyaj';

export const roles: Record<RoleKey, Text> = {
  'renk-direktor': { tr: 'Renk direktörü', en: 'Colour director' },
  'kidemli-renk': { tr: 'Kıdemli renk uzmanı', en: 'Senior colourist' },
  renk: { tr: 'Renk uzmanı', en: 'Colourist' },
  'kidemli-stilist': { tr: 'Kıdemli stilist', en: 'Senior stylist' },
  stilist: { tr: 'Stilist', en: 'Stylist' },
  berber: { tr: 'Berber ve stilist', en: 'Barber & stylist' },
  'tirnak-kas': { tr: 'Tırnak ve kaş uzmanı', en: 'Nail & brow artist' },
  tirnak: { tr: 'Tırnak uzmanı', en: 'Nail artist' },
  makyaj: { tr: 'Makyaj sanatçısı', en: 'Make-up artist' },
};

export type Leave = { from: number; days: number; reason: Text }; // `from` = days after today

export type Staff = {
  id: string;
  salon: string;
  name: string;
  tier: Tier;
  role: RoleKey;
  families: Family[];
  shade: ShadeKey;
  days: number[]; // weekdays worked, 0 = Sunday
  window?: [number, number]; // own hours inside the salon's, if different
  breakAt: number;
  breakMin: number;
  leave?: Leave[];
};

type Row = [id: string, name: string, tier: Tier, role: RoleKey, families: Family[], shade: ShadeKey, days: number[], breakAt: number, extra?: Partial<Staff>];

const build = (salon: string, rows: Row[]): Staff[] =>
  rows.map(([id, name, tier, role, fam, shade, days, breakAt, extra]) => ({
    id,
    salon,
    name,
    tier,
    role,
    families: fam,
    shade,
    days,
    breakAt,
    breakMin: 30,
    ...extra,
  }));

export const staff: Staff[] = [
  ...build('west-village', [
    ['marisol-ortega', 'Marisol Ortega', 'direktor', 'renk-direktor', ['renk', 'bakim'], '6/34', [2, 3, 4, 5, 6], hm(13, 30), { breakMin: 45 }],
    ['imani-brooks', 'Imani Brooks', 'kidemli', 'kidemli-stilist', ['kesim', 'bakim'], '3/0', [0, 2, 3, 5, 6], hm(13)],
    [
      'theo-lindqvist',
      'Theo Lindqvist',
      'stilist',
      'stilist',
      ['kesim', 'renk'],
      '7/3',
      [2, 3, 4, 5, 6],
      hm(16),
      { window: [hm(12), hm(20)], leave: [{ from: 5, days: 5, reason: { tr: 'Yıllık izin', en: 'Annual leave' } }] },
    ],
    ['june-okafor', 'June Okafor', 'stilist', 'tirnak-kas', ['tirnak', 'kas'], 'ruj', [0, 3, 4, 5, 6], hm(14)],
    ['kenji-mori', 'Kenji Mori', 'stilist', 'stilist', ['kesim'], '3/0', [0, 2, 3, 4, 6], hm(12), { breakMin: 45 }],
    ['noor-haddad', 'Noor Haddad', 'kidemli', 'kidemli-renk', ['renk', 'bakim'], '5/5', [0, 2, 4, 5, 6], hm(14)],
    ['daniel-reyes', 'Daniel Reyes', 'stilist', 'berber', ['kesim'], '3/0', [2, 3, 4, 5], hm(13), { window: [hm(10), hm(18)] }],
    ['bea-lindgren', 'Bea Lindgren', 'kidemli', 'makyaj', ['makyaj', 'kas'], 'pudra', [0, 4, 5, 6], hm(13)],
  ]),
  ...build('williamsburg', [
    [
      'sasha-petrova',
      'Sasha Petrova',
      'direktor',
      'renk-direktor',
      ['renk', 'bakim'],
      '9/1',
      [2, 3, 4, 5, 6],
      hm(14),
      { leave: [{ from: 2, days: 2, reason: { tr: 'Eğitimde', en: 'At a training course' } }] },
    ],
    ['malik-johnson', 'Malik Johnson', 'kidemli', 'kidemli-stilist', ['kesim', 'bakim'], '3/0', [1, 3, 4, 5, 6], hm(14)],
    ['ines-laurent', 'Inès Laurent', 'stilist', 'stilist', ['kesim', 'renk'], '6/34', [0, 1, 2, 5, 6], hm(13)],
    ['rosa-delgado', 'Rosa Delgado', 'stilist', 'renk', ['renk', 'bakim'], '5/5', [0, 2, 3, 4, 6], hm(13, 30)],
    ['tomas-ruiz', 'Tomás Ruiz', 'stilist', 'berber', ['kesim'], '3/0', [1, 2, 3, 4, 5], hm(17), { window: [hm(13), hm(21)] }],
    ['hana-kim', 'Hana Kim', 'stilist', 'tirnak', ['tirnak'], 'ruj', [0, 2, 3, 5, 6], hm(14)],
    ['leo-brandt', 'Leo Brandt', 'stilist', 'stilist', ['kesim'], '7/3', [0, 3, 4, 5, 6], hm(15)],
    ['amara-nwosu', 'Amara Nwosu', 'kidemli', 'makyaj', ['makyaj', 'kas'], '3/0', [0, 1, 4, 5, 6], hm(13)],
  ]),
  ...build('park-slope', [
    ['claire-whitfield', 'Claire Whitfield', 'kidemli', 'kidemli-renk', ['renk', 'bakim'], '7/3', [2, 3, 4, 5, 6], hm(13)],
    ['callum-reid', 'Callum Reid', 'stilist', 'stilist', ['kesim'], '6/34', [0, 2, 3, 5, 6], hm(14)],
    ['mei-lin', 'Mei Lin', 'kidemli', 'kidemli-stilist', ['kesim', 'bakim'], '3/0', [0, 2, 3, 4, 6], hm(13, 30)],
    ['gabriela-souza', 'Gabriela Souza', 'stilist', 'renk', ['renk', 'bakim'], '5/5', [0, 3, 4, 5, 6], hm(14)],
    ['eli-weiss', 'Eli Weiss', 'stilist', 'stilist', ['kesim', 'renk'], '9/1', [2, 4, 5, 6], hm(13)],
    ['fatima-bello', 'Fatima Bello', 'stilist', 'tirnak-kas', ['tirnak', 'kas'], 'ruj', [0, 2, 3, 5, 6], hm(13, 30)],
    ['sela-abebe', 'Sela Abebe', 'stilist', 'stilist', ['kesim'], '3/0', [2, 3, 4, 5], hm(14)],
  ]),
  ...build('upper-west-side', [
    ['eleanor-marsh', 'Eleanor Marsh', 'direktor', 'renk-direktor', ['renk', 'bakim'], '9/1', [2, 3, 4, 5, 6], hm(13)],
    ['david-cohen', 'David Cohen', 'kidemli', 'kidemli-stilist', ['kesim', 'bakim'], '7/3', [1, 2, 3, 4, 6], hm(13, 30)],
    ['yuki-tanaka', 'Yuki Tanaka', 'stilist', 'stilist', ['kesim', 'renk'], '3/0', [1, 3, 4, 5, 6], hm(14)],
    ['carmen-vega', 'Carmen Vega', 'stilist', 'renk', ['renk', 'bakim'], '5/5', [2, 3, 5, 6], hm(13)],
    ['simone-achebe', 'Simone Achebe', 'kidemli', 'makyaj', ['makyaj', 'kas'], '3/0', [3, 4, 5, 6], hm(14)],
    ['nina-petrakis', 'Nina Petrakis', 'stilist', 'tirnak', ['tirnak'], 'pudra', [1, 2, 4, 5, 6], hm(13)],
    ['max-feld', 'Max Feld', 'stilist', 'stilist', ['kesim'], '6/34', [1, 2, 3, 5], hm(14)],
  ]),
  ...build('astoria', [
    ['eleni-papadakis', 'Eleni Papadakis', 'kidemli', 'kidemli-renk', ['renk', 'bakim'], '3/0', [2, 3, 4, 5, 6], hm(14)],
    ['nikos-andreou', 'Nikos Andreou', 'stilist', 'berber', ['kesim'], '3/0', [2, 3, 4, 5, 6], hm(13)],
    ['laila-hassan', 'Laila Hassan', 'kidemli', 'kidemli-stilist', ['kesim', 'bakim'], '5/5', [0, 2, 3, 5, 6], hm(13, 30)],
    ['bianca-rossi', 'Bianca Rossi', 'stilist', 'renk', ['renk', 'bakim'], '7/3', [0, 2, 4, 5, 6], hm(14)],
    ['dmitri-volkov', 'Dmitri Volkov', 'stilist', 'stilist', ['kesim', 'renk'], '9/1', [2, 3, 4, 6], hm(13)],
    ['ana-ribeiro', 'Ana Ribeiro', 'stilist', 'tirnak-kas', ['tirnak', 'kas'], 'pudra', [0, 2, 3, 5, 6], hm(14)],
    ['zeynep-arslan', 'Zeynep Arslan', 'kidemli', 'makyaj', ['makyaj', 'kas'], 'ruj', [0, 4, 5, 6], hm(13)],
  ]),
  ...build('long-island-city', [
    ['lucia-moretti', 'Lucia Moretti', 'direktor', 'renk-direktor', ['renk', 'bakim'], '6/34', [1, 2, 3, 4, 6], hm(13)],
    ['grace-liu', 'Grace Liu', 'kidemli', 'kidemli-stilist', ['kesim', 'bakim'], '3/0', [1, 2, 4, 5, 6], hm(12, 30)],
    ['omar-farouk', 'Omar Farouk', 'stilist', 'berber', ['kesim'], '3/0', [1, 2, 3, 4, 5], hm(12), { window: [hm(8), hm(16)] }],
    ['paige-moore', 'Paige Moore', 'stilist', 'renk', ['renk', 'bakim'], '7/3', [2, 3, 4, 5, 6], hm(13)],
    ['jiwoo-park', 'Ji-woo Park', 'stilist', 'tirnak-kas', ['tirnak', 'kas'], 'pudra', [1, 3, 4, 5, 6], hm(13)],
    ['aaron-blake', 'Aaron Blake', 'stilist', 'stilist', ['kesim', 'renk'], '9/1', [1, 2, 3, 5, 6], hm(15), { window: [hm(11), hm(19)] }],
  ]),
];

export const staffById = Object.fromEntries(staff.map((s) => [s.id, s])) as Record<string, Staff>;

export const staffOf = (salonId: string) => staff.filter((s) => s.salon === salonId);

export function initials(name: string) {
  return name.split(' ')[0][0];
}
