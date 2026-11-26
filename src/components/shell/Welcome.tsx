import { usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { T } from '@/components/T';
import { infoText } from '@/i18n/info-text';
import { useDemo } from '@/lib/demo';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

const DESKTOP = 1100;
const W = 360; // the hanging tag's width
const DROP = 34; // cord length below the concept label
const HOLE = 24; // hole centre, from the top of the hanging tag
const CUT = 28; // chamfered corners, as on a swatch tag

// The first-visit card, drawn as a salon swatch tag. On a tablet or desktop it hangs on a cord from
// the "Concept project" label in the top bar; on a phone it lies above the comb bar, its punched end
// to the left like the time tags. It says what the demo is, what to try first, and where the guide
// and "About this project" are (on a phone, the guide only: the tag stays under a third of the screen). Closing it, or opening either page, puts it away for good.
export function Welcome({ variant }: { variant: 'hang' | 'dock' }) {
  const { c, lang } = usePrefs();
  const { welcome, closeWelcome, view } = useDemo();
  const { width } = useWindowDimensions();
  const path = usePathname();
  const t = infoText[lang].welcome;
  const [h, setH] = useState(0);
  const [boxW, setBoxW] = useState(0);
  const swing = useRef(new Animated.Value(1)).current;
  const info = path === '/guide' || path === '/about';

  useEffect(() => {
    if (welcome && info) closeWelcome();
  }, [welcome, info, closeWelcome]);

  useEffect(() => {
    if (!welcome) return;
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (!live) return;
        if (reduce) swing.setValue(0);
        else Animated.spring(swing, { toValue: 0, useNativeDriver: false, speed: 6, bounciness: 14 }).start();
      })
      .catch(() => swing.setValue(0));
    return () => {
      live = false;
    };
  }, [welcome, swing]);

  if (!welcome || info) return null;

  const split = width >= DESKTOP && view === 'split';
  const hang = variant === 'hang';
  const body = hang ? (split ? t.body.split : t.body.wide) : t.body.phone;
  const first = split ? t.first.split : t.first.phone;
  const rotate = swing.interpolate({ inputRange: [0, 1], outputRange: ['0deg', hang ? '7deg' : '-3deg'] });

  const actions = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
      <PressableLink
        href="/guide"
        style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', backgroundColor: c.metin }}
        hoverStyle={{ backgroundColor: c.metin2 }}
      >
        <T v="label" color={c.zemin}>
          {t.guide}
        </T>
      </PressableLink>
      {hang ? (
        <PressableLink
          href="/about"
          style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve }}
          hoverStyle={{ backgroundColor: c.yuzey2 }}
        >
          <T v="label">{t.about}</T>
        </PressableLink>
      ) : null}
    </View>
  );

  const close = (
    <Pressable
      role="button"
      aria-label={t.close}
      onPress={closeWelcome}
      style={({ hovered }) => ({ position: 'absolute', top: hang ? 6 : 4, right: 4, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
    >
      <Icon name="carpi" color={c.metin} />
    </Pressable>
  );

  if (hang) {
    const d = `M${CUT} 1.5 H${W - CUT} L${W - 1.5} ${CUT} V${h - 17.5} A16 16 0 0 1 ${W - 17.5} ${h - 1.5} H17.5 A16 16 0 0 1 1.5 ${h - 17.5} V${CUT} Z`;
    return (
      <View style={{ position: 'absolute', top: '100%', left: '50%', marginLeft: -W / 2, width: W, zIndex: 30 }}>
        <View aria-hidden style={{ position: 'absolute', left: W / 2 - 1, top: 0, width: 2, height: DROP + HOLE - 6, backgroundColor: c.metin2, zIndex: 2 }} />
        <Animated.View
          role="region"
          aria-label={t.label}
          onLayout={(e) => setH(Math.round(e.nativeEvent.layout.height))}
          style={{ marginTop: DROP, transformOrigin: `${W / 2}px ${HOLE}px`, transform: [{ rotate }] }}
        >
          {h ? (
            <Svg width={W} height={h + 6} style={{ position: 'absolute', top: 0, left: 0 }} aria-hidden focusable={false}>
              <Path d={d} fill={c.metin} opacity={0.14} transform="translate(0 5)" />
              <Path d={d} fill={c.yuzey} stroke={c.metin} strokeWidth={1.5} strokeLinejoin="round" />
              <Circle cx={W / 2} cy={HOLE} r={6.5} fill={c.zemin} stroke={c.metin} strokeWidth={1.4} />
            </Svg>
          ) : null}
          <View style={{ paddingTop: 46, paddingHorizontal: 22, paddingBottom: 20, gap: 8 }}>
            <T v="smallStrong" color={c.rujYazi}>
              {t.kicker}
            </T>
            <T v="card" level={2}>
              {t.title}
            </T>
            <T v="ui" color={c.metin2}>
              {body}
            </T>
            <T v="label">{first}</T>
            {actions}
          </View>
          {close}
        </Animated.View>
      </View>
    );
  }

  // Phone: a swatch tag lying on its side, the punched end to the left.
  const holeX = 20;
  const d = `M${CUT} 1.5 H${boxW - 17.5} A16 16 0 0 1 ${boxW - 1.5} 17.5 V${h - 17.5} A16 16 0 0 1 ${boxW - 17.5} ${h - 1.5} H${CUT} L1.5 ${h - CUT} V${CUT} Z`;
  return (
    <Animated.View
      role="region"
      aria-label={t.label}
      onLayout={(e) => {
        setH(Math.round(e.nativeEvent.layout.height));
        setBoxW(Math.round(e.nativeEvent.layout.width));
      }}
      style={{ marginHorizontal: 10, marginBottom: 8, transformOrigin: `${holeX}px 50%`, transform: [{ rotate }] }}
    >
      {h && boxW ? (
        <Svg width={boxW} height={h + 6} style={{ position: 'absolute', top: 0, left: 0 }} aria-hidden focusable={false}>
          <Path d={d} fill={c.metin} opacity={0.14} transform="translate(0 5)" />
          <Path d={d} fill={c.yuzey} stroke={c.metin} strokeWidth={1.5} strokeLinejoin="round" />
          <Circle cx={holeX} cy={h / 2} r={6.5} fill={c.zemin} stroke={c.metin} strokeWidth={1.4} />
        </Svg>
      ) : null}
      <View style={{ paddingLeft: 42, paddingRight: 16, paddingVertical: 14, gap: 6, borderRadius: radius.control }}>
        <T v="smallStrong" color={c.rujYazi} style={{ marginRight: 40 }}>
          {t.kicker}
        </T>
        <T v="card" level={2} style={{ fontSize: 23, lineHeight: 27, marginRight: 30 }}>
          {t.title}
        </T>
        <T v="ui" color={c.metin2}>{`${body} ${first}`}</T>
        {actions}
      </View>
      {close}
    </Animated.View>
  );
}
