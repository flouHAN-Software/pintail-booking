import { useMemo } from 'react';

import type { Ctx } from '@/data/schedule';
import { myBookings, statusOf, type Booking } from '@/data/seed';
import { priceFor, serviceById } from '@/data/services';
import { staffById } from '@/data/staff';
import { addDays, diffDays } from '@/data/time';
import { useBookings, withChanges } from '@/lib/bookings';
import { useDemo } from '@/lib/demo';

// The visitor's own appointments (Elif Demir): the seeded history plus anything booked in the app.
// Upcoming soonest first, past newest first.

export function minutesUntil(b: Booking, ctx: Ctx) {
  return diffDays(b.day, ctx.today) * 1440 + b.start - ctx.nowMin;
}

export function useMine() {
  const { ctx } = useDemo();
  const { bookings, changes } = useBookings();
  return useMemo(() => {
    const all = [...myBookings(ctx), ...bookings.filter((b) => b.source === 'app')].map((b) => withChanges(b, changes));
    const upcoming = all
      .filter((b) => b.status !== 'cancelled' && minutesUntil(b, ctx) + b.minutes > 0)
      .sort((a, b) => minutesUntil(a, ctx) - minutesUntil(b, ctx));
    const past = all
      .filter((b) => !upcoming.includes(b))
      .map((b) => ({ ...b, status: statusOf(b, ctx) }))
      .sort((a, b) => minutesUntil(b, ctx) - minutesUntil(a, ctx));
    return { upcoming, past, next: upcoming[0] as Booking | undefined };
  }, [ctx, bookings, changes]);
}

// When free cancellation ends for this appointment, and what cancelling after that costs (half).
export function deadlineOf(b: Booking, ctx: Ctx) {
  const svc = serviceById[b.serviceId];
  const until = minutesUntil(b, ctx);
  const left = until - svc.cancelHours * 60;
  const abs = ctx.nowMin + left;
  return {
    passed: left <= 0,
    day: addDays(ctx.today, Math.floor(abs / 1440)),
    min: ((abs % 1440) + 1440) % 1440,
    fee: Math.round(priceFor(svc, staffById[b.staffId].tier) / 2),
  };
}
