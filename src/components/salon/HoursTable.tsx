import { Pressable, View } from 'react-native';

import { Arch } from '@/components/Arch';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { closureOn } from '@/data/holidays';
import type { Salon } from '@/data/salons';
import { leaveOn, nearestWorkday, staffWindow, type Ctx } from '@/data/schedule';
import { roles, type Staff } from '@/data/staff';
import { addDays, weekday } from '@/data/time';
import { salonText } from '@/i18n/salon-text';
import { fmtDayShort, fmtHour, weekOrder, weekdayName } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

// Weekly opening hours with today marked; today's row tells the truth about holidays.
export function HoursTable({ salon, ctx }: { salon: Salon; ctx: Ctx }) {
  const { c, lang } = usePrefs();
  const s = salonText[lang];
  const todayWd = weekday(ctx.today);
  return (
    <View role="list" style={{ borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, overflow: 'hidden', backgroundColor: c.yuzey }}>
      {weekOrder(lang).map((wd, i) => {
        const h = salon.hours[wd];
        const today = wd === todayWd;
        const hol = today ? closureOn(ctx.today) : undefined;
        return (
          <View
            key={wd}
            role="listitem"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.cizgi, backgroundColor: today ? c.pudra : 'transparent' }}
          >
            <T v={today ? 'label' : 'ui'} style={{ flex: 1 }}>
              {weekdayName(wd, lang) + (today ? ` · ${s.todayTag}` : '')}
            </T>
            <T v={today ? 'label' : 'ui'} color={h && !hol?.closed ? c.metin : c.metin2} style={{ textAlign: 'right', flexShrink: 1 }}>
              {hol?.closed
                ? `${s.closed} · ${hol.name[lang]}`
                : h
                  ? `${fmtHour(h[0], lang)} – ${fmtHour(hol?.closeAt ? Math.min(h[1], hol.closeAt) : h[1], lang)}`
                  : s.closed}
            </T>
          </View>
        );
      })}
    </View>
  );
}

// One person on the team: arch with initial, role and days, today's status or leave. The salon side
// adds an action (time off) at the end of the row.
export function PersonRow({ p, ctx, action }: { p: Staff; ctx: Ctx; action?: { label: string; aria: string; onPress: () => void } }) {
  const { c, lang } = usePrefs();
  const s = salonText[lang];
  const backOn = (from: number, days: number) => fmtDayShort(nearestWorkday(p, addDays(ctx.today, from + days), 1, ctx.today), lang);
  const now = leaveOn(p, ctx.today, ctx.today);
  const soon = p.leave?.find((l) => l.from > 0 && l.from <= 14);
  const inToday = !!staffWindow(p, ctx.today, ctx.today);
  let status = now ? s.leave(now.reason[lang], backOn(now.from, now.days)) : inToday ? s.inToday : s.notToday;
  if (!now && soon) status += ` · ${s.leaveRange(soon.reason[lang], fmtDayShort(addDays(ctx.today, soon.from), lang), backOn(soon.from, soon.days))}`;
  const days = p.days
    .slice()
    .sort((a, b) => weekOrder(lang).indexOf(a) - weekOrder(lang).indexOf(b))
    .map((d) => weekdayName(d, lang, true))
    .join(', ');
  return (
    <View role="listitem" style={{ flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.cizgi }}>
      <Arch w={48} h={60} shade={p.shade} initial={p.name[0]} />
      <View style={{ flex: 1, gap: 2 }}>
        <T v="label">{p.name}</T>
        <T v="small" color={c.metin2}>{`${roles[p.role][lang]} · ${days}`}</T>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: 2 }}>
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 1 }}>
            {p.families.map((f) => (
              <Icon key={f} name={f} size={18} color={c.tones[f].serit} />
            ))}
          </View>
          <T v="small" color={inToday ? c.metin : c.metin3} style={{ flex: 1 }}>
            {status}
          </T>
        </View>
      </View>
      {action ? (
        <Pressable
          role="button"
          aria-label={action.aria}
          onPress={action.onPress}
          style={({ hovered }) => ({ minHeight: 44, paddingHorizontal: 12, borderRadius: 12, justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
        >
          <T v="label">{action.label}</T>
        </Pressable>
      ) : null}
    </View>
  );
}
