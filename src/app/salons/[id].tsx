import { useLocalSearchParams } from 'expo-router';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { Arch } from '@/components/Arch';
import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { SalonStatus } from '@/components/SalonStatus';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HoursTable, PersonRow } from '@/components/salon/HoursTable';
import { closuresAhead } from '@/data/holidays';
import { demoLocation, distanceKm, salonById } from '@/data/salons';
import { families } from '@/data/services';
import { staffOf } from '@/data/staff';
import { salonText } from '@/i18n/salon-text';
import { useDemo } from '@/lib/demo';
import { fmtDayShort, fmtDistance, fmtHour } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

// One salon: choose it, opening hours with today marked, holidays ahead and who works there.
export default function SalonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c, lang } = usePrefs();
  const { ctx, salonId, setSalon } = useDemo();
  const { width } = useWindowDimensions();
  const s = salonText[lang];
  const sal = salonById[id ?? ''];
  const wideHead = width >= 1100 ? false : width >= 560;

  if (!sal) {
    return (
      <Screen title={s.notFound}>
        <BackLink label={s.back} />
      </Screen>
    );
  }

  const mine = sal.id === salonId;
  const people = staffOf(sal.id);
  const offered = families.filter((f) => people.some((p) => p.families.includes(f.key)));
  const ahead = closuresAhead(ctx.today, 60);

  const header = (
    <View style={{ paddingTop: 16, paddingHorizontal: 20 }}>
      <BackLink label={s.back} />
      <View style={{ flexDirection: wideHead ? 'row' : 'column', gap: 18, marginTop: 10, alignItems: wideHead ? 'flex-end' : 'flex-start' }}>
        <Arch w={118} h={152} shade={sal.shade} lock ground={c.pudra} seed={sal.name.length * 3} />
        <View style={{ flex: wideHead ? 1 : undefined, gap: 6 }}>
          <T v="display" level={1}>
            {sal.name}
          </T>
          <T v="ui" color={c.metin2}>{`${sal.borough} · ${sal.corner}`}</T>
          <T v="small" color={c.metin3}>{`${s.fromDemo}: ${fmtDistance(distanceKm(demoLocation, sal), lang)} · ${s.opened(sal.opened)}`}</T>
        </View>
      </View>
    </View>
  );

  return (
    <Screen title={sal.name} header={header}>
      <View style={{ marginTop: 18, gap: 14 }}>
        <SalonStatus salon={sal} ctx={ctx} />
        <T v="body" color={c.metin2}>
          {sal.note[lang]}
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
          {mine ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 14, borderRadius: radius.control, backgroundColor: c.pudra }}>
              <Icon name="tik" color={c.rujYazi} />
              <T v="label">{s.chosen}</T>
            </View>
          ) : (
            <Pressable
              role="button"
              onPress={() => setSalon(sal.id)}
              style={({ hovered }) => ({ minHeight: 48, paddingHorizontal: 18, justifyContent: 'center', borderRadius: radius.control, backgroundColor: hovered ? c.metin2 : c.metin })}
            >
              <T v="button" color={c.zemin}>
                {s.choose}
              </T>
            </Pressable>
          )}
          {mine ? (
            <PressableLink href="/" style={{ minHeight: 48, paddingHorizontal: 18, justifyContent: 'center', borderRadius: radius.control, backgroundColor: c.ruj }}>
              <T v="button" color={c.rujUstu}>
                {s.bookHere}
              </T>
            </PressableLink>
          ) : null}
        </View>
      </View>

      <View style={{ gap: 30, marginTop: 34 }}>
        <View style={{ gap: 12 }}>
          <T v="card" level={2}>
            {s.hours}
          </T>
          <HoursTable salon={sal} ctx={ctx} />
        </View>

        <View style={{ gap: 12 }}>
          <T v="card" level={2}>
            {s.holidays}
          </T>
          {ahead.length ? (
            <View role="list" style={{ gap: 8 }}>
              {ahead.map((h) => (
                <View key={h.day} role="listitem" style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                  <View style={{ marginTop: 1 }}>
                    <Icon name={h.closed ? 'kapali' : 'saat'} size={20} color={c.metin2} />
                  </View>
                  <T v="ui" style={{ flex: 1 }}>
                    {`${fmtDayShort(h.day, lang)} · ${h.name[lang]} · ${h.closed ? s.closed : s.earlyClose(fmtHour(h.closeAt ?? 0, lang))}`}
                  </T>
                </View>
              ))}
            </View>
          ) : (
            <T v="ui" color={c.metin2}>
              {s.noHolidays}
            </T>
          )}
        </View>

        <View style={{ gap: 12 }}>
          <T v="card" level={2}>
            {s.offers}
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {offered.map((f) => (
              <View key={f.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, minHeight: 38, borderRadius: 9, backgroundColor: c.tones[f.key].zemin }}>
                <Icon name={f.key} size={20} color={c.tones[f.key].serit} />
                <T v="smallStrong">{f.name[lang]}</T>
              </View>
            ))}
          </View>
        </View>

        <View style={{ gap: 6 }}>
          <T v="card" level={2}>
            {`${s.people} · ${people.length}`}
          </T>
          <View role="list">
            {people.map((p) => (
              <PersonRow key={p.id} p={p} ctx={ctx} />
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

function BackLink({ label }: { label: string }) {
  const { c } = usePrefs();
  return (
    <PressableLink
      href="/salons"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', minHeight: 44, paddingRight: 12, borderRadius: 10 }}
      hoverStyle={{ backgroundColor: c.yuzey2 }}
    >
      <Icon name="geri" color={c.rujYazi} />
      <T v="label" color={c.rujYazi}>
        {label}
      </T>
    </PressableLink>
  );
}
