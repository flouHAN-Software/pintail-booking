import type { ReactNode } from 'react';
import { View } from 'react-native';

import { ExternalLink } from '@/components/ExternalLink';
import { Icon } from '@/components/Icon';
import { PressableLink } from '@/components/PressableLink';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { CONCEPT_URL } from '@/components/shell/Sheets';
import type { Family } from '@/data/services';
import { infoText } from '@/i18n/info-text';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

// The skill rows take the service colours in turn, like strands on a shade card.
const STRIPES: Family[] = ['renk', 'kesim', 'bakim', 'tirnak', 'kas', 'makyaj'];

// Golden rule 5: how to use it, what was built (by skill, each tied to a real part of the app),
// languages and tools, what the same build can do, and the licence.
export default function About() {
  const { c, t, lang } = usePrefs();
  const a = infoText[lang].about;
  return (
    <Screen title={a.title}>
      <View style={{ maxWidth: 640, gap: 34, marginTop: 12 }}>
        <T v="body" color={c.metin2}>
          {a.lead}
        </T>

        <Part title={a.use}>
          <View role="list" style={{ gap: 10 }}>
            {a.useSteps.map((s, i) => (
              <View key={s} role="listitem" style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
                <T v="card" color={c.rujYazi} style={{ width: 22, textAlign: 'right' }}>
                  {String(i + 1)}
                </T>
                <T v="body" style={{ flex: 1, marginTop: 2 }}>
                  {s}
                </T>
              </View>
            ))}
          </View>
          <PressableLink
            href="/guide"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, backgroundColor: c.yuzey }}
            hoverStyle={{ backgroundColor: c.yuzey2 }}
          >
            <Icon name="etiket" color={c.metin2} />
            <T v="label" style={{ flex: 1 }}>
              {a.fullGuide}
            </T>
            <Icon name="ileri" color={c.metin2} />
          </PressableLink>
        </Part>

        <Part title={a.skills}>
          <View role="list">
            {a.skillRows.map((r, i) => (
              <View key={r.name} role="listitem" style={{ flexDirection: 'row', gap: 14, paddingVertical: 12, borderTopWidth: 1, borderTopColor: c.cizgi }}>
                <View aria-hidden style={{ width: 5, borderRadius: 3, backgroundColor: c.tones[STRIPES[i % STRIPES.length]].serit }} />
                <View style={{ flex: 1, gap: 3 }}>
                  <T v="label">{r.name}</T>
                  <T v="ui" color={c.metin2}>
                    {r.detail}
                  </T>
                </View>
              </View>
            ))}
          </View>
        </Part>

        <Part title={a.tools}>
          <View role="list" style={{ borderRadius: radius.control, borderWidth: 1, borderColor: c.cizgi, backgroundColor: c.yuzey, overflow: 'hidden' }}>
            {a.toolRows.map((r, i) => (
              <View key={r.name} role="listitem" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, paddingVertical: 12, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: c.cizgi }}>
                <T v="ui" color={c.metin2}>
                  {r.name}
                </T>
                <T v="label" style={{ flexShrink: 1, textAlign: 'right' }}>
                  {r.detail}
                </T>
              </View>
            ))}
          </View>
        </Part>

        <Part title={a.uses}>
          <View role="list" style={{ gap: 14 }}>
            {a.useRows.map((r) => (
              <View key={r.name} role="listitem" style={{ gap: 3 }}>
                <T v="label">{r.name}</T>
                <T v="ui" color={c.metin2}>
                  {r.detail}
                </T>
              </View>
            ))}
          </View>
          <View style={{ gap: 10, padding: 16, borderRadius: radius.control, backgroundColor: c.pudra }}>
            <T v="section" level={3}>
              {a.later}
            </T>
            <View role="list" style={{ gap: 6 }}>
              {a.laterRows.map((r) => (
                <View key={r} role="listitem" style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                  <View aria-hidden style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.ruj, marginTop: 8 }} />
                  <T v="ui" style={{ flex: 1 }}>
                    {r}
                  </T>
                </View>
              ))}
            </View>
          </View>
        </Part>

        <Part title={a.licence}>
          <T v="body">{a.licenceText}</T>
          <View>
            <T v="label">{t.copyright}</T>
            <ExternalLink href={CONCEPT_URL}>flouhan.com</ExternalLink>
          </View>
        </Part>
      </View>
    </Screen>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 14 }}>
      <T v="card" level={2}>
        {title}
      </T>
      {children}
    </View>
  );
}
