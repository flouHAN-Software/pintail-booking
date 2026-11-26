import { router, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Arch } from '@/components/Arch';
import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { FitHero } from '@/components/FitHero';
import { T } from '@/components/T';
import { TimeTag } from '@/components/book/TimeTag';
import { slotsOn, type Slot } from '@/data/availability';
import { salonById } from '@/data/salons';
import { isOpen, salonDay } from '@/data/schedule';
import { seedDay, type Booking } from '@/data/seed';
import { priceFor, priceRange, serviceById } from '@/data/services';
import { roles, staffById, staffOf } from '@/data/staff';
import { addDays, weekday, ymd, type Day } from '@/data/time';
import { flowText } from '@/i18n/flow-text';
import { pickWaiting, useBookings } from '@/lib/bookings';
import { useDemo } from '@/lib/demo';
import { focusHeadingIn, takePendingFocus } from '@/lib/focus';
import { deadlineOf, useMine } from '@/lib/mine';
import { fmtDayLong, fmtDayShort, fmtDuration, fmtMoney, fmtTime, weekdayName } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

const DAYS = 14;

// Booking one service: who with (or anyone), the day, the time, then a review and the confirmation.
// "Anyone" (after Playtomic) shows times first and assigns whoever is free and least booked that day.
export default function BookService() {
  const q = useLocalSearchParams<{ service: string; day?: string; start?: string; staff?: string; replace?: string }>();
  const { c, lang } = usePrefs();
  const { ctx, salonId, setBookDay, setSalonTab } = useDemo();
  const { bookings, add, joinWait, waits, cancel, changes, cancelledIds, leaves } = useBookings();
  const { upcoming } = useMine();
  // Moving an existing appointment: its own slot counts as free while choosing the new one.
  const old = q.replace ? upcoming.find((b) => b.id === q.replace) : undefined;
  const skip = old ? [...cancelledIds, old.id] : cancelledIds;
  const insets = useSafeAreaInsets();
  const f = flowText[lang];
  const svc = serviceById[q.service ?? ''];
  const salon = salonById[salonId];
  const people = svc ? staffOf(salonId).filter((p) => p.families.includes(svc.family)) : [];
  const root = useRef<unknown>(null);

  const [who, setWho] = useState<string>(q.staff && people.some((p) => p.id === q.staff) ? q.staff : 'any');
  const [day, setDay] = useState<Day | null>(q.day ?? null);
  const [start, setStart] = useState<number | null>(q.start ? Number(q.start) : null);
  const [step, setStep] = useState<'pick' | 'review' | 'done'>('pick');
  const [booked, setBooked] = useState<Booking | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web' && takePendingFocus()) focusHeadingIn(root.current);
  }, []);
  // Each step starts at its heading for keyboard and screen reader users.
  useEffect(() => {
    if (Platform.OS === 'web' && step !== 'pick') setTimeout(() => focusHeadingIn(root.current), 30);
  }, [step]);

  const days = useMemo(() => {
    if (!svc) return [];
    return Array.from({ length: DAYS }, (_, i) => {
      const d = addDays(ctx.today, i);
      const open = isOpen(salonDay(salon, d));
      const slots = open ? slotsOn({ serviceId: svc.id, salonId, staffId: who === 'any' ? undefined : who, day: d, ctx, extra: bookings, cancelled: skip, leaves }) : [];
      return { day: d, open, slots };
    });
  }, [svc, salon, salonId, who, ctx, bookings, skip.join(), leaves]);

  const chosenDay = day ?? days.find((d) => d.slots.length)?.day ?? ctx.today;
  const dayInfo = days.find((d) => d.day === chosenDay);
  const slots = dayInfo?.slots ?? [];
  const slot: Slot | undefined = start !== null ? slots.find((s) => s.start === start) : undefined;

  // Of the people free at that time, the one with the lightest day.
  const assigned = useMemo(() => {
    if (!slot) return null;
    const load = (id: string) =>
      seedDay(staffById[id], slot.day, ctx).reduce((n, b) => n + (b.status === 'cancelled' ? 0 : b.minutes), 0) +
      bookings.filter((b) => b.staffId === id && b.day === slot.day).reduce((n, b) => n + b.minutes, 0);
    return [...slot.staff].sort((a, b) => load(a) - load(b))[0];
  }, [slot, ctx, bookings]);

  if (!svc || !people.length) {
    return (
      <View ref={root as never} style={{ flex: 1, padding: 20, paddingTop: insets.top + 20, gap: 16, backgroundColor: c.zemin }}>
        <BackButton label={f.back} />
        <T v="display" level={1}>
          {f.notOffered}
        </T>
      </View>
    );
  }

  const [lo, hi] = priceRange(svc);
  const priceText = lo === hi ? fmtMoney(lo) : `${fmtMoney(lo)}–${hi}`;
  const tagW = lang === 'tr' ? 84 : 104;
  const st = assigned ? staffById[assigned] : null;
  const joined = waits.some((w) => w.salonId === salonId && w.serviceId === svc.id && w.day === chosenDay && (w.staffId ?? 'any') === who);

  // ---------- done ----------
  if (step === 'done' && booked) return <Done b={booked} rootRef={root} moved={!!q.replace} />;

  // ---------- review ----------
  if (step === 'review' && slot && st) {
    const until = dayDiffMinutes(slot.day, slot.start, ctx);
    const deadline = until - svc.cancelHours * 60;
    const dl = ctx.nowMin + deadline;
    const dlDay = addDays(ctx.today, Math.floor(dl / 1440));
    const dlMin = ((dl % 1440) + 1440) % 1440;
    return (
      <View ref={root as never} style={{ flex: 1, backgroundColor: c.zemin }}>
        <Head>
          <title>{`Pintail · ${f.review.title}`}</title>
        </Head>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, gap: 18, paddingBottom: 40 }}>
          <Pressable role="button" onPress={() => setStep('pick')} style={({ hovered }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', minHeight: 44, paddingRight: 12, borderRadius: 10, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}>
            <Icon name="geri" color={c.rujYazi} />
            <T v="label" color={c.rujYazi}>
              {f.review.change}
            </T>
          </Pressable>
          <T v="display" level={1}>
            {f.review.title}
          </T>
          {old ? <MovingBanner old={old} /> : null}
          <View style={{ backgroundColor: c.yuzey, borderRadius: 20, borderWidth: 1.5, borderColor: c.ruj, padding: 18, gap: 14 }}>
            <View>
              <FitHero text={fmtTime(slot.start, lang)} max={64} />
              <T v="section" style={{ marginTop: 4 }}>
                {fmtDayLong(slot.day, lang)}
              </T>
            </View>
            <Row label={svc.name[lang]} value={fmtDuration(svc.minutes, lang)} />
            <Row label={f.review.stylist} value={`${st.name} · ${roles[st.role][lang]}`} />
            <Row label={f.review.salon} value={`${salon.name} · ${salon.corner}`} />
            <Row label={f.review.price} value={`${fmtMoney(priceFor(svc, st.tier))} · ${f.review.payAtSalon}`} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: radius.control, backgroundColor: c.pudra }}>
            <Icon name="bilgi" size={20} color={c.metin} />
            <T v="ui" style={{ flex: 1 }}>
              {deadline > 0 ? f.review.cancelBy(`${fmtDayLong(dlDay, lang)} ${fmtTime(dlMin, lang)}`) : f.review.late}
            </T>
          </View>
          {svc.note ? (
            <T v="ui" color={c.metin2}>
              {svc.note[lang]}
            </T>
          ) : null}
          <Pressable
            role="button"
            onPress={() => {
              const b = add({ staffId: st.id, salonId, day: slot.day, start: slot.start, minutes: svc.minutes, serviceId: svc.id });
              if (old) cancel(old, { late: deadlineOf(old, ctx).passed, offeredTo: pickWaiting(old, ctx, changes)?.id, replacedBy: b.id });
              setBooked(b);
              setBookDay(slot.day);
              setSalonTab('book');
              setStep('done');
            }}
            style={({ hovered }) => ({ minHeight: 56, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.sahne : c.ruj })}
          >
            <T v="button" color={c.rujUstu}>
              {f.review.confirm}
            </T>
          </Pressable>
          <T v="small" color={c.metin2}>
            {f.review.demo}
          </T>
        </ScrollView>
      </View>
    );
  }

  // ---------- pick ----------
  const groups = [
    { key: 'morning' as const, list: slots.filter((s) => s.start < 720) },
    { key: 'afternoon' as const, list: slots.filter((s) => s.start >= 720 && s.start < 1020) },
    { key: 'evening' as const, list: slots.filter((s) => s.start >= 1020) },
  ].filter((g) => g.list.length);

  return (
    <View ref={root as never} style={{ flex: 1, backgroundColor: c.zemin }}>
      <Head>
        <title>{`Pintail · ${svc.name[lang]}`}</title>
      </Head>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }}>
        <View style={{ paddingHorizontal: 20, gap: 6 }}>
          <BackButton label={f.back} />
          <T v="display" level={1}>
            {svc.name[lang]}
          </T>
          <T v="ui" color={c.metin2}>{`${fmtDuration(svc.minutes, lang)} · ${priceText} · ${salon.name}`}</T>
          {old ? <MovingBanner old={old} /> : null}
          {svc.note ? (
            <View style={{ marginTop: 8, padding: 12, borderRadius: radius.control, backgroundColor: c.pudra }}>
              <T v="ui">{svc.note[lang]}</T>
            </View>
          ) : null}
        </View>

        <T v="card" level={2} style={{ paddingHorizontal: 20, marginTop: 24, marginBottom: 10 }}>
          {f.who}
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          <View role="radiogroup" aria-label={f.who} style={{ flexDirection: 'row', gap: 12 }}>
            {[{ id: 'any' }, ...people].map((p) => {
              const on = who === p.id;
              const any = p.id === 'any';
              const person = any ? null : staffById[p.id];
              return (
                <Pressable
                  key={p.id}
                  role="radio"
                  aria-checked={on}
                  onPress={() => {
                    setWho(p.id);
                    setStart(null);
                    setDay(null);
                  }}
                  style={{ width: 84, alignItems: 'center', gap: 6, paddingVertical: 4 }}
                >
                  <View style={{ borderRadius: 999, borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 3, borderWidth: 3, borderColor: on ? c.ruj : 'transparent' }}>
                    {any ? (
                      <View style={{ width: 60, height: 74, borderTopLeftRadius: 30, borderTopRightRadius: 30, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, backgroundColor: c.ruj, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="kisi" size={30} color={c.rujUstu} />
                      </View>
                    ) : (
                      <Arch w={60} h={74} shade={person!.shade} initial={person!.name[0]} />
                    )}
                  </View>
                  <T v={on ? 'smallStrong' : 'small'} style={{ textAlign: 'center' }}>
                    {any ? f.anyone : person!.name.split(' ')[0]}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <T v="card" level={2} style={{ paddingHorizontal: 20, marginTop: 22, marginBottom: 10 }}>
          {f.day}
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
          <View role="radiogroup" aria-label={f.day} style={{ flexDirection: 'row', gap: 8 }}>
            {days.map((d) => {
              const on = d.day === chosenDay;
              const state = !d.open ? f.closed : d.slots.length ? f.free(d.slots.length) : f.full;
              return (
                <Pressable
                  key={d.day}
                  role="radio"
                  aria-checked={on}
                  aria-label={`${fmtDayLong(d.day, lang)}, ${state}`}
                  onPress={() => {
                    setDay(d.day);
                    setStart(null);
                  }}
                  style={({ hovered }) => ({
                    width: 66,
                    minHeight: 84,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    borderWidth: 1.5,
                    borderColor: on ? c.metin : c.cizgi,
                    backgroundColor: on ? c.metin : !d.open ? c.yuzey2 : hovered ? c.yuzey2 : c.yuzey,
                  })}
                >
                  <T v="smallStrong" color={on ? c.zemin : c.metin2}>
                    {weekdayName(weekday(d.day), lang, true)}
                  </T>
                  <T v="card" color={on ? c.zemin : d.open ? c.metin : c.metin2} style={{ lineHeight: 28 }}>
                    {String(ymd(d.day).d)}
                  </T>
                  <T v="small" color={on ? c.zemin : c.metin2}>
                    {state}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={{ paddingHorizontal: 20, marginTop: 22, gap: 12 }}>
          <T v="card" level={2}>
            {`${f.time} · ${fmtDayShort(chosenDay, lang)}`}
          </T>
          {groups.length ? (
            <View role="radiogroup" aria-label={f.time} style={{ gap: 14 }}>
              {groups.map((g) => (
                <View key={g.key} style={{ gap: 8 }}>
                  <T v="smallStrong" color={c.metin2}>
                    {f.groups[g.key]}
                  </T>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {g.list.map((s) => (
                      <TimeTag
                        key={s.start}
                        width={tagW}
                        label={fmtTime(s.start, lang)}
                        spoken={`${fmtTime(s.start, lang)}, ${fmtDayLong(s.day, lang)}`}
                        on={s.start === start}
                        onPress={() => {
                          setDay(chosenDay);
                          setStart(s.start);
                        }}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ gap: 10, alignItems: 'flex-start' }}>
              <T v="ui" color={c.metin2}>
                {dayInfo && !dayInfo.open ? f.closed : f.noneThisDay}
              </T>
              {dayInfo?.open ? (
                joined ? (
                  <View style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.control, backgroundColor: c.pudra }}>
                    <Icon name="bekleme" size={20} color={c.metin} />
                    <T v="ui" style={{ flex: 1 }}>
                      {f.joined}
                    </T>
                  </View>
                ) : (
                  <Pressable
                    role="button"
                    onPress={() => joinWait({ salonId, serviceId: svc.id, staffId: who === 'any' ? undefined : who, day: chosenDay })}
                    style={({ hovered }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
                  >
                    <Icon name="bekleme" size={20} color={c.metin} />
                    <T v="label">{f.joinWait}</T>
                  </Pressable>
                )
              ) : null}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={{ backgroundColor: c.yuzey, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, borderTopWidth: 1, borderColor: c.cizgi, padding: 16, paddingBottom: Math.max(insets.bottom, 16), gap: 10 }}>
        {slot && st ? (
          <View>
            <T v="label">{`${fmtDayShort(slot.day, lang)} · ${fmtTime(slot.start, lang)} · ${st.name}`}</T>
            <T v="small" color={c.metin2}>
              {who === 'any' ? `${f.assigned(st.name, slot.staff.length)} ${fmtMoney(priceFor(svc, st.tier))}` : fmtMoney(priceFor(svc, st.tier))}
            </T>
          </View>
        ) : (
          <T v="ui" color={c.metin2}>
            {f.pickTime}
          </T>
        )}
        <Pressable
          role="button"
          aria-disabled={!slot}
          disabled={!slot}
          onPress={() => setStep('review')}
          style={({ hovered }) => ({ minHeight: 56, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: slot ? (hovered ? c.sahne : c.ruj) : c.yuzey2, borderWidth: slot ? 0 : 1.5, borderColor: c.cerceve })}
        >
          <T v="button" color={slot ? c.rujUstu : c.metin2}>
            {f.cont}
          </T>
        </Pressable>
      </View>
    </View>
  );
}

function dayDiffMinutes(day: Day, start: number, ctx: { today: Day; nowMin: number }) {
  const [y1, m1, d1] = day.split('-').map(Number);
  const [y0, m0, d0] = ctx.today.split('-').map(Number);
  const days = Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y0, m0 - 1, d0)) / 86400000);
  return days * 1440 + start - ctx.nowMin;
}

function Row({ label, value }: { label: string; value: string }) {
  const { c } = usePrefs();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, borderTopColor: c.cizgi, paddingTop: 10 }}>
      <T v="ui" color={c.metin2}>
        {label}
      </T>
      <T v="label" style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </T>
    </View>
  );
}

function BackButton({ label }: { label: string }) {
  const { c } = usePrefs();
  return (
    <Pressable
      role="button"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={({ hovered }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', minHeight: 44, paddingRight: 12, borderRadius: 10, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
    >
      <Icon name="geri" color={c.rujYazi} />
      <T v="label" color={c.rujYazi}>
        {label}
      </T>
    </Pressable>
  );
}

// "You're booked": the card drops onto the ring on a ruj stage (identity page), with the free
// cancellation time spelled out and, on the web, an .ics file for the visitor's own calendar.
function Done({ b, rootRef, moved }: { b: Booking; rootRef: React.RefObject<unknown>; moved: boolean }) {
  const { c, lang } = usePrefs();
  const { view } = useDemo();
  const insets = useSafeAreaInsets();
  const f = flowText[lang].done;
  const svc = serviceById[b.serviceId];
  const st = staffById[b.staffId];
  const salon = salonById[b.salonId];
  const drop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => {
        if (r) drop.setValue(1);
        else Animated.spring(drop, { toValue: 1, useNativeDriver: false, speed: 9, bounciness: 12 }).start();
      })
      .catch(() => drop.setValue(1));
  }, [drop]);
  const ty = drop.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] });
  const rot = drop.interpolate({ inputRange: [0, 0.6, 1], outputRange: ['-7deg', '3deg', '0deg'] });
  const stage = { dataSet: { onStage: 'true' } } as object;

  return (
    <View ref={rootRef as never} {...stage} style={{ flex: 1, backgroundColor: c.sahne }}>
      <Head>
        <title>{`Pintail · ${f.title}`}</title>
      </Head>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: insets.top + 24, paddingBottom: 40, gap: 18 }}>
        <T v="display" level={1} color={c.sahneUstu}>
          {moved ? flowText[lang].replace.doneTitle : f.title}
        </T>
        <View>
          <View aria-hidden style={{ alignItems: 'center', height: 30, marginBottom: -14, zIndex: 1 }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: c.sahneUstu }} />
          </View>
          <Animated.View style={{ transform: [{ translateY: ty }, { rotate: rot }], backgroundColor: c.yuzey, borderRadius: 20, padding: 20, paddingTop: 30, gap: 10 }}>
            <T v="section" color={c.metin2} style={{ textAlign: 'center' }}>
              {fmtDayLong(b.day, lang)}
            </T>
            <FitHero text={fmtTime(b.start, lang)} max={72} align="center" />
            <View style={{ borderTopWidth: 1, borderTopColor: c.cizgi, paddingTop: 10, gap: 6 }}>
              <T v="ui">{`${svc.name[lang]} · ${fmtDuration(svc.minutes, lang)}`}</T>
              <T v="ui">{`${st.name} · ${salon.name}`}</T>
              <T v="ui">{`${fmtMoney(priceFor(svc, st.tier))} · ${flowText[lang].review.payAtSalon}`}</T>
            </View>
          </Animated.View>
        </View>
        {view === 'split' ? (
          <T v="label" color={c.sahneUstu}>
            {f.landed}
          </T>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {Platform.OS === 'web' ? (
            <Pressable
              role="button"
              onPress={() => downloadIcs(b, lang)}
              style={({ hovered }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1.5, borderColor: c.sahneUstu, backgroundColor: hovered ? 'rgba(255,241,236,0.12)' : 'transparent' })}
            >
              <Icon name="etiket" size={20} color={c.sahneUstu} />
              <T v="button" color={c.sahneUstu}>
                {f.calendar}
              </T>
            </Pressable>
          ) : null}
          <PressableLink href="/appointments" replace style={{ minHeight: 52, paddingHorizontal: 18, justifyContent: 'center', borderRadius: radius.control, backgroundColor: c.sahneUstu }}>
            <T v="button" color={c.sahne}>
              {f.mine}
            </T>
          </PressableLink>
        </View>
        <PressableLink href="/" replace style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
          <T v="label" color={c.sahneUstu} style={{ textDecorationLine: 'underline' }}>
            {f.home}
          </T>
        </PressableLink>
        <T v="small" color={c.sahneUstu}>
          {flowText[lang].review.demo}
        </T>
      </ScrollView>
    </View>
  );
}

// A calendar file the visitor can open in their own calendar app (web only).
function downloadIcs(b: Booking, lang: 'tr' | 'en') {
  if (typeof document === 'undefined') return;
  const svc = serviceById[b.serviceId];
  const st = staffById[b.staffId];
  const salon = salonById[b.salonId];
  const dt = (min: number) => `${b.day.replaceAll('-', '')}T${String(Math.floor(min / 60)).padStart(2, '0')}${String(min % 60).padStart(2, '0')}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//flouHAN Software//Pintail concept//EN',
    'BEGIN:VEVENT',
    `UID:${b.id}@pintail.demo`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=America/New_York:${dt(b.start)}`,
    `DTEND;TZID=America/New_York:${dt(b.start + b.minutes)}`,
    `SUMMARY:Pintail · ${svc.name[lang]}`,
    `LOCATION:Pintail ${salon.name}\\, ${salon.corner}\\, New York`,
    `DESCRIPTION:${lang === 'tr' ? 'Uzman' : 'Stylist'}: ${st.name}. ${lang === 'tr' ? 'Konsept çalışma, kurgusal salon.' : 'Concept project, fictional salon.'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `pintail-${b.day}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// The appointment being moved, and what moving it costs if it is already past free cancellation.
function MovingBanner({ old }: { old: Booking }) {
  const { c, lang } = usePrefs();
  const { ctx } = useDemo();
  const f = flowText[lang].replace;
  const late = deadlineOf(old, ctx).passed;
  return (
    <View style={{ marginTop: 10, flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.control, backgroundColor: c.pudra }}>
      <Icon name="saat" size={20} color={c.metin} />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="ui">{f.banner(`${fmtDayLong(old.day, lang)} ${fmtTime(old.start, lang)} · ${staffById[old.staffId].name}`)}</T>
        {late ? (
          <T v="smallStrong">{f.lateNote}</T>
        ) : null}
      </View>
    </View>
  );
}
