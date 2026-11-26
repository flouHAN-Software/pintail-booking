import { useEffect, useRef, type ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { usePrefs } from '@/lib/prefs';
import { bp, radius } from '@/theme/tokens';

// A sheet that rises from the bottom on phones and sits centred on wider screens.
// Escape and the backdrop close it; focus moves into it and returns to where it came from (web).
export function Sheet({ visible, onClose, title, closeLabel, children }: { visible: boolean; onClose: () => void; title: string; closeLabel: string; children: ReactNode }) {
  const { c } = usePrefs();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width >= bp.rail;
  const box = useRef<unknown>(null);
  const back = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || !visible) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (visible) {
      back.current = document.activeElement as HTMLElement | null;
      const t = setTimeout(() => {
        const el = box.current as HTMLElement | null;
        const h = el?.querySelector('[role="heading"]') as HTMLElement | null;
        if (h) {
          h.setAttribute('tabindex', '-1');
          h.focus();
        }
      }, 60);
      return () => clearTimeout(t);
    }
    back.current?.focus?.();
  }, [visible]);

  return (
    // On the web the Modal itself is the dialog (it takes the role once it has opened); it gets the
    // title as its name, so the box inside does not announce a second dialog.
    <Modal visible={visible} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={onClose} {...({ 'aria-label': title } as object)}>
      <View style={{ flex: 1, justifyContent: wide ? 'center' : 'flex-end', alignItems: 'center' }}>
        <Pressable aria-hidden focusable={false} onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,0,8,0.5)' }]} />
        <View
          ref={box as never}
          style={{
            width: wide ? 520 : '100%',
            maxHeight: wide ? '88%' : '92%',
            backgroundColor: c.zemin,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            borderBottomLeftRadius: wide ? radius.sheet : 0,
            borderBottomRightRadius: wide ? radius.sheet : 0,
            paddingBottom: wide ? 8 : insets.bottom,
            overflow: 'hidden',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 22, paddingRight: 8, paddingTop: wide ? 14 : 8, gap: 8 }}>
            {!wide ? <View aria-hidden style={{ position: 'absolute', top: 8, left: '50%', marginLeft: -20, width: 40, height: 5, borderRadius: 3, backgroundColor: c.cizgi }} /> : null}
            <T v="card" level={2} style={{ flex: 1, marginTop: wide ? 0 : 14 }}>
              {title}
            </T>
            <Pressable
              role="button"
              aria-label={closeLabel}
              onPress={onClose}
              style={({ hovered }) => ({ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginTop: wide ? 0 : 14, backgroundColor: hovered ? c.yuzey2 : 'transparent' })}
            >
              <Icon name="carpi" color={c.metin} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 12, gap: 22 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
