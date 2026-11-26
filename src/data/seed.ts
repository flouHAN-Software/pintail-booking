import type { Text } from './holidays.ts';
import { nearestWorkday, staffWindow, type Ctx } from './schedule.ts';
import { serviceById, services, type Service } from './services.ts';
import { staffById, staffOf, type Staff } from './staff.ts';
import { addDays, hm, weekday, type Day } from './time.ts';

// Demo appointments, generated the same way every time from the person and the day (seeded), so
// a screenshot today and a screenshot tomorrow show a believable, stable salon diary.

export type Status = 'booked' | 'done' | 'noshow' | 'cancelled';

export type Booking = {
  id: string;
  staffId: string;
  salonId: string;
  day: Day;
  start: number;
  minutes: number;
  serviceId: string;
  client: string;
  source: 'seed' | 'me' | 'app' | 'desk'; // desk = booked by the salon (e.g. from the waitlist)
  status?: Status; // fixed status (cancelled, no-show); otherwise worked out from the clock
  note?: Text;
  formula?: Text;
  cancelledAt?: number; // ms, when the visitor cancelled it in the app
  late?: boolean; // cancelled after the free cancellation time
  offeredTo?: string; // waitlist entry the freed slot went to
  replacedBy?: string; // moved to this booking
  fills?: string; // desk booking that fills this freed slot
  waitId?: string; // the waitlist entry it was given to
};

export const ME = 'Elif Demir';

// Fictional clients, written as salons write them in the book: first name and initial.
const CLIENTS = [
  'Hannah R.', 'Priya S.', 'Carla M.', 'Ruth A.', 'Owen T.', 'Sofia L.', 'Marcus J.', 'Dana K.', 'Leah W.', 'Grace P.',
  'Ana V.', 'Mia C.', 'Lauren H.', 'Jonah E.', 'Nora B.', 'Tess R.', 'Olivia F.', 'Rachel G.', 'Sam D.', 'Isabel N.',
  'Chris W.', 'Maya L.', 'Jordan K.', 'Emma S.', 'Daniela P.', 'Kofi A.', 'Lily Z.', 'Ben H.', 'Sara M.', 'Victoria C.',
  'Aisha B.', 'Zoe T.', 'Gabe R.', 'Julia W.', 'Hye-jin L.', 'Fiona M.', 'Diego S.', 'Claudia V.', 'Naomi G.', 'Will P.',
  'Esther K.', 'Talia B.', 'Ruby F.', 'Max O.', 'Camila D.', 'Imogen T.', 'Leila A.', 'Peter J.', 'Harper N.', 'Selin Y.',
  'Margot E.', 'Ivy C.', 'Andrés M.', 'Keisha R.', 'Paul S.', 'Nell H.', 'Rosa W.', 'Theo K.', 'Amy L.', 'Joanna B.',
];

// Weighting: everyday services are booked far more than bridal days.
const WEIGHT: Record<string, number> = {
  'kesim-fon': 6, 'erkek-kesim': 3, kakul: 1, fon: 4, topuz: 1,
  'dip-boya': 4, 'dip-boya-fon': 5, 'tum-boya': 2, balyaj: 2, 'yarim-rofle': 2, gloss: 3, 'renk-danisma': 1,
  keratin: 1, 'bag-bakim': 1, 'sac-derisi': 1, 'maske-fon': 2,
  'kalici-oje': 6, manikur: 3, pedikur: 3, 'oje-cikarma': 1,
  'kas-laminasyon': 4, 'kas-sekil': 4, 'kirpik-lifting': 3,
  makyaj: 3, 'gelin-prova': 1, gelin: 1,
};

// How full a day is, Sunday to Saturday.
const OCCUPANCY = [0.62, 0.5, 0.55, 0.58, 0.64, 0.74, 0.82];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function menuFor(st: Staff, day: Day): { s: Service; w: number }[] {
  return services
    .filter((s) => st.families.includes(s.family) && s.price !== 0)
    .filter((s) => s.id !== 'gelin' || weekday(day) === 6 || weekday(day) === 0)
    .map((s) => ({ s, w: (WEIGHT[s.id] ?? 1) * (st.role === 'berber' && s.id === 'erkek-kesim' ? 3 : 1) }));
}

