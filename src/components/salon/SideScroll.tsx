import { useRef, useState } from 'react';
import { Pressable, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';

import { Icon } from '@/components/Icon';
import { usePrefs } from '@/lib/prefs';

// A book wider than its pane scrolls sideways, but a mouse wheel only goes up and down. These two
// buttons move the book one screenful of columns at a time and only show when something is hidden.
export function useSideScroll(onX?: (x: number) => void) {
  const ref = useRef<ScrollViewInstance>(null);
  const x = useRef(0);
  const [view, setView] = useState(0);
  const [content, setContent] = useState(0);
  const [, redraw] = useState(0);
  const max = Math.max(0, content - view);
  // The ends are worked out while drawing, from the latest sizes; scrolling only redraws when one flips.
  const atStart = x.current <= 1;
  const atEnd = x.current >= max - 1;

  const props = {
    ref,
    scrollEventThrottle: 32,
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      x.current = e.nativeEvent.contentOffset.x;
      onX?.(x.current);
      if ((x.current <= 1) !== atStart || (x.current >= max - 1) !== atEnd) redraw((n) => n + 1);
    },
    onLayout: (e: LayoutChangeEvent) => setView(e.nativeEvent.layout.width),
    onContentSizeChange: (w: number) => setContent(w),
  };

  const go = (dir: 1 | -1, step: number) => {
    const seen = Math.max(1, Math.floor(view / step));
    const move = Math.max(1, seen - 1) * step; // keep one column in sight for context
    const from = Math.round(x.current / step) * step;
    const to = Math.min(max, Math.max(0, from + dir * move));
    ref.current?.scrollTo({ x: to, animated: true });
  };

  return { props, hidden: max > 1, atStart, atEnd, go, view };
}

export function SideArrows({ s, step, back, forward }: { s: ReturnType<typeof useSideScroll>; step: number; back: string; forward: string }) {
  if (!s.hidden) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      <Arrow icon="geri" label={back} off={s.atStart} onPress={() => s.go(-1, step)} />
      <Arrow icon="ileri" label={forward} off={s.atEnd} onPress={() => s.go(1, step)} />
    </View>
  );
}

function Arrow({ icon, label, off, onPress }: { icon: 'geri' | 'ileri'; label: string; off: boolean; onPress: () => void }) {
  const { c } = usePrefs();
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ hovered }) => ({
        width: 44,
        height: 44,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: off ? c.cizgi : c.metin,
        backgroundColor: hovered && !off ? c.yuzey2 : 'transparent',
      })}
    >
      <Icon name={icon} size={20} color={off ? c.metin3 : c.metin} />
    </Pressable>
  );
}
