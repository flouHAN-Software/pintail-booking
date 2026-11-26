import { Text, type TextProps } from 'react-native';

import { usePrefs } from '@/lib/prefs';
import { typeScale, type TypeVariant } from '@/theme/type';

type Props = TextProps & { v?: TypeVariant; color?: string; level?: 1 | 2 | 3 };

// Text with the Pintail type scale. `level` makes it a heading for screen readers.
export function T({ v = 'body', color, style, level, ...rest }: Props) {
  const { c } = usePrefs();
  const heading = level ? { role: 'heading' as const, 'aria-level': level } : null;
  return <Text maxFontSizeMultiplier={1.8} {...heading} {...rest} style={[typeScale[v], { color: color ?? c.metin }, style]} />;
}
