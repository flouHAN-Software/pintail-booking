import { usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableLink } from '@/components/PressableLink';
import { T } from '@/components/T';
import { useDemo } from '@/lib/demo';
import { clientNav, isActive } from '@/lib/nav';
import { usePrefs } from '@/lib/prefs';

// The comb bar: the client app's own navigation. A slim bordo bar whose top edge carries the comb's
// teeth; the current place is a ruj swatch tag that slides along. Elif's arch at the end opens
// "My account". Replaces the usual row of equal icon tabs.
export function CombBar({ inPane }: { inPane?: boolean }) {
  const { c, t } = usePrefs();
  const { openSheet } = useDemo();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [boxes, setBoxes] = useState<Record<string, { x: number; w: number }>>({});
  const [barW, setBarW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const w = useRef(new Animated.Value(0)).current;
  const reduce = useRef(false);
  const placed = useRef(false);
  const active = clientNav.find((n) => isActive(path, n.href))?.href;
  // Labels stay on one line: 15 px when there is room, 14 px on narrow phones, no hole under 360 px.
  const room = inPane ? 440 : width;
  const fontSize = room >= 390 ? 15 : 14;
  const compact = room < 360;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => (reduce.current = r))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const b = active ? boxes[active] : undefined;
    if (!b) return;
    if (!placed.current || reduce.current) {
      x.setValue(b.x);
      w.setValue(b.w);
      placed.current = true;
      return;
    }
    Animated.parallel([
      Animated.spring(x, { toValue: b.x, useNativeDriver: false, speed: 18, bounciness: 6 }),
      Animated.spring(w, { toValue: b.w, useNativeDriver: false, speed: 18, bounciness: 6 }),
    ]).start();
  }, [active, boxes, x, w]);

  const measure = (href: string) => (e: LayoutChangeEvent) => {
    const { x: lx, width: lw } = e.nativeEvent.layout;
    setBoxes((prev) => (prev[href]?.x === lx && prev[href]?.w === lw ? prev : { ...prev, [href]: { x: lx, w: lw } }));
  };

  const teeth = Math.max(0, Math.floor(barW / 9));

  return (
    <View
      role="navigation"
      aria-label={t.nav.label}
      onLayout={(e) => setBarW(e.nativeEvent.layout.width)}
      style={{ backgroundColor: c.bordo, paddingBottom: inPane ? 10 : Math.max(insets.bottom, 10) }}
    >
      {/* The comb's teeth along the top edge. */}
      <View aria-hidden style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, height: 7, overflow: 'hidden' }}>
        {Array.from({ length: teeth }, (_, i) => (
          <View key={i} style={{ width: 1.5, height: i % 4 === 0 ? 7 : 4, backgroundColor: c.bordoUstu, opacity: 0.35 }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingTop: 6, gap: 4 }}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          {active ? (
            <Animated.View
              aria-hidden
              style={{ position: 'absolute', top: 0, bottom: 0, left: x, width: w, backgroundColor: c.ruj, borderTopRightRadius: 10, borderBottomRightRadius: 10, borderTopLeftRadius: 3, borderBottomLeftRadius: 3 }}
            >
              {!compact ? <View style={{ position: 'absolute', left: 7, top: '50%', marginTop: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: c.bordo }} /> : null}
            </Animated.View>
          ) : null}
          {clientNav.map((n) => {
            const on = n.href === active;
            return (
              <View key={n.href} style={{ flexGrow: 1, flexBasis: 'auto' }} onLayout={measure(n.href)}>
                <PressableLink
                  href={n.href}
                  replace
                  aria-current={on ? 'page' : undefined}
                  style={{ minHeight: 52, alignItems: 'center', justifyContent: 'center', paddingLeft: compact ? 8 : 20, paddingRight: compact ? 4 : 6, borderRadius: 10 }}
                  hoverStyle={on ? null : { backgroundColor: 'rgba(255,241,236,0.08)' }}
                >
                  <T v="label" color={on ? c.rujUstu : c.bordoUstu} style={{ fontSize, textAlign: 'center' }} numberOfLines={1} maxFontSizeMultiplier={1.25}>
                    {t.nav[n.key]}
                  </T>
                </PressableLink>
              </View>
            );
          })}
        </View>
        <Pressable
          role="button"
          aria-label={t.account.open}
          onPress={() => openSheet('account')}
          style={({ hovered }) => ({ width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: hovered ? 'rgba(255,241,236,0.08)' : 'transparent' })}
        >
          <View aria-hidden style={{ width: 36, height: 44, borderTopLeftRadius: 18, borderTopRightRadius: 18, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, backgroundColor: c.pudra, alignItems: 'center', justifyContent: 'center' }}>
            <T v="card" color={c.metin} style={{ fontSize: 22, lineHeight: 26, marginTop: 4 }}>
              E
            </T>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
