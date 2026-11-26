import { Pressable, View } from 'react-native';

import { T } from '@/components/T';
import { usePrefs } from '@/lib/prefs';
import { radius } from '@/theme/tokens';

type Option<V extends string> = { value: V; label: string };

// A choose-one control (language, theme). Announced as a radio group.
export function Seg<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: Option<V>[];
  onChange: (v: V) => void;
}) {
  const { c } = usePrefs();
  return (
    <View
      role="radiogroup"
      aria-label={label}
      style={{ flexDirection: 'row', borderWidth: 1.5, borderColor: c.cerceve, borderRadius: radius.control, overflow: 'hidden', alignSelf: 'stretch' }}
    >
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            role="radio"
            aria-checked={on}
            onPress={() => onChange(o.value)}
            style={({ hovered }) => ({
              flex: 1,
              minHeight: 44,
              paddingHorizontal: 10,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? c.metin : hovered ? c.yuzey2 : 'transparent',
              borderLeftWidth: i === 0 ? 0 : 1.5,
              borderLeftColor: c.cerceve,
            })}
          >
            <T v="label" color={on ? c.zemin : c.metin} style={{ textAlign: 'center' }}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
