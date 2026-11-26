import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { T } from '@/components/T';
import { typeScale } from '@/theme/type';

// "Pintail" set in Gloock with the pintail comb lying underneath.
export function Wordmark({ color, size = 30, comb = true }: { color: string; size?: number; comb?: boolean }) {
  const w = size * 3.4;
  return (
    <View accessible aria-label="Pintail" role="img">
      <T v="display" color={color} style={{ fontSize: size, lineHeight: size * 1.05, letterSpacing: -size * 0.02 }} aria-hidden>
        Pintail
      </T>
      {comb ? (
        <Svg width={w} height={size * 0.34} viewBox="0 0 102 10" aria-hidden focusable={false} style={{ marginTop: 2 }}>
          <Path d="M1 3.5h38" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
          <Rect x={39} y={2} width={30} height={3.2} rx={1.6} fill={color} />
          <Path d="M41 5v4M44 5v4M47 5v4M50 5v4M53 5v4M56 5v4M59 5v3M62 5v3M65 5v3" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
          <Path d="M69 3.6h32" stroke={color} strokeWidth={0.8} strokeLinecap="round" opacity={0.75} />
        </Svg>
      ) : null}
    </View>
  );
}

export const wordmarkStyle = typeScale.display;
