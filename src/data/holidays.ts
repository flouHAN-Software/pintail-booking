import { addDays, hm, makeDay, nthWeekday, ymd, type Day } from './time.ts';

export type Text = { tr: string; en: string };

export type Closure = { day: Day; name: Text; closed: boolean; closeAt?: number };

// Days every Pintail salon closes or shortens, worked out for any year so the demo never goes stale.
export function holidaysOf(year: number): Closure[] {
  return [
    { day: makeDay(year, 1, 1), name: { tr: 'Yılbaşı', en: 'New Year’s Day' }, closed: true },
    { day: makeDay(year, 7, 4), name: { tr: 'Bağımsızlık Günü', en: 'Independence Day' }, closed: true },
    { day: nthWeekday(year, 11, 4, 4), name: { tr: 'Şükran Günü', en: 'Thanksgiving' }, closed: true },
    { day: makeDay(year, 12, 24), name: { tr: 'Noel arifesi', en: 'Christmas Eve' }, closed: false, closeAt: hm(15) },
    { day: makeDay(year, 12, 25), name: { tr: 'Noel', en: 'Christmas Day' }, closed: true },
    { day: makeDay(year, 12, 31), name: { tr: 'Yılbaşı gecesi', en: 'New Year’s Eve' }, closed: false, closeAt: hm(16) },
  ];
}

export function closureOn(day: Day): Closure | undefined {
  return holidaysOf(ymd(day).y).find((h) => h.day === day);
}

// Closures and short days from `day` up to `days` days ahead (shown on the salon screen).
export function closuresAhead(day: Day, days: number): Closure[] {
  const last = addDays(day, days);
  const { y } = ymd(day);
  return [...holidaysOf(y), ...holidaysOf(y + 1)].filter((h) => h.day >= day && h.day <= last);
}
