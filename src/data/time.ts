// Calendar helpers. Salon days and times are always New York local time.
// A day is "YYYY-MM-DD"; a time is minutes after midnight. Plain strings and numbers keep the demo free
// of device time-zone surprises (a visitor in Istanbul sees the salon's own clock).
// Data files import with explicit .ts extensions so Node can run scripts/data-check.mjs directly.

export type Day = string;

export const TZ = 'America/New_York';

export function nyNow(at: Date = new Date()): { day: Day; min: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0';
  return { day: `${get('year')}-${get('month')}-${get('day')}`, min: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function ymd(day: Day) {
  const [y, m, d] = day.split('-').map(Number);
  return { y, m, d };
}

function toUTC(day: Day) {
  const { y, m, d } = ymd(day);
  return Date.UTC(y, m - 1, d);
}

export function fromUTC(ms: number): Day {
  const dt = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`;
}

export function addDays(day: Day, n: number): Day {
  return fromUTC(toUTC(day) + n * 86400000);
}

export function diffDays(a: Day, b: Day) {
  return Math.round((toUTC(a) - toUTC(b)) / 86400000);
}

// 0 = Sunday ... 6 = Saturday
export function weekday(day: Day) {
  return new Date(toUTC(day)).getUTCDay();
}

export function makeDay(y: number, m: number, d: number): Day {
  return fromUTC(Date.UTC(y, m - 1, d));
}

// nth weekday of a month, e.g. the 4th Thursday of November
export function nthWeekday(y: number, m: number, wd: number, n: number): Day {
  const first = makeDay(y, m, 1);
  const offset = (wd - weekday(first) + 7) % 7;
  return addDays(first, offset + (n - 1) * 7);
}

export const hm = (h: number, m = 0) => h * 60 + m;
