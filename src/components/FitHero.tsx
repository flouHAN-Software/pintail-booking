import { useState } from 'react';
import { View, type TextStyle } from 'react-native';

import { T } from '@/components/T';

// The big Gloock time ("17.15", "12:00 PM") at its full size where it fits, a little smaller on a
// narrow phone, never broken over two lines; hidden for the one frame before it is measured. Gloock runs a little over half an em a character.
export function FitHero({ text, max, color, align }: { text: string; max: number; color?: string; align?: TextStyle['textAlign'] }) {
  const [w, setW] = useState(0);
  const size = w ? Math.max(36, Math.min(max, Math.floor(w / (text.length * 0.6)))) : max;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <T v="hero" color={color} numberOfLines={1} style={{ fontSize: size, lineHeight: size, textAlign: align, opacity: w ? 1 : 0 }}>
        {text}
      </T>
    </View>
  );
}
