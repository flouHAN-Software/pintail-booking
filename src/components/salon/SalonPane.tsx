import Head from 'expo-router/head';
import { useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Seg } from '@/components/Seg';
import { T } from '@/components/T';
import { DayBook } from '@/components/salon/DayBook';
import { HoursTable, PersonRow } from '@/components/salon/HoursTable';
import { LeaveList, LeaveSheet } from '@/components/salon/LeaveSheet';
import { WeekBook, weekStart } from '@/components/salon/WeekBook';
import { closureOn } from '@/data/holidays';
import { salonById } from '@/data/salons';
import { isOpen, nextOpenDay, salonDay } from '@/data/schedule';
import { myBookings, waitlist } from '@/data/seed';
import { serviceById } from '@/data/services';
import { staffById, staffOf, type Staff } from '@/data/staff';
import { addDays } from '@/data/time';
import { businessText } from '@/i18n/business-text';
import { useBookings } from '@/lib/bookings';
import { useDemo, type SalonTab } from '@/lib/demo';
import { fmtDayLong, fmtDayShort, fmtRange, fmtTime } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { bp, radius } from '@/theme/tokens';

const APP_START = Date.now();

// Salon mode: a bordo desk header (salon, day, sections) over the book, waitlist or hours.
// Looks unlike the client side on purpose: the salon team works here, not the client.
export function SalonPane({ tab, onTab, primary }: { tab: SalonTab; onTab: (t: SalonTab) => void; primary: boolean }) {
  const { c, lang } = usePrefs();
  const { ctx, salonId, bookDay, setBookDay, openSheet } = useDemo();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const phone = width < bp.rail;
  const s = businessText[lang];
  const salon = salonById[salonId];
  const openToday = isOpen(salonDay(salon, ctx.today));
  const day = bookDay ?? (openToday ? ctx.today : nextOpenDay(salon, ctx.today));
  const isToday = day === ctx.today;
  const autoMoved = !bookDay && !openToday;
  const [view, setView] = useState<'day' | 'week'>('day');
  const [leaveFor, setLeaveFor] = useState<Staff | null>(null);
  const week = view === 'week';
  const wStart = weekStart(day, lang);
  const wEnd = addDays(wStart, 6);
  const inThisWeek = ctx.today >= wStart && ctx.today <= wEnd;

  const tabs: SalonTab[] = ['book', 'waitlist', 'hours'];

  return (
    <View style={{ flex: 1, backgroundColor: c.zemin, minWidth: 0 }}>
      {primary ? (
        <Head>
          <title>{`Pintail · ${s.mode} · ${s.tabs[tab]}`}</title>
        </Head>
      ) : null}
      <View style={{ backgroundColor: c.bordo, paddingTop: phone ? insets.top + 12 : 16, paddingHorizontal: 16, paddingBottom: 12, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <T v="smallStrong" color={c.bordoUstu} style={{ opacity: 0.9 }}>
              {s.mode}
            </T>
            <T v="card" color={c.bordoUstu} level={primary ? 1 : 2}>
              {salon.name}
            </T>
          </View>
          {phone ? (
            <Pressable
              role="button"
              aria-label={lang === 'tr' ? 'Hesabım: Elif Demir' : 'My account: Elif Demir'}
              onPress={() => openSheet('account')}
              style={({ hovered }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: hovered ? 'rgba(255,241,236,0.1)' : 'transparent' })}
            >
              <View aria-hidden style={{ width: 34, height: 42, borderTopLeftRadius: 17, borderTopRightRadius: 17, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, backgroundColor: c.pudra, alignItems: 'center', justifyContent: 'center' }}>
                <T v="card" style={{ fontSize: 21, lineHeight: 25, marginTop: 4 }}>
                  E
                </T>
              </View>
            </Pressable>
          ) : null}
        </View>
        {tab === 'book' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <DayButton icon="geri" label={week ? s.week.prev : s.prev} onPress={() => setBookDay(addDays(day, week ? -7 : -1))} />
            <T v="label" color={c.bordoUstu} style={{ flex: 1, textAlign: 'center' }} aria-live="polite">
              {week ? fmtRange(wStart, wEnd, lang) : phone ? fmtDayShort(day, lang) : fmtDayLong(day, lang)}
            </T>
            <DayButton icon="ileri" label={week ? s.week.next : s.next} onPress={() => setBookDay(addDays(day, week ? 7 : 1))} />
            {(week ? !inThisWeek : !isToday) ? (
              <Pressable
                role="button"
                onPress={() => setBookDay(ctx.today)}
                style={({ hovered }) => ({ minHeight: 44, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'center', borderWidth: 1.5, borderColor: c.bordoUstu, backgroundColor: hovered ? 'rgba(255,241,236,0.1)' : 'transparent' })}
              >
                <T v="label" color={c.bordoUstu}>
                  {week ? s.week.thisWeek : s.today}
                </T>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        <View role="tablist" aria-label={s.sections} style={{ flexDirection: 'row', gap: 4, backgroundColor: 'rgba(255,241,236,0.1)', borderRadius: radius.control, padding: 4 }}>
          {tabs.map((k) => {
            const on = k === tab;
            return (
              <Pressable
                key={k}
                role="tab"
                aria-selected={on}
                onPress={() => onTab(k)}
                style={({ hovered }) => ({ flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.bordoUstu : hovered ? 'rgba(255,241,236,0.12)' : 'transparent' })}
              >
                <T v="label" color={on ? c.bordo : c.bordoUstu}>
                  {s.tabs[k]}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>
      <ScrollView role="tabpanel" style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
        {tab === 'book' ? (
          <View style={{ paddingHorizontal: 16, paddingTop: 14, maxWidth: 260 + 32 }}>
            <Seg label={s.view.label} value={view} options={[{ value: 'day', label: s.view.day }, { value: 'week', label: s.view.week }]} onChange={setView} />
          </View>
        ) : null}
        {tab === 'book' && autoMoved && !week ? (
          <View style={{ marginHorizontal: 16, marginTop: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 12, borderRadius: radius.control, backgroundColor: c.pudra }}>
            <Icon name="bilgi" size={20} color={c.metin} />
            <T v="ui" style={{ flex: 1 }}>
              {s.book.showingNext(closureOn(ctx.today)?.name[lang] ?? s.book.closedWeekly, fmtDayLong(day, lang))}
            </T>
          </View>
        ) : null}
        {tab === 'book' && !week ? <DayBook salonId={salonId} day={day} ctx={ctx} onDay={setBookDay} /> : null}
        {tab === 'book' && week ? (
          <WeekBook
            salonId={salonId}
            day={day}
            ctx={ctx}
            onDay={(d) => {
              setBookDay(d);
              setView('day');
            }}
          />
        ) : null}
        {tab === 'waitlist' ? <WaitlistView /> : null}
        {tab === 'hours' ? (
          <View style={{ padding: 16, gap: 22, maxWidth: 720 }}>
            <View style={{ gap: 10 }}>
              <T v="card" level={primary ? 2 : 3}>
                {s.hours.weekly}
              </T>
              <HoursTable salon={salon} ctx={ctx} />
            </View>
            <View style={{ gap: 6 }}>
              <T v="card" level={primary ? 2 : 3}>
                {s.hours.team}
              </T>
              <View role="list">
                {staffOf(salonId).map((p) => (
                  <PersonRow key={p.id} p={p} ctx={ctx} action={{ label: s.leave.add, aria: s.leave.addFor(p.name), onPress: () => setLeaveFor(p) }} />
                ))}
              </View>
            </View>
            <LeaveList salonId={salonId} />
          </View>
        ) : null}
      </ScrollView>
      <LeaveSheet person={leaveFor} ctx={ctx} onClose={() => setLeaveFor(null)} />
    </View>
  );
}

function DayButton({ icon, label, onPress }: { icon: 'geri' | 'ileri'; label: string; onPress: () => void }) {
  const { c } = usePrefs();
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ hovered }) => ({ width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? 'rgba(255,241,236,0.12)' : 'transparent' })}
    >
      <Icon name={icon} color={c.bordoUstu} />
    </Pressable>
  );
}

// Waitlist (Fresha's idea): who is waiting, for what, and the live offer with its countdown.
function WaitlistView() {
  const { c, lang } = usePrefs();
  const { ctx, salonId } = useDemo();
  const s = businessText[lang].waitlist;
  const { waits, changes, bookings } = useBookings();
  const mine = waits
    .filter((w) => w.salonId === salonId)
    .map((w) => ({
      id: w.id,
      salonId,
      client: 'Elif D.',
      serviceId: w.serviceId,
      staffId: w.staffId,
      want: { tr: s.anyTimeOn(fmtDayLong(w.day, 'tr')), en: s.anyTimeOn(fmtDayLong(w.day, 'en')) },
      addedDaysAgo: 0,
      state: 'waiting' as const,
      offer: undefined,
      expiredNote: undefined,
    }));
  const own = [...myBookings(ctx), ...bookings];
  const offers = new Map(
    Object.entries(changes)
      .filter(([, ch]) => ch.offeredTo)
      .map(([id, ch]) => [ch.offeredTo as string, { b: own.find((x) => x.id === id), at: ch.cancelledAt }]),
  );
  // Given a slot at the desk: the entry has turned into an appointment.
  const given = new Map(bookings.filter((b) => b.source === 'desk' && b.waitId).map((b) => [b.waitId as string, b]));
  const list = [
    ...mine,
    ...waitlist(salonId, ctx).map((w) => {
      const g = given.get(w.id);
      if (g) return { ...w, state: 'booked' as const, offer: undefined };
      const o = offers.get(w.id);
      return o?.b ? { ...w, state: 'offered' as const, offer: { bookingId: o.b.id, day: o.b.day, start: o.b.start, staffId: o.b.staffId, holdMin: 15, sentMinAgo: 0, sentAt: o.at } } : w;
    }),
  ];
  const elapsed = Math.floor((Date.now() - APP_START) / 60000);
  const stateColor = { offered: c.ruj, waiting: c.metin2, expired: c.metin3, booked: c.metin } as const;
  return (
    <View style={{ padding: 16, gap: 14, maxWidth: 720 }}>
      <T v="body" color={c.metin2}>
        {s.lead}
      </T>
      <View role="list" style={{ gap: 10 }}>
        {list.map((w) => {
          const svc = serviceById[w.serviceId];
          const left = w.offer ? Math.max(0, w.offer.holdMin - w.offer.sentMinAgo - (w.offer.sentAt ? Math.floor((Date.now() - w.offer.sentAt) / 60000) : elapsed)) : 0;
          const bk = given.get(w.id);
          return (
            <View
              key={w.id}
              role="listitem"
              style={{ backgroundColor: c.yuzey, borderRadius: radius.control, borderWidth: w.state === 'offered' ? 2 : 1, borderColor: w.state === 'offered' ? c.ruj : c.cizgi, padding: 14, gap: 6 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <T v="label" style={{ flex: 1 }}>
                  {w.client}
                </T>
                <View style={{ borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1.5, borderColor: stateColor[w.state], backgroundColor: w.state === 'offered' ? c.ruj : 'transparent' }}>
                  <T v="smallStrong" color={w.state === 'offered' ? c.rujUstu : stateColor[w.state]}>
                    {s.states[w.state]}
                  </T>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon name={svc.family} size={20} color={c.tones[svc.family].serit} />
                <T v="ui" style={{ flex: 1 }}>
                  {`${svc.name[lang]} · ${s.stylist}: ${w.staffId ? staffById[w.staffId].name : s.anyone}`}
                </T>
              </View>
              <T v="small" color={c.metin2}>{`${s.want}: ${w.want[lang]} · ${s.added(w.addedDaysAgo)}`}</T>
              {w.offer ? (
                <T v="smallStrong" color={c.rujYazi}>
                  {`${s.slot}: ${fmtDayShort(w.offer.day, lang)} ${fmtTime(w.offer.start, lang)} · ${staffById[w.offer.staffId].name}${left > 0 ? ` · ${s.left(left)}` : ''}`}
                </T>
              ) : null}
              {bk ? <T v="smallStrong">{`${s.slot}: ${fmtDayShort(bk.day, lang)} ${fmtTime(bk.start, lang)} · ${staffById[bk.staffId].name}`}</T> : null}
              {w.expiredNote ? (
                <T v="small" color={c.metin2}>
                  {w.expiredNote[lang]}
                </T>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}
