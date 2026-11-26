import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { Wordmark } from '@/components/Wordmark';
import { salons, salonById } from '@/data/salons';
import { salonHref } from '@/lib/nav';
import { useDemo, type View as ViewMode } from '@/lib/demo';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';
import { typeScale } from '@/theme/type';
import { Text } from 'react-native';

import { CONCEPT_URL } from './Sheets';
import { Welcome } from './Welcome';

// Tablet and desktop: one bar across the top instead of a side menu. Brand and concept label on the
// left; the view switch in the middle (client, side by side, salon); salon, language, theme and
// account on the right.
export function TopBar({ desktop }: { desktop: boolean }) {
  const { c, t, lang, setLang, scheme, setMode } = usePrefs();
  const { view, setView, salonTab, openSheet } = useDemo();
  const path = usePathname();
  const inSalon = path.startsWith('/business');
  const current: ViewMode = desktop ? view : inSalon ? 'salon' : 'client';

  const choose = (v: ViewMode) => {
    setView(v);
    if (v === 'salon') router.replace(salonHref[salonTab]);
    else if (inSalon) router.replace('/');
  };
  const views: { v: ViewMode; label: string }[] = desktop
    ? [
        { v: 'client', label: t.views.client },
        { v: 'split', label: t.views.split },
        { v: 'salon', label: t.views.salon },
      ]
    : [
        { v: 'client', label: t.views.client },
        { v: 'salon', label: t.views.salon },
      ];

  return (
    <View
      role="banner"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingHorizontal: 20, backgroundColor: c.yuzey, borderBottomWidth: 1, borderBottomColor: c.cizgi, zIndex: 10 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Wordmark color={c.metin} size={28} />
        <View style={{ position: 'relative', zIndex: 30 }}>
          <ConceptLink label={t.concept} />
          <Welcome variant="hang" />
        </View>
      </View>
      <View style={{ flex: 1 }} />
      <View role="radiogroup" aria-label={t.views.label} style={{ flexDirection: 'row', backgroundColor: c.yuzey2, borderRadius: radius.control, padding: 4, gap: 4 }}>
        {views.map((o) => {
          const on = o.v === current;
          return (
            <Pressable
              key={o.v}
              role="radio"
              aria-checked={on}
              onPress={() => choose(o.v)}
              style={({ hovered }) => ({ minHeight: 40, paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center', backgroundColor: on ? c.bordo : hovered ? c.cizgi : 'transparent' })}
            >
              <T v="label" color={on ? c.bordoUstu : c.metin}>
                {o.label}
              </T>
            </Pressable>
          );
        })}
      </View>
      <SalonPicker />
      {desktop ? (
        <>
          <Pressable
            role="button"
            onPress={() => setLang(lang === 'tr' ? 'en' : 'tr')}
            style={({ hovered }) => ({ minHeight: 44, minWidth: 48, paddingHorizontal: 10, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
          >
            <T v="label" {...({ lang: lang === 'tr' ? 'en' : 'tr' } as object)}>{lang === 'tr' ? 'English' : 'Türkçe'}</T>
          </Pressable>
          <Pressable
            role="button"
            aria-label={scheme === 'dark' ? t.themeToggle.toLight : t.themeToggle.toDark}
            onPress={() => setMode(scheme === 'dark' ? 'light' : 'dark')}
            style={({ hovered }) => ({ width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
          >
            <Icon name={scheme === 'dark' ? 'gunduz' : 'gece'} color={c.metin} />
          </Pressable>
        </>
      ) : null}
      <Pressable
        role="button"
        aria-label={t.account.open}
        onPress={() => openSheet('account')}
        style={({ hovered }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
      >
        <View aria-hidden style={{ width: 34, height: 42, borderTopLeftRadius: 17, borderTopRightRadius: 17, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, backgroundColor: c.pudra, alignItems: 'center', justifyContent: 'center' }}>
          <T v="card" style={{ fontSize: 21, lineHeight: 25, marginTop: 4 }}>
            E
          </T>
        </View>
      </Pressable>
    </View>
  );
}

function ConceptLink({ label }: { label: string }) {
  const { c } = usePrefs();
  const web = Platform.OS === 'web' ? { href: CONCEPT_URL, hrefAttrs: { target: '_blank', rel: 'noopener' } } : {};
  return (
    <Text role="link" {...web} style={[typeScale.smallStrong, { color: c.rujYazi, borderWidth: 1.5, borderColor: c.ruj, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 11 }]}>
      {label}
    </Text>
  );
}

// Salon chooser: a short list under the button. Escape or a tap outside closes it.
function SalonPicker() {
  const { c, t } = usePrefs();
  const { salonId, setSalon } = useDemo();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open || Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <View style={{ zIndex: 20 }}>
      <Pressable
        role="button"
        aria-label={`${t.chooseSalon}: ${salonById[salonId].name}`}
        aria-expanded={open}
        onPress={() => setOpen((o) => !o)}
        style={({ hovered }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
      >
        <Icon name="konum" size={20} color={c.rujYazi} />
        <T v="label">{salonById[salonId].name}</T>
        <Icon name="asagi" size={20} color={c.metin2} />
      </Pressable>
      {open ? (
        <>
          <Pressable aria-hidden focusable={false} onPress={() => setOpen(false)} style={{ position: Platform.OS === 'web' ? ('fixed' as 'absolute') : 'absolute', top: -2000, left: -4000, width: 9000, height: 9000 }} />
          <View
            role="radiogroup"
            aria-label={t.chooseSalon}
            style={{ position: 'absolute', top: 50, right: 0, width: 280, backgroundColor: c.yuzey, borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, padding: 6, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } }}
          >
            {salons.map((s) => {
              const on = s.id === salonId;
              return (
                <Pressable
                  key={s.id}
                  role="radio"
                  aria-checked={on}
                  onPress={() => {
                    setSalon(s.id);
                    setOpen(false);
                  }}
                  style={({ hovered }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 12, borderRadius: 10, backgroundColor: on ? c.pudra : hovered ? c.yuzey2 : 'transparent' })}
                >
                  <View style={{ flex: 1 }}>
                    <T v="label">{s.name}</T>
                    <T v="small" color={c.metin2}>
                      {s.borough}
                    </T>
                  </View>
                  {on ? <Icon name="tik" color={c.rujYazi} /> : null}
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
    </View>
  );
}
