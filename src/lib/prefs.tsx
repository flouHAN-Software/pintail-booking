import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { strings, type Lang, type Strings } from '@/i18n/strings';
import { palette, type Colors, type Scheme } from '@/theme/tokens';

// Interface preferences (language, theme) live under one key, apart from demo data ("pintail:" prefix).
const KEY = 'pintail-prefs';

export type ThemeMode = 'system' | Scheme;

type Prefs = {
  lang: Lang;
  mode: ThemeMode;
  scheme: Scheme;
  c: Colors;
  t: Strings;
  ready: boolean;
  setLang: (l: Lang) => void;
  setMode: (m: ThemeMode) => void;
};

const Ctx = createContext<Prefs | null>(null);

function deviceLang(): Lang {
  try {
    const loc = Intl.DateTimeFormat().resolvedOptions().locale || '';
    return loc.toLowerCase().startsWith('tr') ? 'tr' : 'en';
  } catch {
    return 'en';
  }
}

// On the web demo, ?lang= and ?theme= from a link are applied once, then removed from the address,
// so a later choice in the menu is not overridden on reload.
function takeQueryPrefs(): Partial<{ lang: Lang; mode: ThemeMode }> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return {};
  const url = new URL(window.location.href);
  const out: Partial<{ lang: Lang; mode: ThemeMode }> = {};
  const l = url.searchParams.get('lang');
  const th = url.searchParams.get('theme');
  if (l === 'tr' || l === 'en') out.lang = l;
  if (th === 'light' || th === 'dark' || th === 'system') out.mode = th;
  if (l || th) {
    url.searchParams.delete('lang');
    url.searchParams.delete('theme');
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  }
  return out;
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [lang, setLangState] = useState<Lang>(deviceLang);
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const q = takeQueryPrefs();
      let saved: Partial<{ lang: Lang; mode: ThemeMode }> = {};
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) saved = JSON.parse(raw);
      } catch {
        // Storage can be blocked (private window); the defaults still work.
      }
      if (!alive) return;
      const next = { ...saved, ...q };
      if (next.lang === 'tr' || next.lang === 'en') setLangState(next.lang);
      if (next.mode === 'system' || next.mode === 'light' || next.mode === 'dark') setModeState(next.mode);
      if (q.lang || q.mode) persist({ lang: next.lang ?? lang, mode: next.mode ?? mode });
      setReady(true);
    })();
    return () => {
      alive = false;
    };
    // Runs once on start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scheme: Scheme = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;

  const value = useMemo<Prefs>(
    () => ({
      lang,
      mode,
      scheme,
      c: palette[scheme],
      t: strings[lang],
      ready,
      setLang: (l) => {
        setLangState(l);
        persist({ lang: l, mode });
      },
      setMode: (m) => {
        setModeState(m);
        persist({ lang, mode: m });
      },
    }),
    [lang, mode, scheme, ready],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function persist(p: { lang: Lang; mode: ThemeMode }) {
  AsyncStorage.setItem(KEY, JSON.stringify(p)).catch(() => {});
}

export function usePrefs(): Prefs {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePrefs must be used inside PrefsProvider');
  return v;
}
