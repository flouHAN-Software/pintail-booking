import { View } from 'react-native';

import { Arch } from '@/components/Arch';
import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { SalonStatus } from '@/components/SalonStatus';
import { T } from '@/components/T';
import { demoLocation, distanceKm, type Salon } from '@/data/salons';
import type { Ctx } from '@/data/schedule';
import { staffOf } from '@/data/staff';
import { salonText } from '@/i18n/salon-text';
import { fmtDistance } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

// A salon as a card: its own lock in the arched mirror, open or closed now, distance and team size.
export function SalonCard({ salon, ctx, mine, focused, seed }: { salon: Salon; ctx: Ctx; mine: boolean; focused?: boolean; seed: number }) {
  const { c, lang } = usePrefs();
  const s = salonText[lang];
  return (
    <PressableLink
      href={`/salons/${salon.id}` as never}
      style={{
        flexDirection: 'row',
        gap: 16,
        padding: 16,
        alignItems: 'center',
        borderRadius: radius.control,
        backgroundColor: focused ? c.pudra : c.yuzey,
        borderWidth: mine ? 2 : 1,
        borderColor: mine ? c.ruj : c.cizgi,
      }}
      hoverStyle={{ backgroundColor: c.yuzey2 }}
    >
      <Arch w={72} h={92} shade={salon.shade} lock ground={focused ? c.yuzey : c.pudra} seed={seed} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <T v="card">{salon.name}</T>
          {mine ? (
            <View style={{ backgroundColor: c.ruj, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
              <T v="smallStrong" color={c.rujUstu}>
                {s.selected}
              </T>
            </View>
          ) : null}
        </View>
        <T v="ui" color={c.metin2}>
          {`${salon.borough} · ${salon.corner}`}
        </T>
        <View style={{ marginTop: 4 }}>
          <SalonStatus salon={salon} ctx={ctx} />
        </View>
        <T v="small" color={c.metin2} style={{ marginTop: 2 }}>
          {`${fmtDistance(distanceKm(demoLocation, salon), lang)} · ${s.team(staffOf(salon.id).length)}`}
        </T>
      </View>
      <Icon name="ileri" color={c.metin3} />
    </PressableLink>
  );
}
