import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Pressable } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { T } from '@/components/T';
import { usePrefs } from '@/lib/prefs';

// A free time as a swatch tag: pointed end, punched hole. The chosen one turns ruj and swings on its
// hole a few degrees, like a tag on the colour ring (no swing when reduced motion is on).
export function TimeTag({ label, spoken, on, onPress, width }: { label: string; spoken: string; on: boolean; onPress: () => void; width: number }) {
  const { c } = usePrefs();
  const turn = useRef(new Animated.Value(on ? 1 : 0)).current;
  const reduce = useRef(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => (reduce.current = r))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (reduce.current) turn.setValue(on ? 1 : 0);
    else Animated.spring(turn, { toValue: on ? 1 : 0, useNativeDriver: false, speed: 14, bounciness: 10 }).start();
  }, [on, turn]);
  const h = 46;
  const fill = on ? c.ruj : c.yuzey;
  const edge = on ? c.ruj : c.metin;
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-6deg'] });
  return (
    <Pressable role="radio" aria-checked={on} aria-label={spoken} onPress={onPress} style={{ width, height: h + 4, justifyContent: 'center' }}>
      <Animated.View style={{ width, height: h, transform: [{ translateX: -width / 2 + 12 }, { rotate }, { translateX: width / 2 - 12 }] }}>
        <Svg width={width} height={h} style={{ position: 'absolute' }} aria-hidden focusable={false}>
          <Path d={`M14 1.5 H${width - 10} a8.5 8.5 0 0 1 8.5 8.5 V${h - 10} a8.5 8.5 0 0 1 -8.5 8.5 H14 L1.5 ${h / 2} Z`} fill={fill} stroke={edge} strokeWidth={1.5} strokeLinejoin="round" />
          <Circle cx={12} cy={h / 2} r={3.6} fill={c.zemin} stroke={on ? c.rujUstu : c.metin} strokeWidth={1.4} />
        </Svg>
        <T v="label" color={on ? c.rujUstu : c.metin} style={{ position: 'absolute', left: 20, right: 6, top: 0, bottom: 0, textAlign: 'center', textAlignVertical: 'center', lineHeight: h }}>
          {label}
        </T>
      </Animated.View>
    </Pressable>
  );
}
