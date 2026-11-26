import { memo, useMemo } from 'react';
import Svg, { G, Path } from 'react-native-svg';

// A lock of hair drawn from many thin strokes: bundled at the root, full in the middle, tapered at the tip.
// Deterministic (seeded) so every render and every screenshot is identical.

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

type Stroke = { d: string; color: string; width: number; opacity: number };

export function horizontalLock(o: {
  x: number;
  y: number;
  len: number;
  h: number;
  curl?: number;
  n?: number;
  shades: readonly string[];
  sw?: number;
  seed?: number;
  op?: number;
}): Stroke[] {
  const { x, y, len, h, curl = 24, n = 30, shades, sw = 1.4, seed = 1, op = 0.9 } = o;
  const r = rng(seed);
  const out: Stroke[] = [];
  for (let i = 0; i < n; i++) {
    const d = i / (n - 1) - 0.5;
    const y0 = y + d * h * 0.35;
    const c1y = y + d * h * 1.05 - curl + (r() - 0.5) * 6;
    const c2y = y + curl + d * h * 0.8;
    const ey = y + d * h * 0.15 + (r() - 0.5) * 4;
    out.push({
      d: `M${x} ${y0.toFixed(1)}C${(x + len * 0.3).toFixed(1)} ${c1y.toFixed(1)} ${(x + len * 0.6).toFixed(1)} ${c2y.toFixed(1)} ${(x + len).toFixed(1)} ${ey.toFixed(1)}`,
      color: shades[i % shades.length],
      width: sw * (0.7 + r() * 0.6),
      opacity: op * (0.75 + r() * 0.25),
    });
  }
  return out;
}

// A lock hanging down from a point, like a swatch on the colour ring: bundled at the root, tapered at the tip.
export function verticalLock(o: {
  x: number;
  y: number;
  len: number;
  w: number;
  tipW?: number;
  curl?: number;
  n?: number;
  shades: readonly string[];
  sw?: number;
  seed?: number;
  op?: number;
}): Stroke[] {
  const { x, y, len, w, tipW = 6, curl = 20, n = 34, shades, sw = 1.5, seed = 1, op = 0.95 } = o;
  const r = rng(seed);
  const out: Stroke[] = [];
  for (let i = 0; i < n; i++) {
    const d = n === 1 ? 0 : i / (n - 1) - 0.5;
    const x0 = x + d * w * 0.4 + (r() - 0.5) * 1.5;
    const tx = x + curl * 0.5 + d * tipW + (r() - 0.5) * 3;
    const ty = y + len * (0.93 + r() * 0.07);
    const c1x = x + curl * 0.3 + d * w * 1.05 + (r() - 0.5) * 3;
    const c2x = x - curl * 0.4 + d * w * 0.8 + (r() - 0.5) * 4;
    out.push({
      d: `M${x0.toFixed(1)} ${y.toFixed(1)}C${c1x.toFixed(1)} ${(y + len * 0.3).toFixed(1)} ${c2x.toFixed(1)} ${(y + len * 0.66).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`,
      color: shades[i % shades.length],
      width: sw * (0.75 + r() * 0.5),
      opacity: op * (0.8 + r() * 0.2),
    });
  }
  return out;
}

export const Strands = memo(function Strands({
  width,
  height,
  strokes,
}: {
  width: number;
  height: number;
  strokes: Stroke[];
}) {
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden focusable={false} pointerEvents="none">
      <G fill="none" strokeLinecap="round">
        {strokes.map((s, i) => (
          <Path key={i} d={s.d} stroke={s.color} strokeWidth={s.width} strokeOpacity={s.opacity} />
        ))}
      </G>
    </Svg>
  );
});

export function useHeaderStrands(shades: readonly string[], seed = 21) {
  return useMemo(
    () => horizontalLock({ x: 0, y: 110, len: 260, h: 74, curl: 34, n: 46, shades, sw: 1.3, seed, op: 0.8 }),
    [shades, seed],
  );
}
