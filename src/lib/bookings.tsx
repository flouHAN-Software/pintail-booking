import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { DeskLeave } from '@/data/availability';
import type { Ctx } from '@/data/schedule';
import { ME, waitlist, type Booking, type WaitEntry } from '@/data/seed';
import { serviceById } from '@/data/services';
import type { Day } from '@/data/time';

// Everything changed in this browser or on this phone: the client's bookings, cancellations, moves
// and waitlist places, and the salon's own actions (no-shows, slots given from the waitlist, time
// off). Stored under the "pintail:" prefix; nothing leaves the device.

const KEYS = {
  bookings: 'pintail:bookings',
  waits: 'pintail:waitlist',
  changes: 'pintail:changes',
  noShow: 'pintail:noshow',
  leaves: 'pintail:leaves',
};

export type AppWait = { id: string; salonId: string; serviceId: string; staffId?: string; day: Day; addedAt: number };
export type Change = { cancelledAt: number; late: boolean; offeredTo?: string; replacedBy?: string };

type Store = {
  bookings: Booking[]; // the client's own ("app") and those the salon made from the waitlist ("desk")
  waits: AppWait[];
  changes: Record<string, Change>;
  cancelledIds: string[];
  noShow: Record<string, boolean>; // true = marked no-show, false = a seeded no-show undone
  leaves: DeskLeave[];
  lastId: string | null; // the appointment just booked or freed, highlighted in the salon's book
  cancelTarget: string | null;
  askCancel: (id: string | null) => void;
  add: (b: Omit<Booking, 'id' | 'client' | 'source'>) => Booking;
  addDesk: (b: Omit<Booking, 'id' | 'source'>) => Booking;
  cancel: (b: Booking, opts: { late: boolean; offeredTo?: string; replacedBy?: string }) => void;
  joinWait: (w: Omit<AppWait, 'id' | 'addedAt'>) => void;
  setNoShow: (id: string, value: boolean) => void;
  addLeave: (l: Omit<DeskLeave, 'id'>) => void;
  removeLeave: (id: string) => void;
  reset: () => void; // back to the seeded demo (preferences stay)
};

const Ctx_ = createContext<Store | null>(null);

function save(key: string, value: unknown) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [waits, setWaits] = useState<AppWait[]>([]);
  const [changes, setChanges] = useState<Record<string, Change>>({});
  const [noShow, setNoShowMap] = useState<Record<string, boolean>>({});
  const [leaves, setLeaves] = useState<DeskLeave[]>([]);
  const [lastId, setLastId] = useState<string | null>(null);
  const [cancelTarget, askCancel] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.multiGet([KEYS.bookings, KEYS.waits, KEYS.changes, KEYS.noShow, KEYS.leaves])
      .then(([[, b], [, w], [, ch], [, ns], [, lv]]) => {
        if (b) setBookings(JSON.parse(b));
        if (w) setWaits(JSON.parse(w));
        if (ch) setChanges(JSON.parse(ch));
        if (ns) setNoShowMap(JSON.parse(ns));
        if (lv) setLeaves(JSON.parse(lv));
      })
      .catch(() => {});
  }, []);

  const push = useCallback((full: Booking) => {
    setBookings((prev) => {
      const next = [...prev, full];
      save(KEYS.bookings, next);
      return next;
    });
    setLastId(full.id);
    return full;
  }, []);

  const add = useCallback((b: Omit<Booking, 'id' | 'client' | 'source'>) => push({ ...b, id: uid('app'), client: ME, source: 'app' }), [push]);
  const addDesk = useCallback((b: Omit<Booking, 'id' | 'source'>) => push({ ...b, id: uid('desk'), source: 'desk' }), [push]);

  const cancel = useCallback((b: Booking, opts: { late: boolean; offeredTo?: string; replacedBy?: string }) => {
    setChanges((prev) => {
      const next = { ...prev, [b.id]: { cancelledAt: Date.now(), ...opts } };
      save(KEYS.changes, next);
      return next;
    });
    if (!opts.replacedBy) setLastId(b.id);
  }, []);

  const joinWait = useCallback((w: Omit<AppWait, 'id' | 'addedAt'>) => {
    setWaits((prev) => {
      if (prev.some((x) => x.salonId === w.salonId && x.serviceId === w.serviceId && x.day === w.day && x.staffId === w.staffId)) return prev;
      const next = [...prev, { ...w, id: uid('wait'), addedAt: Date.now() }];
      save(KEYS.waits, next);
      return next;
    });
  }, []);

  const setNoShow = useCallback((id: string, value: boolean) => {
    setNoShowMap((prev) => {
      const next = { ...prev, [id]: value };
      save(KEYS.noShow, next);
      return next;
    });
  }, []);

  const addLeave = useCallback((l: Omit<DeskLeave, 'id'>) => {
    setLeaves((prev) => {
      const next = [...prev, { ...l, id: uid('leave') }];
      save(KEYS.leaves, next);
      return next;
    });
  }, []);

  const removeLeave = useCallback((id: string) => {
    setLeaves((prev) => {
      const next = prev.filter((l) => l.id !== id);
      save(KEYS.leaves, next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    AsyncStorage.multiRemove(Object.values(KEYS)).catch(() => {});
    setBookings([]);
    setWaits([]);
    setChanges({});
    setNoShowMap({});
    setLeaves([]);
    setLastId(null);
    askCancel(null);
  }, []);

  const value = useMemo(
    () => ({
      bookings,
      waits,
      changes,
      cancelledIds: Object.keys(changes),
      noShow,
      leaves,
      lastId,
      cancelTarget,
      askCancel,
      add,
      addDesk,
      cancel,
      joinWait,
      setNoShow,
      addLeave,
      removeLeave,
      reset,
    }),
    [bookings, waits, changes, noShow, leaves, lastId, cancelTarget, add, addDesk, cancel, joinWait, setNoShow, addLeave, removeLeave, reset],
  );
  return <Ctx_.Provider value={value}>{children}</Ctx_.Provider>;
}

export function useBookings(): Store {
  const v = useContext(Ctx_);
  if (!v) throw new Error('useBookings must be used inside BookingsProvider');
  return v;
}

// A booking with what the visitor did to it in the app.
export function withChanges(b: Booking, changes: Record<string, Change>): Booking {
  const ch = changes[b.id];
  return ch ? { ...b, status: 'cancelled', cancelledAt: ch.cancelledAt, late: ch.late, offeredTo: ch.offeredTo, replacedBy: ch.replacedBy } : b;
}

// Fresha's rule: the freed slot goes to whoever has waited longest for the same kind of service with
// this stylist or "anyone". Returns the waitlist entry, or nothing if no one fits.
export function pickWaiting(b: Booking, ctx: Ctx, changes: Record<string, Change>): WaitEntry | undefined {
  const taken = new Set(Object.values(changes).map((c) => c.offeredTo));
  const fam = serviceById[b.serviceId].family;
  return waitlist(b.salonId, ctx)
    .filter((w) => w.state === 'waiting' && !taken.has(w.id))
    .filter((w) => serviceById[w.serviceId].family === fam && (!w.staffId || w.staffId === b.staffId))
    .sort((x, y) => y.addedDaysAgo - x.addedDaysAgo)[0];
}
