import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Seg } from '@/components/Seg';
import { Sheet } from '@/components/Sheet';
import { T } from '@/components/T';
import type { DeskLeave } from '@/data/availability';
import { staffWindow, type Ctx } from '@/data/schedule';
import { myBookings, seedDay } from '@/data/seed';
import { staffById, type Staff } from '@/data/staff';
import { addDays, weekday, ymd, type Day } from '@/data/time';
import { businessText } from '@/i18n/business-text';
import { useBookings, withChanges } from '@/lib/bookings';
import { useLast } from '@/lib/useLast';
import { fmtDayLong, fmtDayShort, fmtRange, weekdayName } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

type Reason = DeskLeave['reason'];
const LENGTHS = ['1', '2', '3', '5'] as const;

// Time off for one stylist, entered at the desk: a start day from the next two weeks, how many days,
// and why. It closes new bookings on those days; what is already booked stays and is flagged.
export function LeaveSheet({ person: open, ctx, onClose }: { person: Staff | null; ctx: Ctx; onClose: () => void }) {
  const person = useLast(open);
  const { c, lang } = usePrefs();
  const t = businessText[lang].leave;
  const close = businessText[lang].detail.close;
  const { addLeave, bookings, changes } = useBookings();
  const strip = Array.from({ length: 14 }, (_, i) => addDays(ctx.today, i + 1));
  const firstWork = person ? (strip.find((d) => staffWindow(person, d, ctx.today)) ?? strip[0]) : strip[0];
  const [from, setFrom] = useState<Day>(firstWork);
  const [len, setLen] = useState<(typeof LENGTHS)[number]>('1');
  const [reason, setReason] = useState<Reason>('annual');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!open || !person) return;
    setFrom(firstWork);
    setLen('1');
    setReason('annual');
    setSaved(false);
    // a fresh form each time the sheet opens for someone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!person) {
    return (
      <Sheet visible={false} onClose={onClose} title="" closeLabel={close}>
        {null}
      </Sheet>
    );
  }

  const days = Number(len);
  const to = addDays(from, days - 1);
  const range = Array.from({ length: days }, (_, i) => addDays(from, i));
  const mine = [...myBookings(ctx), ...bookings].map((b) => withChanges(b, changes));
  const affected = range.reduce(
    (n, d) => n + [...seedDay(person, d, ctx), ...mine.filter((b) => b.staffId === person.id && b.day === d)].filter((b) => b.status !== 'cancelled').length,
    0,
  );

  return (
    <Sheet visible={!!open} onClose={onClose} title={t.title(person.name)} closeLabel={close}>
      {saved ? (
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.control, backgroundColor: c.pudra }}>
            <Icon name="tik" color={c.metin} />
            <View style={{ flex: 1, gap: 4 }}>
              <T v="label">{`${t.reasons[reason]} · ${fmtRange(from, to, lang)}`}</T>
              <T v="ui">{t.added}</T>
            </View>
          </View>
          <Pressable
            role="button"
            onPress={onClose}
            style={({ hovered }) => ({ minHeight: 52, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.metin2 : c.metin })}
          >
            <T v="button" color={c.zemin}>
              {close}
            </T>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={{ gap: 10 }}>
            <T v="section" level={3}>
              {t.from}
            </T>
            <ScrollView horizontal contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
              <View role="radiogroup" aria-label={t.from} style={{ flexDirection: 'row', gap: 8 }}>
                {strip.map((d) => {
                  const on = d === from;
                  const works = !!staffWindow(person, d, ctx.today);
                  return (
                    <Pressable
                      key={d}
                      role="radio"
                      aria-checked={on}
                      aria-label={fmtDayLong(d, lang)}
                      onPress={() => setFrom(d)}
                      style={({ hovered }) => ({
                        width: 62,
                        minHeight: 72,
                        borderRadius: 14,
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 2,
                        borderWidth: 1.5,
                        borderColor: on ? c.metin : c.cizgi,
                        backgroundColor: on ? c.metin : hovered ? c.yuzey2 : c.yuzey,
                      })}
                    >
                      <T v="smallStrong" color={on ? c.zemin : works ? c.metin2 : c.metin3}>
                        {weekdayName(weekday(d), lang, true)}
                      </T>
                      <T v="card" color={on ? c.zemin : works ? c.metin : c.metin3} style={{ fontSize: 22, lineHeight: 26 }}>
                        {String(ymd(d).d)}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
          <View style={{ gap: 10 }}>
            <T v="section" level={3}>
              {t.length}
            </T>
            <Seg label={t.length} value={len} options={LENGTHS.map((l) => ({ value: l, label: t.days(Number(l)) }))} onChange={setLen} />
          </View>
          <View style={{ gap: 10 }}>
            <T v="section" level={3}>
              {t.reason}
            </T>
            <Seg label={t.reason} value={reason} options={(['annual', 'training', 'sick'] as const).map((r) => ({ value: r, label: t.reasons[r] }))} onChange={setReason} />
          </View>
          <View style={{ gap: 6, padding: 14, borderRadius: radius.control, backgroundColor: c.yuzey2 }}>
            <T v="label">{`${fmtDayShort(from, lang)}${days > 1 ? ` – ${fmtDayShort(to, lang)}` : ''}`}</T>
            <T v="ui">{t.affected(affected)}</T>
          </View>
          <Pressable
            role="button"
            onPress={() => {
              addLeave({ staffId: person.id, from, days, reason });
              setSaved(true);
            }}
            style={({ hovered }) => ({ minHeight: 52, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.sahne : c.ruj })}
          >
            <T v="button" color={c.rujUstu}>
              {t.save}
            </T>
          </Pressable>
        </>
      )}
    </Sheet>
  );
}

// The time off added at the desk for this salon, each with a way to take it back.
export function LeaveList({ salonId }: { salonId: string }) {
  const { c, lang } = usePrefs();
  const t = businessText[lang].leave;
  const { leaves, removeLeave } = useBookings();
  const mine = leaves.filter((l) => staffById[l.staffId]?.salon === salonId).sort((a, b) => (a.from < b.from ? -1 : 1));
  if (!mine.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <T v="section" level={3}>
        {t.listTitle}
      </T>
      <View role="list" style={{ gap: 8 }}>
        {mine.map((l) => {
          const p = staffById[l.staffId];
          return (
            <View key={l.id} role="listitem" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, backgroundColor: c.yuzey }}>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="label">{p.name}</T>
                <T v="small" color={c.metin2}>{`${t.reasons[l.reason]} · ${fmtRange(l.from, addDays(l.from, l.days - 1), lang)}`}</T>
              </View>
              <Pressable
                role="button"
                aria-label={t.removeFor(p.name)}
                onPress={() => removeLeave(l.id)}
                style={({ hovered }) => ({ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
              >
                <T v="label">{t.remove}</T>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
