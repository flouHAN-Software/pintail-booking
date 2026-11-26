import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { ExternalLink } from '@/components/ExternalLink';
import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { Seg } from '@/components/Seg';
import { Sheet } from '@/components/Sheet';
import { T } from '@/components/T';
import { Ticket } from '@/components/ticket/Ticket';
import { useDemo } from '@/lib/demo';
import { salonById } from '@/data/salons';
import type { Booking } from '@/data/seed';
import { serviceById } from '@/data/services';
import { staffById } from '@/data/staff';
import { flowText } from '@/i18n/flow-text';
import { pickWaiting, useBookings } from '@/lib/bookings';
import { fmtDayLong, fmtMoney, fmtTime } from '@/lib/format';
import { deadlineOf, useMine } from '@/lib/mine';
import { usePrefs, type ThemeMode } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

export const CONCEPT_URL = 'https://flouhan.com';

// "My account" replaces the old "More" page: who you are, salon mode, language, theme, about,
// the concept note and the copyright line.
export function AccountSheet() {
  const { c, t, lang, setLang, mode, setMode } = usePrefs();
  const { sheet, openSheet, setView } = useDemo();
  const path = usePathname();
  const { width } = useWindowDimensions();
  const a = t.account;
  const desktop = width >= 1100;
  const inSalon = path.startsWith('/business');
  const sw = inSalon ? a.toClient : a.toSalon;
  const close = () => openSheet(null);

  return (
    <Sheet visible={sheet === 'account'} onClose={close} title={a.title} closeLabel={a.close}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View aria-hidden style={{ width: 56, height: 68, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, backgroundColor: c.pudra, alignItems: 'center', justifyContent: 'center' }}>
          <T v="card" style={{ fontSize: 30, lineHeight: 34, marginTop: 6 }}>
            E
          </T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="section">{a.name}</T>
          <T v="small" color={c.metin2}>
            {a.since}
          </T>
        </View>
      </View>

      {!desktop ? (
        <PressableLink
          href={inSalon ? '/' : '/business'}
          replace
          onPress={() => {
            close();
            setView(inSalon ? 'split' : 'salon');
          }}
          style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 16, borderRadius: radius.control, backgroundColor: c.bordo }}
          hoverStyle={{ opacity: 0.92 }}
        >
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.ruj, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="degistir" color={c.rujUstu} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="section" color={c.bordoUstu}>
              {sw.title}
            </T>
            <T v="small" color={c.bordoUstu}>
              {sw.body}
            </T>
          </View>
        </PressableLink>
      ) : null}

      <View style={{ gap: 8 }}>
        <T v="label">{a.language}</T>
        <Seg label={a.language} value={lang} onChange={setLang} options={[{ value: 'tr', label: 'Türkçe' }, { value: 'en', label: 'English' }]} />
      </View>
      <View style={{ gap: 8 }}>
        <T v="label">{a.theme}</T>
        <Seg<ThemeMode>
          label={a.theme}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'system', label: a.themes.system },
            { value: 'light', label: a.themes.light },
            { value: 'dark', label: a.themes.dark },
          ]}
        />
      </View>

      <PressableLink
        href="/guide"
        onPress={close}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, backgroundColor: c.yuzey }}
        hoverStyle={{ backgroundColor: c.yuzey2 }}
      >
        <Icon name="etiket" color={c.metin2} />
        <T v="label" style={{ flex: 1 }}>
          {a.guide}
        </T>
        <Icon name="ileri" color={c.metin2} />
      </PressableLink>
      <PressableLink
        href="/about"
        onPress={close}
        style={{ marginTop: -14, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, backgroundColor: c.yuzey }}
        hoverStyle={{ backgroundColor: c.yuzey2 }}
      >
        <Icon name="bilgi" color={c.metin2} />
        <T v="label" style={{ flex: 1 }}>
          {a.about}
        </T>
        <Icon name="ileri" color={c.metin2} />
      </PressableLink>

      <View style={{ gap: 4, borderTopWidth: 1, borderTopColor: c.cizgi, paddingTop: 18 }}>
        <T v="ui" color={c.metin2}>
          {t.conceptNote}
        </T>
        <ExternalLink href={CONCEPT_URL}>flouhan.com</ExternalLink>
        <T v="small" color={c.metin3}>
          {t.copyright}
        </T>
      </View>
    </Sheet>
  );
}