function pick<T extends { w: number }>(items: T[], r: number): T {
  const total = items.reduce((a, b) => a + b.w, 0);
  let x = r * total;
  for (const it of items) {
    if ((x -= it.w) < 0) return it;
  }
  return items[items.length - 1];
}

// ---------- The visitor's own history (Elif Demir) ----------

type MineDef = { key: string; staffId: string; serviceId: string; offset: number; time: number; status?: Status; note?: Text; formula?: Text };

const MINE: MineDef[] = [
  { key: 'oje', staffId: 'june-okafor', serviceId: 'kalici-oje', offset: -130, time: hm(17, 30) },
  {
    key: 'kesim',
    staffId: 'imani-brooks',
    serviceId: 'kesim-fon',
    offset: -86,
    time: hm(11),
    note: {
      tr: 'Uzun katlı kesim; uçlardan 3 cm alındı. Sonraki kesim için 8–10 hafta önerildi.',
      en: 'Long layers, 3 cm off the ends. Next cut suggested in 8 to 10 weeks.',
    },
  },
  {
    key: 'renk',
    staffId: 'marisol-ortega',
    serviceId: 'dip-boya-fon',
    offset: -44,
    time: hm(15),
    note: {
      tr: 'Dipte yaklaşık 2 cm çıkış vardı. Bir sonraki seansta uçlara gloss önerildi.',
      en: 'About 2 cm of regrowth. A gloss on the ends is suggested next time.',
    },
    formula: { tr: '6/0 + 7/43 (1:1) · %6 oksidan · 35 dk', en: '6/0 + 7/43 (1:1) · 6% developer · 35 min' },
  },
  {
    key: 'fon',
    staffId: 'theo-lindqvist',
    serviceId: 'fon',
    offset: -20,
    time: hm(12, 30),
    status: 'cancelled',
    note: { tr: 'İki gün önceden iptal edildi; ücret alınmadı.', en: 'Cancelled two days ahead, no charge.' },
  },
  { key: 'kas', staffId: 'june-okafor', serviceId: 'kas-laminasyon', offset: 6, time: hm(17, 15) },
];

let mineCache: { today: Day; list: Booking[] } | null = null;

export function myBookings(ctx: Ctx): Booking[] {
  if (mineCache?.today === ctx.today) return mineCache.list;
  const list = MINE.map((m) => {
    const st = staffById[m.staffId];
    const day = nearestWorkday(st, addDays(ctx.today, m.offset), m.offset < 0 ? -1 : 1, ctx.today);
    const w = staffWindow(st, day, ctx.today);
    const minutes = serviceById[m.serviceId].minutes;
    let start = m.time;
    if (w) start = Math.min(Math.max(start, w.start), w.end - minutes);
    if (w && start < w.breakEnd && start + minutes > w.breakStart) start = w.breakEnd;
    return {
      id: `me-${m.key}`,
      staffId: st.id,
      salonId: st.salon,
      day,
      start,
      minutes,
      serviceId: m.serviceId,
      client: ME,
      source: 'me' as const,
      status: m.status,
      note: m.note,
      formula: m.formula,
    };
  });
  mineCache = { today: ctx.today, list };
  return list;
}

// ---------- Everyone else's appointments ----------

const rawCache = new Map<string, Booking[]>();
const dayCache = new Map<string, Booking[]>();

