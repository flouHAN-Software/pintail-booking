import { Pressable, View } from 'react-native';

import { T } from '@/components/T';
import { serviceById } from '@/data/services';
import { staffById } from '@/data/staff';
import { bookText } from '@/i18n/book-text';
import { useDemo } from '@/lib/demo';
import { fmtDayShort, fmtTime } from '@/lib/format';
import { minutesUntil, useMine } from '@/lib/mine';
import { usePrefs } from '@/lib/prefs';

// The ticket in your pocket (after Apple Music's mini player): on every other screen the next
// appointment waits just above the comb bar; tapping it opens the full ticket.
export function MiniTicket() {
  const { c, lang } = usePrefs();
  const { ctx, openSheet } = useDemo();
  const { next } = useMine();
  if (!next) return null;
  const s = bookText[lang].ticket;
  const svc = serviceById[next.serviceId];
  const st = staffById[next.staffId];
  const until = minutesUntil(next, ctx);
  const when = `${fmtDayShort(next.day, lang)} · ${fmtTime(next.start, lang)}`;
  const what = `${svc.name[lang]} · ${st.name}`;
  return (
    <Pressable
      role="button"
      onPress={() => openSheet('ticket')}
      style={({ hovered }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 60,
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: hovered ? c.yuzey2 : c.yuzey,
        borderTopWidth: 1,
        borderTopColor: c.cizgi,
      })}
    >
      <T v="small" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 }}>{`${s.open}:`}</T>
      <View aria-hidden style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2.5, borderColor: c.ruj }} />
      <View style={{ flex: 1 }}>
        <T v="label">{when}</T>
        <T v="small" color={c.metin2}>
          {what}
        </T>
      </View>
      <View style={{ backgroundColor: c.pudra, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, maxWidth: 160 }}>
        <T v="smallStrong" color={c.metin} style={{ textAlign: 'right' }}>
          {until > 0 ? s.countdownShort(until) : s.started}
        </T>
      </View>
    </Pressable>
  );
}
