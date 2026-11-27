import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { freedSlot } from '@/data/seed';
import { infoText } from '@/i18n/info-text';
import { useBookings } from '@/lib/bookings';
import { useDemo, type SalonTab } from '@/lib/demo';
import { salonHref } from '@/lib/nav';
import { usePrefs } from '@/lib/prefs';
import { bp, radius } from '@/theme/tokens';

const DESKTOP = 1100;
const CLIENT_ICONS: IconName[] = ['kesim', 'etiket', 'kemer'];
const SALON_ICONS: IconName[] = ['defter', 'bekleme', 'saat'];

// The full guide: what the app is for, which screen does what, four things to try (laid out like a
// salon's service menu: number, name, dotted leader, how long it takes) and what to look for in each.
export default function Guide() {
  const { c, lang } = usePrefs();
  const g = infoText[lang].guide;
  const { width } = useWindowDimensions();
  const { ctx, view, setView, setSalonTab, setSalon, setBookDay } = useDemo();
  const { reset } = useBookings();
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState(false);
  const desktop = width >= DESKTOP;

  const openSalon = (tab: SalonTab) => {
    setSalonTab(tab);
    if (desktop && view === 'split') return; // the salon's pane is already beside this page
    if (desktop) setView('salon');
    router.push(salonHref[tab]);
  };
  // The freed slot is in West Village on a coming day, not today: open the book right there.
  const openFreed = () => {
    const f = freedSlot(ctx);
    if (f) {
      setSalon(f.salonId);
      setBookDay(f.day);
    }
    openSalon('book');
  };
  const goes: (() => void)[] = [() => router.push('/'), () => router.push('/appointments'), openFreed, () => openSalon('hours')];

  return (
    <Screen title={g.title}>
      <View style={{ maxWidth: 640, gap: 34, marginTop: 12 }}>
        <T v="body" color={c.metin2}>
          {g.lead}
        </T>

        <Part title={g.screens}>
          <View style={{ borderRadius: radius.control, backgroundColor: c.pudra, padding: 16, gap: 12 }}>
            <T v="section" level={3}>
              {g.client}
            </T>
            <View role="list" style={{ gap: 12 }}>
              {g.clientRows.map((r, i) => (
                <ScreenRow key={r.name} icon={CLIENT_ICONS[i]} name={r.name} detail={r.detail} color={c.metin} soft={c.metin2} tint={c.rujYazi} />
              ))}
            </View>
          </View>
          <View style={{ borderRadius: radius.control, backgroundColor: c.bordo, padding: 16, gap: 12 }}>
            <T v="section" level={3} color={c.bordoUstu}>
              {g.salon}
            </T>
            <View role="list" style={{ gap: 12 }}>
              {g.salonRows.map((r, i) => (
                <ScreenRow key={r.name} icon={SALON_ICONS[i]} name={r.name} detail={r.detail} color={c.bordoUstu} soft={c.bordoUstu} tint={c.bordoUstu} />
              ))}
            </View>
          </View>
          <T v="ui" color={c.metin2}>
            {width >= bp.rail ? g.views.desktop : g.views.phone}
          </T>
        </Part>

        <Part title={g.tries}>
          <T v="ui" color={c.metin2}>
            {g.triesLead}
          </T>
          <View role="list">
            {g.list.map((x, i) => (
              <View key={x.title} role="listitem" style={{ paddingVertical: 16, gap: 10, borderTopWidth: 1, borderTopColor: c.cizgi }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
                  <T v="card" color={c.rujYazi} style={{ width: 22 }}>
                    {String(i + 1)}
                  </T>
                  <T v="section" level={3} style={{ flexShrink: 1 }}>
                    {x.title}
                  </T>
                  <View aria-hidden style={{ flex: 1, minWidth: 16, marginBottom: 6, borderBottomWidth: 2, borderStyle: 'dotted', borderColor: c.cerceve }} />
                  <T v="smallStrong" color={c.metin2} style={{ marginBottom: 2, flexShrink: 0 }}>
                    {x.time}
                  </T>
                </View>
                <T v="body" style={{ marginLeft: 32 }}>
                  {x.how}
                </T>
                <View style={{ marginLeft: 32, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: c.ruj, gap: 2 }}>
                  <T v="smallStrong" color={c.rujYazi}>
                    {g.look}
                  </T>
                  <T v="ui">{x.look}</T>
                </View>
                <Pressable
                  role="button"
                  onPress={goes[i]}
                  style={({ hovered }) => ({ marginLeft: 32, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: c.metin, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
                >
                  <T v="label">{x.go}</T>
                  <Icon name="ileri" size={20} color={c.metin} />
                </Pressable>
              </View>
            ))}
          </View>
        </Part>

        <Part title={g.notes}>
          <View role="list" style={{ gap: 12 }}>
            {g.noteRows.map((n) => (
              <View key={n} role="listitem" style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <Icon name="bilgi" size={20} color={c.metin2} />
                <T v="ui" style={{ flex: 1 }}>
                  {n}
                </T>
              </View>
            ))}
          </View>
          <View style={{ gap: 10, padding: 16, borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, backgroundColor: c.yuzey }}>
            <T v="ui" color={c.metin2}>
              {g.reset.body}
            </T>
            {done ? (
              <View aria-live="polite" style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Icon name="tik" color={c.metin} />
                <T v="label">{g.reset.done}</T>
              </View>
            ) : asking ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Pressable
                  role="button"
                  onPress={() => {
                    reset();
                    setAsking(false);
                    setDone(true);
                  }}
                  style={({ hovered }) => ({ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', backgroundColor: hovered ? c.sahne : c.bordo })}
                >
                  <T v="label" color={c.bordoUstu}>
                    {g.reset.yes}
                  </T>
                </Pressable>
                <Pressable
                  role="button"
                  onPress={() => setAsking(false)}
                  style={({ hovered }) => ({ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
                >
                  <T v="label">{g.reset.no}</T>
                </Pressable>
              </View>
            ) : (
              <Pressable
                role="button"
                onPress={() => setAsking(true)}
                style={({ hovered }) => ({ alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
              >
                <T v="label">{g.reset.open}</T>
              </Pressable>
            )}
          </View>
        </Part>

        <PressableLink
          href="/about"
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, backgroundColor: c.yuzey }}
          hoverStyle={{ backgroundColor: c.yuzey2 }}
        >
          <Icon name="bilgi" color={c.metin2} />
          <T v="label" style={{ flex: 1 }}>
            {g.about}
          </T>
          <Icon name="ileri" color={c.metin2} />
        </PressableLink>
      </View>
    </Screen>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 14 }}>
      <T v="card" level={2}>
        {title}
      </T>
      {children}
    </View>
  );
}

function ScreenRow({ icon, name, detail, color, soft, tint }: { icon: IconName; name: string; detail: string; color: string; soft: string; tint: string }) {
  return (
    <View role="listitem" style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <Icon name={icon} size={22} color={tint} />
      <View style={{ flex: 1, gap: 2 }}>
        <T v="label" color={color}>
          {name}
        </T>
        <T v="ui" color={soft}>
          {detail}
        </T>
      </View>
    </View>
  );
}