// The diary as booked, before the one cancellation that feeds the waitlist demo.
function rawDay(st: Staff, day: Day, ctx: Ctx): Booking[] {
  const key = `${st.id}|${day}|${ctx.today}`;
  const hit = rawCache.get(key);
  if (hit) return hit;
  const w = staffWindow(st, day, ctx.today);
  const out: Booking[] = [];
  // A working day under a quarter booked reads as a broken demo, not a quiet day: draw it again.
  const work = w ? w.end - w.start - (w.breakEnd - w.breakStart) : 0;
  for (let attempt = 0; w && attempt < 4; attempt++) {
    out.length = 0;
    const mine = myBookings(ctx).filter((b) => b.staffId === st.id && b.day === day && b.status !== 'cancelled');
    const r = rng(hash(attempt ? `${st.id}|${day}|${attempt}` : `${st.id}|${day}`));
    const menu = menuFor(st, day);
    const occ = OCCUPANCY[weekday(day)];
    // Salons keep some long stretches open for long colour, treatment and bridal work.
    let hold: [number, number] = [-1, -1];
    if (st.families.some((f) => f === 'renk' || f === 'bakim' || f === 'makyaj') && r() < 0.32) {
      const parts: [number, number][] = [
        [w.breakEnd, w.end],
        [w.start, w.breakStart],
      ];
      const p = parts.find(([a, b]) => b - a >= 225);
      if (p) hold = [p[0], Math.min(p[1], p[0] + 240)];
    }
    const clashes = (a: number, b: number) =>
      (a < w.breakEnd && b > w.breakStart) || mine.some((m) => a < m.start + m.minutes && b > m.start);
    let t = w.start;
    while (t < w.end) {
      if (t >= w.breakStart && t < w.breakEnd) {
        t = w.breakEnd;
        continue;
      }
      if (t >= hold[0] && t < hold[1]) {
        t = hold[1];
        continue;
      }
      const m = mine.find((x) => t >= x.start && t < x.start + x.minutes);
      if (m) {
        t = m.start + m.minutes;
        continue;
      }
      if (menu.length && r() < occ) {
        const s = pick(menu, r()).s;
        const end = t + s.minutes;
        if (end <= w.end && !clashes(t, end) && !(t < hold[1] && end > hold[0])) {
          out.push({
            id: `${st.id}-${day}-${t}`,
            staffId: st.id,
            salonId: st.salon,
            day,
            start: t,
            minutes: s.minutes,
            serviceId: s.id,
            client: CLIENTS[Math.floor(r() * CLIENTS.length)],
            source: 'seed',
            status: day < ctx.today && r() < 0.03 ? 'noshow' : undefined,
          });
          t = end;
          continue;
        }
      }
      // Mostly short gaps, now and then a longer free stretch, as in a real diary.
      t += r() < 0.16 ? 60 + 15 * Math.floor(r() * 8) : 15 * (1 + Math.floor(r() * 2));
    }
    if (out.reduce((n, b) => n + b.minutes, 0) + mine.reduce((n, b) => n + b.minutes, 0) >= work * 0.25) break;
  }
  rawCache.set(key, out);
  return out;
}

export function seedDay(st: Staff, day: Day, ctx: Ctx): Booking[] {
  const key = `${st.id}|${day}|${ctx.today}`;
  const hit = dayCache.get(key);
  if (hit) return hit;
  const f = freedSlot(ctx);
  const out = rawDay(st, day, ctx).map((b) => (f && b.id === f.id ? { ...b, status: 'cancelled' as const, note: CANCELLED_NOTE } : b));
  dayCache.set(key, out);
  return out;
}

const CANCELLED_NOTE: Text = {
  tr: 'Müşteri uygulamadan iptal etti; saat bekleme listesine teklif edildi.',
  en: 'Cancelled by the client in the app; the slot went to the waitlist.',
};

export function statusOf(b: Booking, ctx: Ctx): Status {
  if (b.status) return b.status;
  if (b.day < ctx.today || (b.day === ctx.today && b.start + b.minutes <= ctx.nowMin)) return 'done';
  return 'booked';
}

// ---------- Waitlist ----------

export type WaitEntry = {
  id: string;
  salonId: string;
  client: string;
  serviceId: string;
  staffId?: string; // a named stylist, or anyone
  want: Text;
  addedDaysAgo: number;
  state: 'waiting' | 'offered' | 'expired' | 'booked';
  offer?: { bookingId: string; day: Day; start: number; staffId: string; holdMin: number; sentMinAgo: number; sentAt?: number };
  expiredNote?: Text;
};

