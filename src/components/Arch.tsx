import { useMemo } from 'react';
import { View } from 'react-native';

import { Strands, verticalLock } from '@/components/Strands';
import { T } from '@/components/T';
import type { ShadeKey } from '@/data/salons';
import { hairShades } from '@/theme/tokens';

const LIGHT: ShadeKey[] = ['9/1', 'pudra'];

// The arched salon mirror. Holds either a hanging lock in the salon's shade (salon cards) or a
// person's initial on their own hair shade (team).
export function Arch({
  w,
  h,
  shade,
  initial,
  lock,
  ground,
  seed = 7,
}: {
  w: number;
  h: number;
  shade: ShadeKey;
  initial?: string;
  lock?: boolean;
  ground?: string;
  seed?: number;
}) {
  const colors = hairShades[shade];
  const strokes = useMemo(
    () => (lock ? verticalLock({ x: w / 2, y: -4, len: h * 0.98, w: w * 0.78, tipW: 8, curl: seed % 2 ? 10 : -10, n: 64, shades: colors, sw: 1.4, seed }) : []),
    [lock, w, h, colors, seed],
  );
  return (
    <View
      aria-hidden
      style={{
        width: w,
        height: h,
        borderTopLeftRadius: w / 2,
        borderTopRightRadius: w / 2,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        overflow: 'hidden',
        backgroundColor: lock ? ground : colors[1],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {lock ? <Strands width={w} height={h} strokes={strokes} /> : null}
      {initial ? (
        <T v="card" color={LIGHT.includes(shade) ? '#2A1119' : '#FFF1EC'} style={{ fontSize: Math.round(w * 0.44), lineHeight: Math.round(w * 0.5), marginTop: h * 0.1 }}>
          {initial}
        </T>
      ) : null}
    </View>
  );
}
