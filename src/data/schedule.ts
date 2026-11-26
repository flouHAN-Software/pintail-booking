import { closureOn, type Closure } from './holidays.ts';
import { salonById, type Salon } from './salons.ts';
import type { Leave, Staff } from './staff.ts';
import { addDays, diffDays, weekday, type Day } from './time.ts';

// Opening hours, holidays, staff days, breaks and leave combined into one working window per day.

export type Ctx = { today: Day; nowMin: number };

export type DayHours = { open: number; close: number; closure?: Closure } | { closed: true; closure?: Closure };

export function salonDay(salon: Salon, day: Day): DayHours {
  const closure = closureOn(day);
  if (closure?.closed) return { closed: true, closure };
  const h = salon.hours[weekday(day)];
  if (!h) return { closed: true };
  const close = closure?.closeAt ? Math.min(h[1], closure.closeAt) : h[1];
  return { open: h[0], close, closure };
}

export function isOpen(d: DayHours): d is { open: number; close: number; closure?: Closure } {
  return !('closed' in d);
}

export function leaveOn(st: Staff, day: Day, today: Day): Leave | undefined {
  const n = diffDays(day, today);
  return st.leave?.find((l) => n >= l.from && n < l.from + l.days);
}

export type Window = { start: number; end: number; breakStart: number; breakEnd: number };

export function staffWindow(st: Staff, day: Day, today: Day): Window | null {
  const d = salonDay(salonById[st.salon], day);
  if (!isOpen(d)) return null;
  if (!st.days.includes(weekday(day))) return null;
  if (leaveOn(st, day, today)) return null;
  const start = Math.max(d.open, st.window?.[0] ?? 0);
  const end = Math.min(d.close, st.window?.[1] ?? 24 * 60);
  if (end - start < 60) return null;
  const inside = st.breakAt > start && st.breakAt + st.breakMin < end;
  return {
    start,
    end,
    breakStart: inside ? st.breakAt : end,
    breakEnd: inside ? st.breakAt + st.breakMin : end,
  };
}

// Next (dir 1) or previous (dir -1) day from `day` on which this person works, `day` included.
export function nearestWorkday(st: Staff, day: Day, dir: 1 | -1, today: Day): Day {
  for (let i = 0; i < 21; i++) {
    const d = addDays(day, i * dir);
    if (staffWindow(st, d, today)) return d;
  }
  return day;
}

export type SalonNow =
  | { open: true; close: number; closure?: Closure }
  | { open: false; closure?: Closure; weekly: boolean; next?: { day: Day; open: number } };

// Is the salon open right now, and if not, why and when does it open next?
export function salonNow(salon: Salon, ctx: Ctx): SalonNow {
  const d = salonDay(salon, ctx.today);
  if (isOpen(d) && ctx.nowMin >= d.open && ctx.nowMin < d.close) return { open: true, close: d.close, closure: d.closure };
  let next: { day: Day; open: number } | undefined;
  if (isOpen(d) && ctx.nowMin < d.open) next = { day: ctx.today, open: d.open };
  for (let i = 1; !next && i < 15; i++) {
    const day = addDays(ctx.today, i);
    const n = salonDay(salon, day);
    if (isOpen(n)) next = { day, open: n.open };
  }
  return { open: false, closure: d.closure?.closed ? d.closure : undefined, weekly: !isOpen(d) && !d.closure, next };
}

// First day from `day` (included) on which the salon opens.
export function nextOpenDay(salon: Salon, day: Day): Day {
  for (let i = 0; i < 15; i++) {
    const d = addDays(day, i);
    if (isOpen(salonDay(salon, d))) return d;
  }
  return day;
}
