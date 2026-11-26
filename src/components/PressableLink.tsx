import { Link, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

// An in-app link with a pressable surface. Expo Router's `Link asChild` merges the child's style by
// object spread, which drops a style function and breaks a style array, so hover is tracked here and
// one flattened style object is passed.
export function PressableLink({
  href,
  style,
  hoverStyle,
  replace,
  children,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  href: Href;
  style: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  replace?: boolean;
  children: ReactNode;
}) {
  const [hover, setHover] = useState(false);
  return (
    <Link href={href} asChild replace={replace}>
      <Pressable {...rest} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={StyleSheet.flatten([style, hover ? hoverStyle : null])}>
        {children}
      </Pressable>
    </Link>
  );
}
