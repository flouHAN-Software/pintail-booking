import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import type { Salon } from '@/data/salons';
import { salonNow, type Ctx } from '@/data/schedule';
import { addDays } from '@/data/time';
import { salonText } from '@/i18n/salon-text';
import { fmtDayShort, fmtHour } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';

// "Open now · closes 8 PM" / "Closed today · Thanksgiving / Opens tomorrow at 10 AM".
// Told with an icon and words, never colour alone.
export function salonStatusText(salon: Salon, ctx: Ctx, lang: 'tr' | 'en') {
  const s = salonText[lang];
  const n = salonNow(salon, ctx);
  if (n.open) return { open: true, main: s.openNow(fmtHour(n.close, lang)), sub: n.closure ? n.closure.name[lang] : undefined };
  const main = n.closure ? s.closedHoliday(n.closure.name[lang]) : n.weekly ? s.closedToday : s.closedNow;
  let sub: string | undefined;
  if (n.next) {
    const day = n.next.day === ctx.today ? s.today : n.next.day === addDays(ctx.today, 1) ? s.tomorrow : fmtDayShort(n.next.day, lang);
    sub = s.opens(day, fmtHour(n.next.open, lang));
  }
  return { open: false, main, sub };
}

export function SalonStatus({ salon, ctx, color, subColor }: { salon: Salon; ctx: Ctx; color?: string; subColor?: string }) {
  const { c, lang } = usePrefs();
  const st = salonStatusText(salon, ctx, lang);
  const col = color ?? c.metin;
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
      <View style={{ marginTop: 1 }}>
        <Icon name={st.open ? 'saat' : 'kapali'} size={20} color={col} />
      </View>
      <View style={{ flex: 1 }}>
        <T v="label" color={col}>
          {st.main}
        </T>
        {st.sub ? (
          <T v="small" color={subColor ?? c.metin2}>
            {st.sub}
          </T>
        ) : null}
      </View>
    </View>
  );
}
