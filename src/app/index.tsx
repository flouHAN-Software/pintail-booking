import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Platform, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { SalonStatus } from '@/components/SalonStatus';
import { Screen } from '@/components/Screen';
import { CONCEPT_URL } from '@/components/shell/Sheets';
import { Strands, useHeaderStrands } from '@/components/Strands';
import { T } from '@/components/T';
import { Ticket } from '@/components/ticket/Ticket';
import { Wordmark } from '@/components/Wordmark';
import { firstFree } from '@/data/availability';
import { salonById } from '@/data/salons';
import { families, priceRange, services } from '@/data/services';
import { staffOf } from '@/data/staff';
import { addDays } from '@/data/time';
import { bookText } from '@/i18n/book-text';
import { useDemo } from '@/lib/demo';
import { fmtMoney, fmtTime, weekdayName } from '@/lib/format';
import { useBookings } from '@/lib/bookings';
import { useMine } from '@/lib/mine';
import { usePrefs } from '@/lib/prefs';
import { hairShades, radius } from '@/theme/tokens';
import { typeScale } from '@/theme/type';
import { weekday } from '@/data/time';

// Book: the client's home. The salon on a ruj stage, the next appointment as a ticket, then every
// service with its next free times right beside it (Zocdoc's idea: no profile-calendar-time chain).
export default function Book() {
  const { c, t, lang, scheme } = usePrefs();
  const { ctx, salonId } = useDemo();
  const { next } = useMine();
  const { bookings, cancelledIds, leaves } = useBookings();
  const insets = useSafeAreaInsets();
  const phone = useWindowDimensions().width < 768;
  const h = bookText[lang].home;
  const salon = salonById[salonId];
  const strokes = useHeaderStrands(scheme === 'dark' ? hairShades.sahneDark : hairShades.sahneLight);
  const stage = { dataSet: { onStage: 'true' } } as object;

  const offered = useMemo(() => {
    const fams = new Set(staffOf(salonId).flatMap((p) => p.families));
    return families
      .filter((f) => fams.has(f.key))
      .map((f) => ({
        f,
        list: services
          .filter((s) => s.family === f.key)
          .map((s) => ({ s, slots: firstFree({ serviceId: s.id, salonId, ctx, extra: bookings, cancelled: cancelledIds, leaves }) })),
      }));
  }, [salonId, ctx, bookings, cancelledIds, leaves]);

  const dayWord = (d: string) => (d === ctx.today ? h.today : d === addDays(ctx.today, 1) ? h.tomorrow : weekdayName(weekday(d), lang, true));

  const header = (
    <View {...stage} style={{ backgroundColor: c.sahne, paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 26, overflow: 'hidden' }}>
      <StatusBar style="light" />
      <View style={{ position: 'absolute', right: -40, bottom: -66 }} aria-hidden pointerEvents="none">
        <Strands width={230} height={220} strokes={strokes} />
      </View>
      {phone ? (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <Wordmark color={c.sahneUstu} size={32} />
          <ConceptChip label={t.concept} color={c.sahneUstu} />
        </View>
      ) : null}
      <T v="display" level={1} color={c.sahneUstu} style={{ marginTop: phone ? 18 : 6 }}>
        {h.title}
      </T>
      <View style={{ marginTop: 8 }}>
        <T v="section" color={c.sahneUstu}>
          {salon.name}
        </T>
        <T v="ui" color={c.sahneUstu}>
          {salon.corner}
        </T>
      </View>
      <View style={{ marginTop: 10, maxWidth: 420 }}>
        <SalonStatus salon={salon} ctx={ctx} color={c.sahneUstu} subColor={c.sahneUstu} />
      </View>
      <PressableLink
        href="/salons"
        style={{ alignSelf: 'flex-start', marginTop: 14, minHeight: 48, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.control, borderWidth: 1.5, borderColor: c.sahneUstu }}
        hoverStyle={{ backgroundColor: 'rgba(255,241,236,0.14)' }}
      >
        <T v="label" color={c.sahneUstu}>
          {h.changeSalon}
        </T>
      </PressableLink>
    </View>
  );

  return (
    <Screen title={h.title} header={header}>
      {next ? <Ticket b={next} /> : null}
      <T v="card" level={2} style={{ marginTop: 34 }}>
        {h.services}
      </T>
      {offered.map(({ f, list }) => (
        <View key={f.key} style={{ marginTop: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: c.tones[f.key].serit }}>
            <Icon name={f.key} color={c.tones[f.key].serit} />
            <T v="label" level={3}>
              {f.name[lang]}
            </T>
          </View>
          <View role="list">
            {list.map(({ s, slots }) => {
              const [a, b] = priceRange(s);
              const price = a === 0 ? h.costFree : s.from ? h.from(fmtMoney(a)) : a === b ? fmtMoney(a) : `${fmtMoney(a)}–${b}`;
              return (
                <View key={s.id} role="listitem" style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.cizgi, gap: 6 }}>
                  <PressableLink
                    href={`/book/${s.id}` as never}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingVertical: 4, borderRadius: 10 }}
                    hoverStyle={{ backgroundColor: c.yuzey2 }}
                  >
                    <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 }}>
                      <T v="label" style={{ fontSize: 17, lineHeight: 22, flexShrink: 1 }}>
                        {s.name[lang]}
                      </T>
                      <T v="ui" color={c.metin2}>{`${durationOf(s.minutes, lang)} · ${price}`}</T>
                    </View>
                    <Icon name="ileri" size={20} color={c.metin3} />
                  </PressableLink>
                  {slots.length ? (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }} aria-label={h.free}>
                      {slots.map((x) => (
                        <PressableLink
                          key={`${x.day}-${x.start}`}
                          href={`/book/${s.id}?day=${x.day}&start=${x.start}` as never}
                          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 10, paddingRight: 12, minHeight: 44, borderRadius: radius.tag, backgroundColor: c.pudra }}
                          hoverStyle={{ backgroundColor: c.yuzey2 }}
                        >
                          <View aria-hidden style={{ width: 7, height: 7, borderRadius: 4, borderWidth: 1.5, borderColor: c.metin2 }} />
                          <T v="smallStrong">{`${dayWord(x.day)} ${fmtTime(x.start, lang)}`}</T>
                        </PressableLink>
                      ))}
                    </View>
                  ) : (
                    <T v="small" color={c.metin2}>
                      {h.noneSoon}
                    </T>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </Screen>
  );
}

function durationOf(min: number, lang: 'tr' | 'en') {
  const hh = Math.floor(min / 60);
  const m = min % 60;
  if (lang === 'tr') return [hh ? `${hh} sa` : '', m ? `${m} dk` : ''].filter(Boolean).join(' ');
  return [hh ? `${hh} hr` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
}

function ConceptChip({ label, color }: { label: string; color: string }) {
  const web = Platform.OS === 'web' ? { href: CONCEPT_URL, hrefAttrs: { target: '_blank', rel: 'noopener' } } : {};
  return (
    <Text role="link" {...web} style={[typeScale.smallStrong, { color, borderWidth: 1.5, borderColor: color, borderRadius: radius.tag, paddingHorizontal: 12, paddingVertical: 12, overflow: 'hidden' }]}>
      {label}
    </Text>
  );
}