// The full ticket, opened from the pocket ticket.
export function TicketSheet() {
  const { lang } = usePrefs();
  const { sheet, openSheet } = useDemo();
  const { next } = useMine();
  const s = lang === 'tr' ? { title: 'Randevu biletiniz', close: 'Kapat' } : { title: 'Your ticket', close: 'Close' };
  return (
    <Sheet visible={sheet === 'ticket' && !!next} onClose={() => openSheet(null)} title={s.title} closeLabel={s.close}>
      {next ? <Ticket b={next} heading={false} onAction={() => openSheet(null)} /> : null}
    </Sheet>
  );
}


// Cancelling (after Square's cancellation policy and Fresha's waitlist): says plainly whether it is
// free, what a late cancellation costs, then where the freed slot went.
export function CancelSheet() {
  const { c, lang } = usePrefs();
  const { ctx, setBookDay, setSalonTab } = useDemo();
  const { cancelTarget, askCancel, cancel, changes } = useBookings();
  const { upcoming } = useMine();
  const f = flowText[lang];
  const [snap, setSnap] = useState<Booking | null>(null);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (cancelTarget) {
      setSnap(upcoming.find((b) => b.id === cancelTarget) ?? null);
      setResult(null);
    }
    // Only when a new appointment is asked about.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelTarget]);

  const close = () => {
    askCancel(null);
    setResult(null);
  };
  if (!snap) return <Sheet visible={false} onClose={close} title={f.cancel.title} closeLabel={f.cancel.keep}>{null}</Sheet>;
  const svc = serviceById[snap.serviceId];
  const st = staffById[snap.staffId];
  const d = deadlineOf(snap, ctx);

  return (
    <Sheet visible={!!cancelTarget} onClose={close} title={f.cancel.title} closeLabel={f.cancel.keep}>
      <View style={{ gap: 4 }}>
        <T v="section">{`${fmtDayLong(snap.day, lang)} · ${fmtTime(snap.start, lang)}`}</T>
        <T v="ui" color={c.metin2}>{`${svc.name[lang]} · ${st.name} · ${salonById[snap.salonId].name}`}</T>
      </View>
      {result ? (
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.control, backgroundColor: c.pudra }}>
            <Icon name="tik" color={c.metin} />
            <View style={{ flex: 1, gap: 4 }}>
              <T v="label">{f.cancel.done}</T>
              <T v="ui">{result}</T>
            </View>
          </View>
          <Pressable role="button" onPress={close} style={({ hovered }) => ({ minHeight: 52, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.metin2 : c.metin })}>
            <T v="button" color={c.zemin}>
              {t_close(lang)}
            </T>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.control, backgroundColor: d.passed ? c.yuzey2 : c.pudra }}>
            <Icon name={d.passed ? 'bilgi' : 'tik'} size={20} color={c.metin} />
            <T v="ui" style={{ flex: 1 }}>
              {d.passed ? f.cancel.late(fmtMoney(d.fee)) : f.cancel.free(`${fmtDayLong(d.day, lang)} ${fmtTime(d.min, lang)}`)}
            </T>
          </View>
          <Pressable
            role="button"
            onPress={() => {
              const who = pickWaiting(snap, ctx, changes);
              cancel(snap, { late: d.passed, offeredTo: who?.id });
              setBookDay(snap.day);
              setSalonTab('book');
              setResult(who ? f.cancel.offered(who.client) : f.cancel.noOne);
            }}
            style={({ hovered }) => ({ minHeight: 52, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: hovered ? c.sahne : c.bordo })}
          >
            <T v="button" color={c.bordoUstu}>
              {f.cancel.confirm}
            </T>
          </Pressable>
          <Pressable role="button" onPress={close} style={({ hovered }) => ({ minHeight: 48, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: c.cerceve, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}>
            <T v="label">{f.cancel.keep}</T>
          </Pressable>
        </View>
      )}
    </Sheet>
  );
}

function t_close(lang: 'tr' | 'en') {
  return lang === 'tr' ? 'Kapat' : 'Close';
}
