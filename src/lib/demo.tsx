import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { salonById } from '@/data/salons';
import type { Ctx } from '@/data/schedule';
import { nyNow, type Day } from '@/data/time';

// Demo state shared by every screen: New York's clock (ticks every half minute), the chosen salon,
// the desktop view (client / side by side / salon), the salon pane's section and day, and which
// sheet is open. Demo data is stored under the "pintail:" prefix, apart from interface preferences.

export const DEFAULT_SALON = 'west-village';
export type View = 'client' | 'split' | 'salon';
export type SalonTab = 'book' | 'waitlist' | 'hours';
export type SheetName = 'account' | 'ticket' | null;

type Demo = {
  ctx: Ctx;
  salonId: string;
  setSalon: (id: string) => void;
  view: View;
  setView: (v: View) => void;
  salonTab: SalonTab;
  setSalonTab: (t: SalonTab) => void;
  bookDay: Day | null; // null = today
  setBookDay: (d: Day | null) => void;
  sheet: SheetName;
  openSheet: (s: SheetName) => void;
  welcome: boolean; // the first-visit tag is showing
  closeWelcome: () => void;
};

const DemoCtx = createContext<Demo | null>(null);

const KEYS = { salon: 'pintail:salon', view: 'pintail:view', welcome: 'pintail:welcome' };

export function DemoProvider({ children }: { children: ReactNode }) {
  const [ctx, setCtx] = useState<Ctx>(() => {
    const n = nyNow();
    return { today: n.day, nowMin: n.min };
  });
  const [salonId, setSalonId] = useState(DEFAULT_SALON);
  const [view, setViewState] = useState<View>('split');
  const [salonTab, setSalonTab] = useState<SalonTab>('book');
  const [bookDay, setBookDay] = useState<Day | null>(null);
  const [sheet, openSheet] = useState<SheetName>(null);
  const [welcome, setWelcome] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      const n = nyNow();
      setCtx((c) => (c.today === n.day && c.nowMin === n.min ? c : { today: n.day, nowMin: n.min }));
    }, 30000);
    AsyncStorage.multiGet([KEYS.salon, KEYS.view, KEYS.welcome])
      .then(([[, s], [, v], [, w]]) => {
        if (w !== 'seen') setWelcome(true);
        if (s && salonById[s]) setSalonId(s);
        if (v === 'client' || v === 'split' || v === 'salon') setViewState(v);
      })
      .catch(() => {});
    return () => clearInterval(id);
  }, []);

  const value = useMemo<Demo>(
    () => ({
      ctx,
      salonId,
      setSalon: (id) => {
        setSalonId(id);
        setBookDay(null);
        AsyncStorage.setItem(KEYS.salon, id).catch(() => {});
      },
      view,
      setView: (v) => {
        setViewState(v);
        AsyncStorage.setItem(KEYS.view, v).catch(() => {});
      },
      salonTab,
      setSalonTab,
      bookDay,
      setBookDay,
      sheet,
      openSheet,
      welcome,
      closeWelcome: () => {
        setWelcome(false);
        AsyncStorage.setItem(KEYS.welcome, 'seen').catch(() => {});
      },
    }),
    [ctx, salonId, view, salonTab, bookDay, sheet, welcome],
  );
  return <DemoCtx.Provider value={value}>{children}</DemoCtx.Provider>;
}

export function useDemo(): Demo {
  const v = useContext(DemoCtx);
  if (!v) throw new Error('useDemo must be used inside DemoProvider');
  return v;
}
