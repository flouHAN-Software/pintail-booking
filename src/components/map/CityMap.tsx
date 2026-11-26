import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect } from 'react-native-svg';

import { T } from '@/components/T';
import { demoLocation, distanceKm, type Salon } from '@/data/salons';
import { fmtDistance } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { hairShades } from '@/theme/tokens';

// Our own drawing of the part of New York the salons are in: simplified shorelines of Manhattan,
// Brooklyn and Queens (and the New Jersey shore), Manhattan's tilted street grid, Central Park and
// Prospect Park. No map tiles, no third-party map service. Coordinates are [lat, lng].

type LL = [number, number];

const MANHATTAN: LL[] = [
  [40.7003, -74.015], [40.71, -74.017], [40.723, -74.013], [40.735, -74.011], [40.748, -74.009], [40.76, -74.003],
  [40.772, -73.995], [40.785, -73.986], [40.8, -73.974], [40.812, -73.962], [40.812, -73.932], [40.8, -73.93],
  [40.785, -73.942], [40.772, -73.948], [40.76, -73.958], [40.748, -73.968], [40.735, -73.974], [40.723, -73.972],
  [40.712, -73.977], [40.708, -73.998],
];
const BROOKLYN: LL[] = [
  [40.737, -73.957], [40.725, -73.962], [40.715, -73.968], [40.705, -73.985], [40.7, -73.995], [40.69, -74.001],
  [40.68, -74.01], [40.67, -74.018], [40.65, -74.03], [40.62, -74.03], [40.62, -73.86], [40.705, -73.86],
  [40.718, -73.922], [40.73, -73.94],
];
const QUEENS: LL[] = [
  [40.737, -73.957], [40.745, -73.959], [40.756, -73.948], [40.765, -73.94], [40.775, -73.93], [40.782, -73.915],
  [40.79, -73.9], [40.82, -73.86], [40.705, -73.86], [40.718, -73.922], [40.73, -73.94],
];
const JERSEY: LL[] = [
  [40.83, -74.08], [40.83, -73.985], [40.8, -73.99], [40.775, -74.005], [40.75, -74.022], [40.725, -74.028],
  [40.7, -74.035], [40.66, -74.05], [40.62, -74.08],
];
const CENTRAL_PARK: LL[] = [[40.7681, -73.9819], [40.7644, -73.973], [40.7968, -73.9493], [40.8003, -73.9582]];
const PROSPECT_PARK: LL[] = [[40.6716, -73.9708], [40.6616, -73.979], [40.6527, -73.9721], [40.661, -73.962]];

// The view is fitted to the six salons with a little room around them.
const BOX = { n: 40.792, s: 40.669, w: -74.016, e: -73.912 };
const COS = Math.cos((40.73 * Math.PI) / 180);

export type MapFrame = { w: number; h: number; top: number; bottom: number };

