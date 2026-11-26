import { router, Slot, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View, useWindowDimensions } from 'react-native';

import { T } from '@/components/T';
import { SalonPane } from '@/components/salon/SalonPane';
import { CombBar } from '@/components/shell/CombBar';
import { AccountSheet, CancelSheet, TicketSheet } from '@/components/shell/Sheets';
import { TopBar } from '@/components/shell/TopBar';
import { Welcome } from '@/components/shell/Welcome';
import { MiniTicket } from '@/components/ticket/MiniTicket';
import { useDemo } from '@/lib/demo';
import { focusHeadingIn, noteRoute } from '@/lib/focus';
import { salonHref, salonTabOf } from '@/lib/nav';
import { usePrefs } from '@/lib/prefs';
import { bp } from '@/theme/tokens';

export const DESKTOP = 1100;

// The frame around every screen. No side menu anywhere.
// Phone: the client app with the comb bar (and the pocket ticket); salon mode has its own header.
// Tablet: a top bar and one side at a time.
// Desktop: a top bar and, by default, the client app and the salon's book side by side.
export function Shell() {
  const { c, t } = usePrefs();
  const demo = useDemo();
  const { width } = useWindowDimensions();
  const path = usePathname();
  const main = useRef<unknown>(null);
  noteRoute(path);

  const layout = width >= DESKTOP ? 'desktop' : width >= bp.rail ? 'tablet' : 'phone';
  const salonPath = path.startsWith('/business');
  const infoPath = path === '/about' || path === '/guide'; // reachable from either side
  const split = layout === 'desktop' && demo.view === 'split';
  const desktopClientOnly = layout === 'desktop' && demo.view === 'client';

  // In the split view the salon lives in its own pane, so a salon address opens it there.
  useEffect(() => {
    if ((split || desktopClientOnly) && salonPath) {
      demo.setSalonTab(salonTabOf(path));
      router.replace('/');
    }
    if (layout === 'desktop' && demo.view === 'salon' && !salonPath && !infoPath) router.replace(salonHref[demo.salonTab]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [split, desktopClientOnly, salonPath, infoPath, layout, demo.view]);

  const inFlow = path.startsWith('/book');
  const showPocket = !inFlow && path !== '/' && path !== '/appointments';
  const clientColumn = (
    <View style={{ flex: 1, minWidth: 0 }}>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      {/* not during booking: the card would sit over the flow's own buttons */}
      {layout === 'phone' && demo.welcome && !inFlow ? <Welcome variant="dock" /> : showPocket ? <MiniTicket /> : null}
      {inFlow ? null : <CombBar inPane={layout !== 'phone'} />}
    </View>
  );

  let body;
  if (layout === 'phone') {
    body = salonPath ? (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
        <Welcome variant="dock" />
      </View>
    ) : (
      clientColumn
    );
  } else if (split) {
    body = (
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <View style={{ width: 440, borderRightWidth: 1, borderRightColor: c.cizgi }}>{clientColumn}</View>
        <SalonPane tab={demo.salonTab} onTab={demo.setSalonTab} primary={false} />
      </View>
    );
  } else if (salonPath) {
    body = <Slot />;
  } else if (layout === 'desktop' && demo.view === 'salon') {
    // The guide or "About this project" opened from the salon view: the page alone, no client menu.
    body = (
      <View style={{ flex: 1, alignItems: 'center', backgroundColor: c.pudra }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 720, backgroundColor: c.zemin, borderLeftWidth: 1, borderRightWidth: 1, borderColor: c.cizgi }}>
          <Slot />
        </View>
      </View>
    );
  } else {
    // One client column, centred, on the brand's soft field.
    body = (
      <View style={{ flex: 1, alignItems: 'center', backgroundColor: c.pudra }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 560, backgroundColor: c.zemin, borderLeftWidth: 1, borderRightWidth: 1, borderColor: c.cizgi }}>{clientColumn}</View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.zemin }}>
      {Platform.OS === 'web' ? <SkipLink label={t.skip} onPress={() => focusHeadingIn(main.current)} /> : null}
      {layout !== 'phone' ? <TopBar desktop={layout === 'desktop'} /> : null}
      <View ref={main as never} role="main" nativeID="icerik" style={{ flex: 1, minHeight: 0 }}>
        {body}
      </View>
      {layout !== 'phone' ? (
        <View role="contentinfo" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, paddingHorizontal: 20, paddingVertical: 8, borderTopWidth: 1, borderTopColor: c.cizgi, backgroundColor: c.yuzey }}>
          <T v="small" color={c.metin2}>
            {split ? t.views.live : t.conceptNote}
          </T>
          <T v="small" color={c.metin2}>
            {t.copyright}
          </T>
        </View>
      ) : null}
      <AccountSheet />
      <TicketSheet />
      <CancelSheet />
    </View>
  );
}

// "Skip to content": the first stop for keyboard users on the web, visible only while focused.
function SkipLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = usePrefs();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      role="link"
      {...({ href: '#icerik' } as object)}
      onPress={(e) => {
        (e as unknown as Event).preventDefault?.();
        onPress();
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{ position: 'absolute', zIndex: 50, left: 16, top: focused ? 12 : -100, backgroundColor: c.metin, borderRadius: 12, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center' }}
    >
      <T v="label" color={c.zemin}>
        {label}
      </T>
    </Pressable>
  );
}
