import { salonById } from './salons.ts';
import { salonDay, isOpen, staffWindow, type Ctx } from './schedule.ts';
import { myBookings, seedDay, type Booking } from './seed.ts';
import { serviceById, priceFor } from './services.ts';
import { staffById, staffOf } from './staff.ts';
import { addDays, type Day } from './time.ts';

// Free times for a service, worked out from opening hours, holidays, the person's days, break and
// leave, the seeded diary, the visitor's own bookings and the clock. 15-minute grid; nothing can be
// booked less than an hour from now.

export const STEP = 15;

// Time off entered by the salon in the app (absolute dates). Existing appointments stay; no new ones.
export type DeskLeave = { id: string; staffId: string; from: Day; days: number; reason: 'annual' | 'training' | 'sick' };

export function deskLeaveOn(staffId: string, day: Day, leaves: DeskLeave[]) {
  return leaves.find((l) => l.staffId === staffId && day >= l.from && day <= addDays(l.from, l.days - 1));
}
export const LEAD_MIN = 60;

export type Slot = { day: Day; start: number; staff: string[] };

function busy(staffId: string, day: Day, ctx: Ctx, extra: Booking[], cancelled: string[]) {
  const st = staffById[staffId];
  return [
    ...seedDay(st, day, ctx),
    ...myBookings(ctx).filter((b) => b.staffId === staffId && b.day === day),
    ...extra.filter((b) => b.staffId === staffId && b.day === day),
  ].filter((b) => b.status !== 'cancelled' && !cancelled.includes(b.id));
}

export function slotsOn(o: { serviceId: string; salonId: string; staffId?: string; day: Day; ctx: Ctx; extra?: Booking[]; cancelled?: string[]; leaves?: DeskLeave[] }): Slot[] {
  const svc = serviceById[o.serviceId];
  if (!isOpen(salonDay(salonById[o.salonId], o.day))) return [];
  const people = staffOf(o.salonId).filter((s) => s.families.includes(svc.family) && (!o.staffId || s.id === o.staffId));
  const earliest = o.day === o.ctx.today ? Math.ceil((o.ctx.nowMin + LEAD_MIN) / STEP) * STEP : 0;
  const byStart = new Map<number, string[]>();
  for (const st of people) {
    const w = staffWindow(st, o.day, o.ctx.today);
    if (!w || deskLeaveOn(st.id, o.day, o.leaves ?? [])) continue;
    const taken = busy(st.id, o.day, o.ctx, o.extra ?? [], o.cancelled ?? []);
    for (let t = Math.max(w.start, earliest); t + svc.minutes <= w.end; t += STEP) {
      const end = t + svc.minutes;
      if (t < w.breakEnd && end > w.breakStart) continue;
      if (taken.some((b) => t < b.start + b.minutes && end > b.start)) continue;
      byStart.set(t, [...(byStart.get(t) ?? []), st.id]);
    }
  }
  return [...byStart.entries()].sort((a, b) => a[0] - b[0]).map(([start, staff]) => ({ day: o.day, start, staff }));
}

// The next free times across the coming days (Zocdoc-style: shown right next to each service).
export function firstFree(o: { serviceId: string; salonId: string; staffId?: string; ctx: Ctx; count?: number; days?: number; extra?: Booking[]; cancelled?: string[]; leaves?: DeskLeave[] }): Slot[] {
  const out: Slot[] = [];
  const count = o.count ?? 3;
  for (let i = 0; i < (o.days ?? 21) && out.length < count; i++) {
    const day = addDays(o.ctx.today, i);
    const s = slotsOn({ ...o, day });
    // Spread the suggestions out a little: no two within the same hour.
    for (const x of s) {
      if (out.length >= count) break;
      if (out.some((y) => y.day === x.day && Math.abs(y.start - x.start) < 60)) continue;
      out.push(x);
    }
  }
  return out;
}

// Price shown for "anyone": the cheapest and dearest level among the people free at that time.
export function priceSpan(serviceId: string, staffIds: string[]): [number, number] {
  const s = serviceById[serviceId];
  const p = staffIds.map((id) => priceFor(s, staffById[id].tier));
  return [Math.min(...p), Math.max(...p)];
}

