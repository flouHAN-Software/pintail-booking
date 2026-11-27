import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';

import { Arch } from '@/components/Arch';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { SideArrows, useSideScroll } from '@/components/salon/SideScroll';
import { T } from '@/components/T';
import { deskLeaveOn } from '@/data/availability';
import { closureOn } from '@/data/holidays';
import { salonById } from '@/data/salons';
import { isOpen, leaveOn, salonDay, staffWindow, type Ctx } from '@/data/schedule';
import { freedSlot, myBookings, seedDay, statusOf, waitlist, type Booking, type Status, type WaitEntry } from '@/data/seed';
import { serviceById } from '@/data/services';
import { roles, staffById, staffOf } from '@/data/staff';
import { addDays, diffDays, type Day } from '@/data/time';
import { businessText } from '@/i18n/business-text';
import { useBookings, withChanges } from '@/lib/bookings';
import { useLast } from '@/lib/useLast';
import { fmtDayLong, fmtHour, fmtTime } from '@/lib/format';
import { usePrefs } from '@/lib/prefs';
import { bp, radius } from '@/theme/tokens';

// Pixels per hour. On a phone a 15-minute appointment is still a 44 px target; elsewhere it is at least 24 px.
const PX_PHONE = 188;
const PX_WIDE = 112;
// Columns share the pane: never narrower than COL_MIN (the rest scrolls), never wider than COL_MAX.
const COL_MIN = 136;
const COL_MAX = 280;
const GUTTER = 60;
const APP_START = Date.now();

