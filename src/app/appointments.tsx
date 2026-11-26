import { View } from 'react-native';

import { Arch } from '@/components/Arch';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Ticket } from '@/components/ticket/Ticket';
import { salonById } from '@/data/salons';
import { serviceById } from '@/data/services';
import { staffById } from '@/data/staff';
import { bookText } from '@/i18n/book-text';
import { fmtDayLong, fmtTime } from '@/lib/format';
import { useMine } from '@/lib/mine';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

// My appointments: the upcoming ticket(s) on top, then the past with the stylist's notes and,
// for colour, the formula used, so the next stylist can repeat it.
export default function Appointments() {
  const { c, lang } = usePrefs();
  const s = bookText[lang].bookings;
  const { upcoming, past } = useMine();
  return (
    <Screen title={s.title}>
      <View style={{ marginTop: 8 }}>
        {upcoming.length ? (
          upcoming.map((b) => <Ticket key={b.id} b={b} />)
        ) : (
          <T v="body" color={c.metin2} style={{ marginTop: 12 }}>
            {s.none}
          </T>
        )}
      </View>
      <T v="card" level={2} style={{ marginTop: 34, marginBottom: 6 }}>
        {s.past}
      </T>
      <View role="list">
        {past.map((b) => {
          const svc = serviceById[b.serviceId];
          const st = staffById[b.staffId];
          const sal = salonById[b.salonId];
          const status = b.replacedBy ? 'moved' : b.status === 'cancelled' ? (b.late ? 'late' : 'cancelled') : b.status === 'noshow' ? 'noshow' : 'done';
          return (
            <View key={b.id} role="listitem" style={{ flexDirection: 'row', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: c.cizgi }}>
              <Arch w={40} h={50} shade={st.shade} initial={st.name[0]} />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <T v="label" style={{ flexShrink: 1 }} color={status === 'done' ? c.metin : c.metin2}>
                    {`${fmtDayLong(b.day, lang)} · ${fmtTime(b.start, lang)}`}
                  </T>
                  <View style={{ borderRadius: 6, paddingHorizontal: 7, paddingVertical: 1, borderWidth: 1.5, borderColor: status === 'done' ? c.cerceve : c.metin3 }}>
                    <T v="smallStrong" color={c.metin2}>
                      {s.status[status]}
                    </T>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name={svc.family} size={18} color={c.tones[svc.family].serit} />
                  <T v="ui" style={{ flex: 1 }}>{`${svc.name[lang]} · ${st.name} · ${sal.name}`}</T>
                </View>
                {b.note ? (
                  <T v="small" color={c.metin2}>
                    {`${s.note}: ${b.note[lang]}`}
                  </T>
                ) : null}
                {b.formula ? (
                  <View style={{ alignSelf: 'flex-start', marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.tag, backgroundColor: c.tones.renk.zemin }}>
                    <View aria-hidden style={{ width: 8, height: 8, borderRadius: 4, borderWidth: 1.5, borderColor: c.tones.renk.serit }} />
                    <T v="smallStrong">{`${s.formula}: ${b.formula[lang]}`}</T>
                  </View>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
