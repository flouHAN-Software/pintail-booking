import Head from 'expo-router/head';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Platform, Pressable, ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { T } from '@/components/T';
import { CityMap } from '@/components/map/CityMap';
import { SalonCard } from '@/components/salon/SalonCard';
import { demoLocation, distanceKm, salonById, salons } from '@/data/salons';
import { salonText } from '@/i18n/salon-text';
import { useDemo } from '@/lib/demo';
import { focusHeadingIn, takePendingFocus } from '@/lib/focus';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

// Salons (after Google Maps): our own map of New York with the six salons as arched pins, and the
// list in a sheet you drag up and down between three stops. Tapping a pin brings that salon forward.
export default function Salons() {
  const { c, t, lang } = usePrefs();
  const { ctx, salonId, setSalon } = useDemo();
  const insets = useSafeAreaInsets();
  const s = salonText[lang];
  const list = useMemo(() => [...salons].sort((a, b) => distanceKm(demoLocation, a) - distanceKm(demoLocation, b)), []);
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  const [focusId, setFocusId] = useState<string | null>(null);
  const root = useRef<unknown>(null);
  const reduce = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => (reduce.current = r))
      .catch(() => {});
    if (Platform.OS === 'web' && takePendingFocus()) focusHeadingIn(root.current);
  }, []);

  // Three stops: a peek, half the screen (default) and almost all of it.
  const stops = useMemo(() => {
    const h = frame.h || 700;
    return [150, Math.round(h * 0.5), h - 110];
  }, [frame.h]);
  const height = useRef(new Animated.Value(150)).current;
  const current = useRef(0);
  const [stop, setStop] = useState(0);
  const go = (i: number) => {
    current.current = i;
    setStop(i);
    if (reduce.current) height.setValue(stops[i]);
    else Animated.spring(height, { toValue: stops[i], useNativeDriver: false, speed: 16, bounciness: 4 }).start();
  };
  useEffect(() => {
    height.setValue(stops[current.current]);
  }, [stops, height]);

  const start = useRef(0);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6,
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > 6,
        onPanResponderGrant: () => {
          start.current = stops[current.current];
        },
        onPanResponderMove: (_, g) => height.setValue(Math.min(stops[2], Math.max(stops[0], start.current - g.dy))),
        onPanResponderRelease: (_, g) => {
          const h = start.current - g.dy - g.vy * 120;
          let best = 0;
          stops.forEach((v, i) => {
            if (Math.abs(v - h) < Math.abs(stops[best] - h)) best = i;
          });
          go(best);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stops],
  );

  const focus = focusId ? salonById[focusId] : null;
  const onLayout = (e: LayoutChangeEvent) => setFrame({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  return (
    <View ref={root as never} style={{ flex: 1, backgroundColor: c.zemin, overflow: 'hidden' }} onLayout={onLayout}>
      <Head>
        <title>{`Pintail · ${t.nav.salons}`}</title>
      </Head>
      {frame.w ? (
        <CityMap
          frame={{ w: frame.w, h: frame.h, top: insets.top + 130, bottom: stops[0] + 24 }}
          salons={salons}
          mineId={salonId}
          focusId={focusId}
          onPin={(id) => {
            setFocusId(id);
            if (current.current !== 1) go(1);
          }}
          pinLabel={(sal, d) => s.map.pin(sal.name, d)}
          youLabel={s.map.you}
        />
      ) : null}

      <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, top: insets.top + 16 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: c.zemin, borderRadius: radius.control, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: c.cizgi }}>
          <T v="display" level={1}>
            {t.nav.salons}
          </T>
        </View>
      </View>

      <Animated.View
        role="region"
        aria-label={s.map.sheet}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height,
          backgroundColor: c.zemin,
          borderTopLeftRadius: radius.sheet,
          borderTopRightRadius: radius.sheet,
          shadowColor: '#000',
          shadowOpacity: 0.18,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: -6 },
        }}
      >
        <View {...pan.panHandlers} style={{ paddingTop: 0, paddingHorizontal: 16 }}>
          <Pressable
            role="button"
            aria-label={stop < 2 ? s.map.grow : s.map.shrink}
            onPress={() => go(stop < 2 ? stop + 1 : 0)}
            style={{ alignSelf: 'center', width: 88, height: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: c.cerceve }} />
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, paddingBottom: 8 }}>
            <T v="card" level={2}>
              {s.map.nearest}
            </T>
            <T v="small" color={c.metin2}>
              {`${salons.length} ${lang === 'tr' ? 'salon' : 'salons'}`}
            </T>
          </View>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}>
          {focus ? (
            <View style={{ gap: 10, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: c.cizgi }}>
              <SalonCard salon={focus} ctx={ctx} mine={focus.id === salonId} focused seed={7} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 8 }}>
                <PressableLink
                  href={`/salons/${focus.id}` as never}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1.5, borderColor: c.cerceve }}
                  hoverStyle={{ backgroundColor: c.yuzey2 }}
                >
                  <T v="label">{s.map.see}</T>
                  <Icon name="ileri" size={20} color={c.metin} />
                </PressableLink>
                {focus.id !== salonId ? (
                  <Pressable
                    role="button"
                    onPress={() => setSalon(focus.id)}
                    style={({ hovered }) => ({ minHeight: 48, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.control, backgroundColor: hovered ? c.metin2 : c.metin })}
                  >
                    <T v="button" color={c.zemin}>
                      {s.choose}
                    </T>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ) : (
            <T v="ui" color={c.metin2}>
              {s.lead}
            </T>
          )}
          <View role="list" style={{ gap: 12 }}>
            {list.map((sal, i) => (
              <View key={sal.id} role="listitem">
                <SalonCard salon={sal} ctx={ctx} mine={sal.id === salonId} seed={i * 5 + 3} />
              </View>
            ))}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}