// The salon's paper appointment book, one column per person working that day. Tap an appointment to
// see it and mark a no-show; tap a freed slot to book someone in from the waitlist.
export function DayBook({ salonId, day, ctx, onDay }: { salonId: string; day: Day; ctx: Ctx; onDay: (d: Day) => void }) {
  const { c, lang } = usePrefs();
  const { width } = useWindowDimensions();
  const PX = width < bp.rail ? PX_PHONE : PX_WIDE;
  const bt = businessText[lang];
  const s = bt.book;
  const { bookings: app, lastId, changes, noShow, leaves } = useBookings();
  const [sel, setSel] = useState<Booking | null>(null);
  const [freedSel, setFreedSel] = useState<Booking | null>(null);
  // The names strip and the day under it scroll sideways together: whichever one the visitor moves
  // leads for a moment, so the other only follows and never pulls back.
  const bodyRef = useRef<ScrollViewInstance>(null);
  const lead = useRef({ who: '', t: 0 });
  const follow = (who: 'head' | 'body', x: number) => {
    const l = lead.current;
    const now = Date.now();
    if (l.who && l.who !== who && now - l.t < 200) return;
    l.who = who;
    l.t = now;
    (who === 'head' ? bodyRef.current : side.props.ref.current)?.scrollTo({ x, animated: false });
  };
  const side = useSideScroll((x) => follow('head', x));
  const phone = width < bp.rail;
  const salon = salonById[salonId];
  const d = salonDay(salon, day);

  if (!isOpen(d)) {
    let next = day;
    for (let i = 1; i < 15; i++) {
      const n = addDays(day, i);
      if (isOpen(salonDay(salon, n))) {
        next = n;
        break;
      }
    }
    const hol = closureOn(day);
    return (
      <View style={{ padding: 24, gap: 14, alignItems: 'flex-start' }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="kapali" color={c.metin} />
          <T v="section">{hol?.closed ? s.closedHoliday(hol.name[lang]) : s.closedWeekly}</T>
        </View>
        <Pressable
          role="button"
          onPress={() => onDay(next)}
          style={({ hovered }) => ({ minHeight: 48, paddingHorizontal: 18, borderRadius: radius.control, justifyContent: 'center', backgroundColor: hovered ? c.metin2 : c.metin })}
        >
          <T v="button" color={c.zemin}>
            {s.nextOpen}
          </T>
        </Pressable>
      </View>
    );
  }

  const people = staffOf(salonId);
  const working = people.filter((p) => staffWindow(p, day, ctx.today));
  const off = people.filter((p) => !staffWindow(p, day, ctx.today));
  const open = d.open;
  const close = d.close;
  const H = ((close - open) / 60) * PX;
  const y = (min: number) => ((min - open) / 60) * PX;
  const freed = freedSlot(ctx);
  const offer = waitlist(salonId, ctx).find((w) => w.state === 'offered');
  const elapsed = Math.floor((Date.now() - APP_START) / 60000);
  const left = offer?.offer ? Math.max(0, offer.offer.holdMin - offer.offer.sentMinAgo - elapsed) : 0;
  const mineAll = [...myBookings(ctx), ...app].map((b) => withChanges(b, changes));
  const filled = new Set(app.filter((b) => b.fills).map((b) => b.fills));
  const statusFor = (b: Booking): Status => {
    const base = statusOf(b, ctx);
    if (noShow[b.id] === true) return 'noshow';
    if (noShow[b.id] === false && base === 'noshow') return 'done';
    return base;
  };
  const total =
    working.reduce((n, p) => n + seedDay(p, day, ctx).filter((b) => b.status !== 'cancelled').length, 0) +
    mineAll.filter((b) => b.salonId === salonId && b.day === day && b.status !== 'cancelled').length;
  const hours: number[] = [];
  for (let h = Math.ceil(open / 60) * 60; h < close; h += 60) hours.push(h);
  const leaveNow = working.filter((p) => deskLeaveOn(p.id, day, leaves));
  const COL = side.view && working.length ? Math.min(COL_MAX, Math.max(COL_MIN, Math.floor((side.view - 16) / working.length))) : COL_MIN;
  const HEAD = COL < 168 ? 96 : 74; // narrow columns: the role wraps onto more lines

  // The hours stay put; only the stylists scroll sideways.
  const gutter = (
    <View style={{ width: GUTTER }}>
      <View style={{ height: H, position: 'relative' }}>
        {hours.map((h) => (
          <T key={h} v="smallStrong" color={c.metin3} style={{ position: 'absolute', top: y(h) - 10, right: 8 }}>
            {fmtHour(h, lang).replace(':00', '')}
          </T>
        ))}
      </View>
    </View>
  );
  // Who works which column. This strip stays at the top of the pane while the day scrolls under it,
  // and its scrollbar (with the arrows above) moves the columns below.
  const heads = (
    <View style={{ flexDirection: 'row' }}>
      {working.map((p) => {
        const onLeave = !!deskLeaveOn(p.id, day, leaves);
        return (
          <View key={p.id} style={{ width: COL, height: HEAD, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, borderLeftWidth: 1, borderLeftColor: c.cizgi }}>
            <Arch w={34} h={42} shade={p.shade} initial={p.name[0]} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="label">{p.name.split(' ')[0]}</T>
              {onLeave ? (
                <View style={{ alignSelf: 'flex-start', backgroundColor: c.metin, borderRadius: 6, paddingHorizontal: 7 }}>
                  <T v="smallStrong" color={c.zemin}>
                    {bt.leave.on}
                  </T>
                </View>
              ) : (
                <T v="small" color={c.metin3}>
                  {roles[p.role][lang]}
                </T>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
  const grid = (
    <View style={{ flexDirection: 'row' }}>
      {working.map((p) => {
        const w = staffWindow(p, day, ctx.today)!;
        const onLeave = !!deskLeaveOn(p.id, day, leaves);
        // The visitor's own appointments and the ones the salon gave from the waitlist, including
        // ones cancelled or moved in the app (shown as freed slots).
        const list: Booking[] = [...seedDay(p, day, ctx), ...mineAll.filter((b) => b.staffId === p.id && b.day === day && (b.status !== 'cancelled' || b.cancelledAt))];
        return (
          <View key={p.id} style={{ width: COL, borderLeftWidth: 1, borderLeftColor: c.cizgi }}>
            <View style={{ height: H, position: 'relative' }}>
              {hours.map((h) => (
                <View key={h} style={{ position: 'absolute', left: 0, right: 0, top: y(h), height: 1, backgroundColor: c.cizgi }} />
              ))}
              {w.start > open ? <Hatch top={0} height={y(w.start)} color={c.cizgi} /> : null}
              {w.end < close ? <Hatch top={y(w.end)} height={H - y(w.end)} color={c.cizgi} /> : null}
              {onLeave ? <Hatch top={0} height={H} color={c.cizgi} /> : null}
              {w.breakEnd > w.breakStart ? (
                <View style={{ position: 'absolute', left: 6, right: 6, top: y(w.breakStart) + 1, height: ((w.breakEnd - w.breakStart) / 60) * PX - 3, borderRadius: 8, borderWidth: 1, borderColor: c.cizgi, justifyContent: 'center', paddingHorizontal: 8 }}>
                  <T v="small" color={c.metin3}>
                    {lang === 'tr' ? 'Mola' : 'Break'}
                  </T>
                </View>
              ) : null}
              {list.map((b) => {
                const svc = serviceById[b.serviceId];
                const tone = c.tones[svc.family];
                const st = statusFor(b);
                const top = y(b.start) + 1;
                const h = (b.minutes / 60) * PX - 3;
                const userFreed = !!b.cancelledAt;
                const wasFreed = freed?.id === b.id || userFreed;
                if (wasFreed && filled.has(b.id)) return null; // given to someone waiting; their booking shows instead
                const time = `${fmtTime(b.start, lang)}–${fmtTime(b.start + b.minutes, lang)}`;
                if (wasFreed) {
                  // Who the freed slot went to and how long they have left to take it (15 minutes).
                  const who = userFreed ? waitlist(salonId, ctx).find((x) => x.id === b.offeredTo)?.client : offer?.client;
                  const mins = userFreed ? Math.max(0, 15 - Math.floor((Date.now() - (b.cancelledAt ?? 0)) / 60000)) : left;
                  return (
                    <Pressable
                      key={b.id}
                      role="button"
                      aria-label={[`${s.freed} · ${fmtTime(b.start, lang)}`, who ? s.offeredTo(who) : s.reopened, who && mins > 0 ? bt.waitlist.left(mins) : ''].filter(Boolean).join(', ')}
                      onPress={() => setFreedSel(b)}
                      style={({ hovered }) => ({ position: 'absolute', left: 6, right: 6, top, minHeight: 86, height: Math.max(h, 86), borderRadius: 10, borderWidth: b.id === lastId ? 3 : 2, borderStyle: 'dashed', borderColor: c.ruj, backgroundColor: hovered ? c.pudra : c.yuzey, paddingHorizontal: 8, paddingVertical: 6, zIndex: 2 })}
                    >
                      <T v="smallStrong">{`${s.freed} · ${fmtTime(b.start, lang)} `}</T>
                      <T v="small" color={c.metin2}>
                        {`${who ? s.offeredTo(who) : s.reopened} `}
                      </T>
                      {who && mins > 0 ? (
                        <T v="smallStrong" color={c.rujYazi}>
                          {`${bt.waitlist.left(mins)} `}
                        </T>
                      ) : null}
                    </Pressable>
                  );
                }
                const short = h < 48;
                const mid = h < 64;
                const mine = b.source === 'me' || b.source === 'app';
                const desk = b.source === 'desk';
                const who = mine ? 'Elif D.' : b.client;
                return (
                  <Pressable
                    key={b.id}
                    role="button"
                    aria-label={[who, `${time} · ${svc.name[lang]}`, st === 'noshow' ? s.noshow : '', mine ? (b.id === lastId ? s.newFromApp : s.fromApp) : '', desk ? bt.freed.fromWaitlist : ''].filter(Boolean).join(', ')}
                    onPress={() => setSel(b)}
                    style={({ hovered }) => ({
                      position: 'absolute',
                      left: 6,
                      right: 6,
                      top,
                      height: h,
                      borderRadius: 10,
                      overflow: 'hidden',
                      paddingLeft: 12,
                      paddingRight: 6,
                      paddingVertical: short ? 1 : 5,
                      justifyContent: short ? 'center' : 'flex-start',
                      backgroundColor: st === 'noshow' ? c.yuzey2 : tone.zemin,
                      borderWidth: b.id === lastId ? 3 : mine || desk ? 2 : 0,
                      borderColor: desk ? c.metin : c.ruj,
                      opacity: hovered ? 0.85 : 1,
                    })}
                  >
                    <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, backgroundColor: tone.serit }} />
                    <T v={short ? 'small' : 'smallStrong'} style={st === 'noshow' ? { textDecorationLine: 'line-through' } : null}>
                      {`${who} `}
                    </T>
                    {!short ? (
                      <T v="small" color={c.metin2}>
                        {mid ? `${time} ` : `${time} · ${svc.name[lang]} `}
                      </T>
                    ) : null}
                    {!mid && st === 'noshow' ? (
                      <T v="smallStrong" color={c.metin}>
                        {`${s.noshow} `}
                      </T>
                    ) : null}
                    {!mid && mine ? (
                      <T v="smallStrong" color={c.rujYazi}>
                        {b.id === lastId ? s.newFromApp : s.fromApp}
                      </T>
                    ) : null}
                    {!mid && desk ? <T v="smallStrong">{bt.freed.fromWaitlist}</T> : null}
                  </Pressable>
                );
              })}
              {day === ctx.today && ctx.nowMin > open && ctx.nowMin < close ? (
                <View aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: y(ctx.nowMin), height: 2, backgroundColor: c.ruj, zIndex: 3 }} />
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );

  const countRow = (
    <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <T v="label">{s.count(total)}</T>
        {off.length ? (
          <T v="small" color={c.metin2} style={{ flexShrink: 1 }}>
            {`· ${s.notIn}: ${off
              .map((p) => {
                const l = leaveOn(p, day, ctx.today);
                return l ? `${p.name.split(' ')[0]} (${l.reason[lang].toLocaleLowerCase(lang === 'tr' ? 'tr' : 'en')})` : p.name.split(' ')[0];
              })
              .join(', ')}`}
          </T>
        ) : null}
      </View>
      <SideArrows s={side} step={COL} back={s.left} forward={s.right} />
    </View>
  );
  // On a phone the count scrolls away and only the names stay on top; wider, the arrows stay too.
  const sticky = Platform.OS === 'web' ? ({ position: 'sticky', top: 0 } as object) : null;

  return (
    <View>
      {leaveNow.length ? (
        <View style={{ marginTop: 14, marginHorizontal: 16, flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.control, backgroundColor: c.yuzey2 }}>
          <Icon name="bilgi" size={20} color={c.metin} />
          <T v="ui" style={{ flex: 1 }}>{`${leaveNow.map((p) => p.name.split(' ')[0]).join(', ')} · ${bt.leave.note}`}</T>
        </View>
      ) : null}
      {phone ? countRow : null}
      <View style={[{ zIndex: 5, backgroundColor: c.zemin, borderBottomWidth: 1, borderBottomColor: c.cizgi }, sticky]}>
        {phone ? null : countRow}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ width: GUTTER }} />
          <ScrollView
            horizontal
            {...side.props}
            style={{ flex: 1 }}
            {...(Platform.OS === 'web' ? ({ tabIndex: 0, role: 'region', 'aria-label': s.staffColumns } as object) : {})}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {heads}
          </ScrollView>
        </View>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {gutter}
        <ScrollView
          horizontal
          ref={bodyRef}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          onScroll={(e) => follow('body', e.nativeEvent.contentOffset.x)}
          style={{ flex: 1 }}
          {...(Platform.OS === 'web' ? ({ tabIndex: 0, role: 'region', 'aria-label': s.scroll } as object) : {})}
          contentContainerStyle={{ paddingRight: 16 }}
        >
          {grid}
        </ScrollView>
      </View>
      <DetailSheet open={sel} statusFor={statusFor} ctx={ctx} onClose={() => setSel(null)} />
      <FreedSheet open={freedSel} ctx={ctx} onClose={() => setFreedSel(null)} />
    </View>
  );
}

function Hatch({ top, height, color }: { top: number; height: number; color: string }) {
  return <View aria-hidden style={{ position: 'absolute', left: 0, right: 0, top, height, backgroundColor: color, opacity: 0.55 }} />;
}

// One appointment as the salon sees it: what, when, with whom, how it was booked, and no-show.
function DetailSheet({ open, statusFor, ctx, onClose }: { open: Booking | null; statusFor: (b: Booking) => Status; ctx: Ctx; onClose: () => void }) {
  const b = useLast(open);
  const { c, lang } = usePrefs();
  const { setNoShow } = useBookings();
  const t = businessText[lang].detail;
  if (!b) {
    return (
      <Sheet visible={false} onClose={onClose} title="" closeLabel={t.close}>
        {null}
      </Sheet>
    );
  }
  const status = statusFor(b);
  const svc = serviceById[b.serviceId];
  const st = staffById[b.staffId];
  const who = b.source === 'me' || b.source === 'app' ? 'Elif D.' : b.client;
  const started = diffDays(b.day, ctx.today) * 1440 + b.start <= ctx.nowMin;
  const state = status === 'noshow' ? t.states.noshow : status === 'done' ? t.states.done : t.states.booked;
  const rows: [string, string][] = [
    [t.service, svc.name[lang]],
    [t.time, `${fmtDayLong(b.day, lang)} · ${fmtTime(b.start, lang)}–${fmtTime(b.start + b.minutes, lang)}`],
    [t.stylist, st.name],
    [t.source, t.sources[b.source]],
    [t.status, state],
  ];
  return (
    <Sheet visible={!!open} onClose={onClose} title={who} closeLabel={t.close}>
      <View>
        {rows.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, paddingVertical: 11, borderTopWidth: 1, borderTopColor: c.cizgi }}>
            <T v="ui" color={c.metin2}>
              {k}
            </T>
            <T v="label" style={{ flexShrink: 1, textAlign: 'right' }}>
              {v}
            </T>
          </View>
        ))}
      </View>
      {started ? (
        <Pressable
          role="button"
          onPress={() => {
            setNoShow(b.id, status !== 'noshow');
            onClose();
          }}
          style={({ hovered }) =>
            status === 'noshow'
              ? { minHeight: 52, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' }
              : { minHeight: 52, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.metin2 : c.metin }
          }
        >
          <T v="button" color={status === 'noshow' ? c.metin : c.zemin}>
            {status === 'noshow' ? t.undoNoShow : t.markNoShow}
          </T>
        </Pressable>
      ) : (
        <View style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.control, backgroundColor: c.yuzey2 }}>
          <Icon name="bilgi" size={20} color={c.metin} />
          <T v="ui" style={{ flex: 1 }}>
            {t.notYet}
          </T>
        </View>
      )}
    </Sheet>
  );
}

// A freed slot: who has the offer, and the people on the waitlist who fit it, to book in by hand.
function FreedSheet({ open, ctx, onClose }: { open: Booking | null; ctx: Ctx; onClose: () => void }) {
  const b = useLast(open);
  const { c, lang } = usePrefs();
  const { bookings, addDesk } = useBookings();
  const t = businessText[lang];
  const [done, setDone] = useState<string | null>(null);
  const close = onClose;
  useEffect(() => {
    if (open) setDone(null); // a fresh sheet each time it opens
  }, [open]);
  if (!b) {
    return (
      <Sheet visible={false} onClose={close} title="" closeLabel={t.detail.close}>
        {null}
      </Sheet>
    );
  }
  const st = staffById[b.staffId];
  const given = new Set(bookings.filter((x) => x.waitId).map((x) => x.waitId));
  // Who holds the offer for this slot: the seeded one, or whoever it went to when the visitor cancelled.
  const offered = (w: WaitEntry) => w.offer?.bookingId === b.id || b.offeredTo === w.id;
  const fits = waitlist(b.salonId, ctx)
    .filter((w) => w.state !== 'expired' && !given.has(w.id))
    .filter((w) => st.families.includes(serviceById[w.serviceId].family) && serviceById[w.serviceId].minutes <= b.minutes && (!w.staffId || w.staffId === st.id))
    .sort((x, y) => (offered(x) ? -1 : offered(y) ? 1 : y.addedDaysAgo - x.addedDaysAgo));
  return (
    <Sheet visible={!!open} onClose={close} title={t.freed.title(fmtTime(b.start, lang))} closeLabel={t.detail.close}>
      <T v="ui" color={c.metin2}>{`${fmtDayLong(b.day, lang)} · ${st.name} · ${fmtTime(b.start, lang)}–${fmtTime(b.start + b.minutes, lang)}`}</T>
      {done ? (
        <View style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.control, backgroundColor: c.pudra }}>
          <Icon name="tik" color={c.metin} />
          <T v="label" style={{ flex: 1 }}>
            {t.freed.given(done)}
          </T>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <T v="section" level={3}>
            {t.freed.giveTo}
          </T>
          {fits.length ? (
            <View role="list" style={{ gap: 8 }}>
              {fits.map((w) => {
                const svc = serviceById[w.serviceId];
                return (
                  <View key={w.id} role="listitem" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.control, borderWidth: offered(w) ? 2 : 1, borderColor: offered(w) ? c.ruj : c.cizgi, backgroundColor: c.yuzey }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <T v="label">{w.client}</T>
                      <T v="small" color={c.metin2}>{`${svc.name[lang]} · ${w.want[lang]}`}</T>
                      {offered(w) ? (
                        <T v="smallStrong" color={c.rujYazi}>
                          {t.waitlist.states.offered}
                        </T>
                      ) : null}
                    </View>
                    <Pressable
                      role="button"
                      aria-label={`${t.freed.give}: ${w.client}`}
                      onPress={() => {
                        addDesk({ staffId: b.staffId, salonId: b.salonId, day: b.day, start: b.start, minutes: svc.minutes, serviceId: svc.id, client: w.client, fills: b.id, waitId: w.id });
                        setDone(w.client);
                      }}
                      style={({ hovered }) => ({ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', backgroundColor: hovered ? c.metin2 : c.metin })}
                    >
                      <T v="label" color={c.zemin}>
                        {t.freed.give}
                      </T>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : (
            <T v="ui" color={c.metin2}>
              {t.freed.nobodyFits}
            </T>
          )}
        </View>
      )}
    </Sheet>
  );
}
