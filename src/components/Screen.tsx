import Head from 'expo-router/head';
import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from '@/components/T';
import { focusHeadingIn, takePendingFocus } from '@/lib/focus';
import { usePrefs } from '@/lib/prefs';

// Scrollable screen with a Gloock title. `header` replaces the plain title (e.g. the brand stage).
export function Screen({ title, sub, header, children }: { title: string; sub?: string; header?: ReactNode; children?: ReactNode }) {
  const { c } = usePrefs();
  const insets = useSafeAreaInsets();
  const pad = 20;
  const root = useRef<unknown>(null);
  useEffect(() => {
    if (Platform.OS === 'web' && takePendingFocus()) focusHeadingIn(root.current);
  }, []);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.zemin }} contentContainerStyle={{ paddingBottom: 48 }}>
      <View ref={root as never}>
      <Head>
        <title>{`Pintail · ${title}`}</title>
      </Head>
      {header ?? (
        <View style={{ paddingTop: insets.top + 24, paddingHorizontal: pad }}>
          <T v="display" level={1}>
            {title}
          </T>
          {sub ? (
            <T v="ui" color={c.metin2} style={{ marginTop: 6 }}>
              {sub}
            </T>
          ) : null}
        </View>
      )}
      <View style={{ paddingHorizontal: pad }}>{children}</View>
      </View>
    </ScrollView>
  );
}