export function useProjection(f: MapFrame) {
  return useMemo(() => {
    const availH = Math.max(120, f.h - f.top - f.bottom);
    const spanX = (BOX.e - BOX.w) * COS;
    const spanY = BOX.n - BOX.s;
    const s = Math.min((f.w - 40) / spanX, availH / spanY);
    const cx = f.w / 2;
    const cy = f.top + availH / 2;
    const lngC = (BOX.e + BOX.w) / 2;
    const latC = (BOX.n + BOX.s) / 2;
    const p = ([lat, lng]: LL) => ({ x: cx + (lng - lngC) * COS * s, y: cy + (latC - lat) * s });
    const path = (pts: LL[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${p(q).x.toFixed(1)} ${p(q).y.toFixed(1)}`).join('') + 'Z';
    return { p, path, kmPx: s / 111 };
  }, [f.w, f.h, f.top, f.bottom]);
}

export function CityMap({
  frame,
  salons,
  mineId,
  focusId,
  onPin,
  pinLabel,
  youLabel,
}: {
  frame: MapFrame;
  salons: Salon[];
  mineId: string;
  focusId: string | null;
  onPin: (id: string) => void;
  pinLabel: (s: Salon, distance: string) => string;
  youLabel: string;
}) {
  const { c, lang, scheme } = usePrefs();
  const { p, path, kmPx } = useProjection(frame);
  const water = scheme === 'dark' ? c.zemin : '#F3DDE2';
  const land = scheme === 'dark' ? c.yuzey2 : c.zemin;
  const far = scheme === 'dark' ? c.yuzey : c.yuzey2;
  const park = c.tones.bakim.zemin;

  // Manhattan's grid runs about 29 degrees east of north.
  const grid = useMemo(() => {
    const a = (29 * Math.PI) / 180;
    const dir = { x: Math.sin(a), y: -Math.cos(a) };
    const nor = { x: Math.cos(a), y: Math.sin(a) };
    const mid = p([40.758, -73.985]);
    const L = 900;
    const out: { x1: number; y1: number; x2: number; y2: number; major: boolean }[] = [];
    const ave = 0.28 * kmPx;
    const st = 0.4 * kmPx;
    for (let i = -12; i <= 12; i++) {
      const o = { x: mid.x + nor.x * i * ave, y: mid.y + nor.y * i * ave };
      out.push({ x1: o.x - dir.x * L, y1: o.y - dir.y * L, x2: o.x + dir.x * L, y2: o.y + dir.y * L, major: true });
    }
    for (let i = -40; i <= 40; i++) {
      const o = { x: mid.x + dir.x * i * st, y: mid.y + dir.y * i * st };
      out.push({ x1: o.x - nor.x * L, y1: o.y - nor.y * L, x2: o.x + nor.x * L, y2: o.y + nor.y * L, major: false });
    }
    return out;
  }, [p, kmPx]);

  const you = p([demoLocation.lat, demoLocation.lng]);
  const label = (ll: LL, text: string, italic = false) => {
    const q = p(ll);
    return (
      <T key={text} v="small" color={c.metin2} aria-hidden style={{ position: 'absolute', left: q.x - 60, top: q.y - 10, width: 120, textAlign: 'center', fontStyle: italic ? 'italic' : 'normal', opacity: 0.9 }}>
        {text}
      </T>
    );
  };

  return (
    <View style={{ position: 'absolute', left: 0, top: 0, width: frame.w, height: frame.h, overflow: 'hidden' }}>
      <Svg width={frame.w} height={frame.h} aria-hidden focusable={false}>
        <Rect x={0} y={0} width={frame.w} height={frame.h} fill={water} />
        <Path d={path(JERSEY)} fill={far} />
        <Path d={path(BROOKLYN)} fill={land} stroke={c.cizgi} strokeWidth={1} />
        <Path d={path(QUEENS)} fill={land} stroke={c.cizgi} strokeWidth={1} />
        <Defs>
          <ClipPath id="manhattan">
            <Path d={path(MANHATTAN)} />
          </ClipPath>
        </Defs>
        <Path d={path(MANHATTAN)} fill={land} stroke={c.cizgi} strokeWidth={1} />
        <G clipPath="url(#manhattan)">
          {grid.map((g, i) => (
            <Line key={i} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} stroke={c.cizgi} strokeWidth={g.major ? 1.2 : 0.6} />
          ))}
        </G>
        <Path d={path(CENTRAL_PARK)} fill={park} />
        <Path d={path(PROSPECT_PARK)} fill={park} />
        <Circle cx={you.x} cy={you.y} r={9} fill="none" stroke={c.metin} strokeWidth={2} />
        <Circle cx={you.x} cy={you.y} r={3.5} fill={c.metin} />
      </Svg>
      {label([40.714, -74.002], 'Manhattan')}
      {label([40.694, -73.937], 'Brooklyn')}
      {label([40.738, -73.925], 'Queens')}
      {label([40.76, -74.012], 'Hudson', true)}
      {label([40.703, -73.978], 'East River', true)}
      <View aria-hidden style={{ position: 'absolute', right: 12, top: frame.top - 34, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.zemin, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: c.cizgi }}>
        <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: c.metin, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: c.metin }} />
        </View>
        <T v="smallStrong">{youLabel}</T>
      </View>
      {salons.map((s) => {
        const q = p([s.lat, s.lng]);
        const focus = s.id === focusId;
        const mine = s.id === mineId;
        const w = focus ? 40 : 32;
        const h = focus ? 50 : 40;
        const colors = hairShades[s.shade];
        return (
          <Pressable
            key={s.id}
            role="button"
            aria-label={pinLabel(s, fmtDistance(distanceKm(demoLocation, s), lang))}
            aria-pressed={focus}
            onPress={() => onPin(s.id)}
            style={{ position: 'absolute', left: q.x - 24, top: q.y - h - 2, width: 48, height: h + 6, alignItems: 'center', justifyContent: 'flex-end', zIndex: focus ? 3 : 2 }}
          >
            <View
              style={{
                width: w,
                height: h,
                borderTopLeftRadius: w / 2,
                borderTopRightRadius: w / 2,
                borderBottomLeftRadius: 4,
                borderBottomRightRadius: 4,
                backgroundColor: colors[1],
                borderWidth: mine || focus ? 3 : 2,
                borderColor: mine ? c.ruj : c.sahneUstu,
                shadowColor: '#000',
                shadowOpacity: 0.25,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 },
              }}
            />
            {focus || mine ? (
              <View style={{ position: 'absolute', top: h + 8, left: -60, right: -60, alignItems: 'center' }} pointerEvents="none">
                <View style={{ backgroundColor: mine ? c.ruj : c.metin, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                  <T v="smallStrong" color={mine ? c.rujUstu : c.zemin} numberOfLines={1}>
                    {s.name}
                  </T>
                </View>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