// The slot Fresha-style waitlists exist for: an appointment cancelled on the next open day at
// West Village, now offered to the first person waiting. Found from the seeded diary.
const freedCache = new Map<string, Booking | null>();
export function freedSlot(ctx: Ctx): Booking | null {
  if (freedCache.has(ctx.today)) return freedCache.get(ctx.today) ?? null;
  let found: Booking | null = null;
  const colourists = staffOf('west-village').filter((s) => s.families.includes('renk'));
  for (let i = 1; i < 10 && !found; i++) {
    const day = addDays(ctx.today, i);
    for (const st of colourists) {
      const b = rawDay(st, day, ctx).find((x) => serviceById[x.serviceId].family === 'renk' && x.start >= hm(12));
      if (b) {
        found = b;
        break;
      }
    }
  }
  freedCache.set(ctx.today, found);
  return found;
}

export function waitlist(salonId: string, ctx: Ctx): WaitEntry[] {
  if (salonId === 'west-village') {
    const f = freedSlot(ctx);
    return [
      {
        id: 'w-nadia',
        salonId,
        client: 'Nadia H.',
        serviceId: f?.serviceId ?? 'dip-boya-fon',
        want: { tr: 'Hafta içi, 12.00’den sonra', en: 'Weekdays after noon' },
        addedDaysAgo: 3,
        state: f ? 'offered' : 'waiting',
        offer: f ? { bookingId: f.id, day: f.day, start: f.start, staffId: f.staffId, holdMin: 15, sentMinAgo: 3 } : undefined,
      },
      { id: 'w-rebecca', salonId, client: 'Rebecca S.', serviceId: 'kesim-fon', staffId: 'imani-brooks', want: { tr: 'Cumartesi sabahları', en: 'Saturday mornings' }, addedDaysAgo: 6, state: 'waiting' },
      { id: 'w-andre', salonId, client: 'Andre P.', serviceId: 'erkek-kesim', want: { tr: 'Bu hafta, herhangi bir saat', en: 'Any time this week' }, addedDaysAgo: 1, state: 'waiting' },
      { id: 'w-mina', salonId, client: 'Mina T.', serviceId: 'kas-laminasyon', staffId: 'june-okafor', want: { tr: 'Hafta içi akşamları', en: 'Weekday evenings' }, addedDaysAgo: 4, state: 'waiting' },
      {
        id: 'w-yasmin',
        salonId,
        client: 'Yasmin K.',
        serviceId: 'balyaj',
        staffId: 'marisol-ortega',
        want: { tr: 'Önümüzdeki üç hafta, hafta içi', en: 'Weekdays in the next three weeks' },
        addedDaysAgo: 9,
        state: 'waiting',
      },
      {
        id: 'w-chloe',
        salonId,
        client: 'Chloe B.',
        serviceId: 'kalici-oje',
        staffId: 'june-okafor',
        want: { tr: 'En yakın gün', en: 'The soonest day' },
        addedDaysAgo: 2,
        state: 'expired',
        expiredNote: { tr: 'Teklif edilen saati 15 dakika içinde almadı.', en: 'Didn’t take the offered slot within 15 minutes.' },
      },
    ];
  }
  // Other salons: a short list each, so the screen is never empty when switching salons.
  const r = rng(hash(salonId));
  const people = staffOf(salonId);
  return ['Aria', 'Ben', 'Cleo'].slice(0, 2 + Math.floor(r() * 2)).map((first, i) => {
    const st = people[Math.floor(r() * people.length)];
    const s = services.filter((x) => st.families.includes(x.family) && x.price !== 0);
    return {
      id: `w-${salonId}-${i}`,
      salonId,
      client: `${first} ${'MNPRST'[Math.floor(r() * 6)]}.`,
      serviceId: s[Math.floor(r() * s.length)].id,
      staffId: r() < 0.5 ? st.id : undefined,
      want: [
        { tr: 'Hafta sonu', en: 'Weekends' },
        { tr: 'Akşam, 17.00’den sonra', en: 'Evenings after 5 PM' },
        { tr: 'En yakın gün', en: 'The soonest day' },
      ][i % 3],
      addedDaysAgo: 1 + Math.floor(r() * 7),
      state: 'waiting' as const,
    };
  });
}

