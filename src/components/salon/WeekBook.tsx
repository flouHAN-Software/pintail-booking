import { useState } from 'react';
import { Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { Arch } from '@/components/Arch';
import { T } from '@/components/T';
import { SideArrows, useSideScroll } from '@/components/salon/SideScroll';
import { deskLeaveOn } from '@/data/availability';
import { closureOn } from '@/data/holidays';
import { salonById } from '@/data/salons';
import { isOpen, leaveOn, salonDay, staffWindow, type Ctx } from '@/data/schedule';
import { myBookings, seedDay } from '@/data/seed';
import { staffOf } from '@/data/staff';
import { addDays, weekday, ymd, type Day } from '@/data/time';
import { businessText } from '@/i18n/business-text';
import type { Lang } from '@/i18n/strings';
import { useBookings, withChanges } from '@/lib/bookings';
import { fmtDayLong, weekOrder, weekdayName } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { bp, radius } from '@/theme/tokens';

const NAME = 148;
// Day columns share the width left after the names; below CELL_MIN the week scrolls sideways.
const CELL_MIN = 84;
const CELL_MAX = 140;
const ROW = 68;
const HEAD = 58;

export function weekStart(day: Day, lang: Lang): Day {
  const first = weekOrder(lang)[0];
  return addDays(day, -((weekday(day) - first + 7) % 7));
}

// A week of the book at a glance: how full each stylist's working day is, so the desk can see
// where there is room before opening a day. Tapping a box opens that day.
export function WeekBook({ salonId, day, ctx, onDay }: { salonId: string; day: Day; ctx: Ctx; onDay: (d: Day) => void }) {
  const { c, lang } = usePrefs();
  const { width } = useWindowDimensions();
  const nameW = width < bp.rail ? 128 : NAME;
  const [boxW, setBoxW] = useState(0);
  const side = useSideScroll();
  const CELL = boxW ? Math.min(CELL_MAX, Math.max(CELL_MIN, Math.floor((boxW - 32 - 2 - nameW) / 7))) : CELL_MIN;
  const t = businessText[lang].week;
  const tl = businessText[lang].leave;
  const { bookings: app, changes, leaves } = useBookings();
  const salon = salonById[salonId];
  const start = weekStart(day, lang);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const people = staffOf(salonId);
  const mineAll = [...myBookings(ctx), ...app].map((b) => withChanges(b, changes));

  const fill = (staffId: string, d: Day) => {
    const p = people.find((x) => x.id === staffId)!;
    const w = staffWindow(p, d, ctx.today);
    if (!w) return null;
    const work = w.end - w.start - (w.breakEnd - w.breakStart);
    const list = [...seedDay(p, d, ctx), ...mineAll.filter((b) => b.staffId === p.id && b.day === d)].filter((b) => b.status !== 'cancelled');
    const booked = list.reduce((n, b) => n + b.minutes, 0);
    return { pct: Math.min(100, Math.round((booked / Math.max(work, 1)) * 100)), n: list.length };
  };

  const head = (d: Day) => {
    const open = isOpen(salonDay(salon, d));
    return (
      <View style={{ height: HEAD, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: c.cizgi, backgroundColor: d === ctx.today ? c.pudra : 'transparent' }}>
        <T v="smallStrong" color={open ? c.metin2 : c.metin3}>
          {weekdayName(weekday(d), lang, true)}
        </T>
        <T v="label" color={open ? c.metin : c.metin3}>
          {String(ymd(d).d)}
        </T>
      </View>
    );
  };

  const column = (d: Day, di: number) => {
    const long = fmtDayLong(d, lang);
    const edge = { width: CELL, borderLeftWidth: di ? 1 : 0, borderLeftColor: c.cizgi };
    if (!isOpen(salonDay(salon, d))) {
      const hol = closureOn(d);
      return (
        <View key={d} style={edge}>
          {head(d)}
          <View role="note" aria-label={t.closedFor(long)} style={{ height: ROW * people.length, alignItems: 'center', justifyContent: 'center', backgroundColor: c.yuzey2, paddingHorizontal: 6, gap: 4 }}>
            <T v="smallStrong" color={c.metin2} style={{ textAlign: 'center' }}>
              {t.closed}
            </T>
            {hol?.closed ? (
              <T v="small" color={c.metin3} style={{ textAlign: 'center' }}>
                {hol.name[lang]}
              </T>
            ) : null}
          </View>
        </View>
      );
    }
    return (
      <View key={d} style={edge}>
        {head(d)}
        {people.map((p, i) => {
          const first = p.name.split(' ')[0];
          const f = fill(p.id, d);
          const border = { borderTopWidth: i ? 1 : 0, borderTopColor: c.cizgi };
          if (deskLeaveOn(p.id, d, leaves) || leaveOn(p, d, ctx.today)) {
            // Time off: entered at the desk, or already in the rota.
            return (
              <Pressable
                key={p.id}
                role="button"
                aria-label={t.leaveFor(first, long)}
                onPress={() => onDay(d)}
                style={({ hovered }) => ({ height: ROW, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.yuzey2 : 'transparent', ...border })}
              >
                <View style={{ borderRadius: 6, paddingHorizontal: 7, backgroundColor: c.metin }}>
                  <T v="smallStrong" color={c.zemin}>
                    {tl.on}
                  </T>
                </View>
              </Pressable>
            );
          }
          if (!f) {
            return (
              <View key={p.id} role="note" aria-label={t.offFor(first, long)} style={{ height: ROW, alignItems: 'center', justifyContent: 'center', ...border }}>
                <T v="small" color={c.metin3}>
                  {t.off}
                </T>
              </View>
            );
          }
          const hot = f.pct >= 85;
          return (
            <Pressable
              key={p.id}
              role="button"
              aria-label={t.open(first, long, f.pct, f.n)}
              onPress={() => onDay(d)}
              style={({ hovered }) => ({ height: ROW, paddingHorizontal: 10, justifyContent: 'center', gap: 6, backgroundColor: hovered ? c.pudra : 'transparent', ...border })}
            >
              <T v="label" color={hot ? c.rujYazi : c.metin}>
                {lang === 'tr' ? `%${f.pct}` : `${f.pct}%`}
              </T>
              <View aria-hidden style={{ height: 6, borderRadius: 3, backgroundColor: c.cizgi, overflow: 'hidden' }}>
                <View style={{ width: `${f.pct}%`, height: 6, borderRadius: 3, backgroundColor: hot ? c.ruj : c.metin2 }} />
              </View>
            </Pressable>
          );
        })}
      </View>
    );
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <T v="small" color={c.metin2} style={{ flex: 1 }}>
          {t.legend}
        </T>
        <SideArrows s={side} step={CELL} back={t.earlier} forward={t.later} />
      </View>
      {/* The names stay put; on a narrow screen only the days scroll sideways. */}
      <View style={{ paddingHorizontal: 16 }} onLayout={(e) => setBoxW(e.nativeEvent.layout.width)}>
        <View style={{ alignSelf: 'flex-start', maxWidth: '100%', flexDirection: 'row', borderWidth: 1, borderColor: c.cizgi, borderRadius: radius.control, overflow: 'hidden', backgroundColor: c.yuzey }}>
          <View style={{ width: nameW, borderRightWidth: 1, borderRightColor: c.cizgi }}>
            <View style={{ height: HEAD, justifyContent: 'center', paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: c.cizgi }}>
              <T v="smallStrong" color={c.metin2}>
                {t.staff}
              </T>
            </View>
            {people.map((p, i) => (
              <View key={p.id} style={{ height: ROW, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, borderTopWidth: i ? 1 : 0, borderTopColor: c.cizgi }}>
                <Arch w={34} h={42} shade={p.shade} initial={p.name[0]} />
                <T v="label" style={{ flex: 1 }} numberOfLines={1}>
                  {p.name.split(' ')[0]}
                </T>
              </View>
            ))}
          </View>
          <ScrollView horizontal {...side.props} style={{ flexGrow: 0, flexShrink: 1 }} {...(Platform.OS === 'web' ? ({ tabIndex: 0, role: 'region', 'aria-label': businessText[lang].book.scroll } as object) : {})}>
            {days.map(column)}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
