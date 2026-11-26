import { Pressable, View, useWindowDimensions } from 'react-native';

import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { FitHero } from '@/components/FitHero';
import { T } from '@/components/T';
import { salonById } from '@/data/salons';
import type { Booking } from '@/data/seed';
import { priceFor, serviceById } from '@/data/services';
import { staffById } from '@/data/staff';
import { addDays } from '@/data/time';
import { bookText } from '@/i18n/book-text';
import { flowText } from '@/i18n/flow-text';
import { useBookings } from '@/lib/bookings';
import { useDemo } from '@/lib/demo';
import { fmtDayLong, fmtDayShort, fmtMoney, fmtTime } from '@/lib/format';
import { minutesUntil } from '@/lib/mine';
import { usePrefs } from '@/lib/prefs';

// The appointment ticket (after Flighty's flight card): a countdown on top, the visit in large type,
// and a timeline from the last moment to cancel for free, through the start, to the end.
export function Ticket({ b, heading = true, onAction }: { b: Booking; heading?: boolean; onAction?: () => void }) {
  const { c, lang } = usePrefs();
  const { askCancel } = useBookings();
  const a = flowText[lang].actions;
  const { ctx } = useDemo();
  const { width } = useWindowDimensions();
  const s = bookText[lang].ticket;
  const svc = serviceById[b.serviceId];
  const st = staffById[b.staffId];
  const sal = salonById[b.salonId];
  const until = minutesUntil(b, ctx);
  const deadline = until - svc.cancelHours * 60; // minutes from now
  const deadlineAbs = ctx.nowMin + deadline; // minutes from today's midnight
  const deadlineDay = addDays(ctx.today, Math.floor(deadlineAbs / 1440));
  const deadlineMin = ((deadlineAbs % 1440) + 1440) % 1440;
  const passed = deadline <= 0;
  const narrow = width < 520;

  const steps = [
    { key: 'cancel', label: s.cancelBy, value: `${fmtDayShort(deadlineDay, lang)} · ${fmtTime(deadlineMin, lang)}`, done: passed },
    { key: 'start', label: s.start, value: fmtTime(b.start, lang), done: until <= 0 },
    { key: 'end', label: s.end, value: fmtTime(b.start + b.minutes, lang), done: false },
  ];

  return (
    <View style={{ marginTop: 26 }}>
      {/* The ring and string it hangs from, like a swatch on the colour ring. */}
      <View aria-hidden style={{ alignItems: 'center', height: 26, marginBottom: -12, zIndex: 1 }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: c.ruj }} />
      </View>
      <View style={{ backgroundColor: c.yuzey, borderRadius: 22, borderWidth: 1.5, borderColor: c.ruj, padding: 20, paddingTop: 26, gap: 14 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <T v="smallStrong" color={c.metin2} level={heading ? 2 : undefined}>
            {s.next}
          </T>
          <T v="label" color={c.rujYazi}>
            {until > 0 ? s.countdown(until) : s.started}
          </T>
        </View>
        <View>
          <FitHero text={fmtTime(b.start, lang)} max={narrow ? 64 : 76} />
          <T v="section" style={{ marginTop: 4 }}>
            {fmtDayLong(b.day, lang)}
          </T>
        </View>
        <View style={{ gap: 8, borderTopWidth: 1, borderTopColor: c.cizgi, borderStyle: 'dashed', paddingTop: 14 }}>
          <Row icon={svc.family} color={c.tones[svc.family].serit} text={svc.name[lang]} />
          <Row icon="kisi" color={c.metin2} text={s.withWhom(st.name)} />
          <Row icon="konum" color={c.metin2} text={`${sal.name} · ${sal.corner}`} />
          <Row icon="etiket" color={c.metin2} text={`${fmtMoney(priceFor(svc, st.tier))} · ${s.payAtSalon}`} />
        </View>

        {/* Timeline */}
        <View role="list" style={{ flexDirection: narrow ? 'column' : 'row', gap: narrow ? 10 : 0, marginTop: 4 }}>
          {steps.map((step, i) => (
            <View key={step.key} role="listitem" style={{ flex: narrow ? undefined : 1, flexDirection: narrow ? 'row' : 'column', gap: narrow ? 12 : 8, alignItems: narrow ? 'flex-start' : 'stretch' }}>
              <View style={{ flexDirection: narrow ? 'column' : 'row', alignItems: 'center', width: narrow ? 18 : undefined }}>
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    borderWidth: 2.5,
                    borderColor: step.key === 'cancel' && passed ? c.metin3 : c.ruj,
                    backgroundColor: step.done ? (step.key === 'cancel' ? c.metin3 : c.ruj) : c.yuzey,
                  }}
                />
                {i < steps.length - 1 ? <View style={narrow ? { width: 2, flex: 1, minHeight: 26, backgroundColor: c.cizgi } : { height: 2, flex: 1, backgroundColor: c.cizgi }} /> : null}
              </View>
              <View style={{ flex: narrow ? 1 : undefined, paddingRight: 8 }}>
                <T v="small" color={c.metin2}>
                  {step.label}
                </T>
                <T v="label" style={step.key === 'cancel' && passed ? { textDecorationLine: 'line-through', color: c.metin3 } : null}>
                  {step.value}
                </T>
              </View>
            </View>
          ))}
        </View>
        {passed && until > 0 ? (
          <T v="small" color={c.metin}>
            {s.cancelPassed}
          </T>
        ) : null}
        <T v="small" color={c.metin3}>
          {s.demo}
        </T>
        {until > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <PressableLink
              href={`/book/${b.serviceId}?staff=${b.staffId}&replace=${b.id}` as never}
              onPress={onAction}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: c.cerceve }}
              hoverStyle={{ backgroundColor: c.yuzey2 }}
            >
              <Icon name="saat" size={20} color={c.metin} />
              <T v="label">{a.change}</T>
            </PressableLink>
            <Pressable
              role="button"
              onPress={() => {
                onAction?.();
                askCancel(b.id);
              }}
              style={({ hovered }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
            >
              <Icon name="carpi" size={20} color={c.metin} />
              <T v="label">{a.cancel}</T>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Row({ icon, color, text }: { icon: Parameters<typeof Icon>[0]['name']; color: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ width: 24, alignItems: 'center' }}>
        <Icon name={icon} size={22} color={color} />
      </View>
      <T v="ui" style={{ flex: 1 }}>
        {text}
      </T>
    </View>
  );
}

