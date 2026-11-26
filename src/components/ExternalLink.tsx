import { Linking, Platform, Text, type TextStyle } from 'react-native';

import { usePrefs } from '@/lib/prefs';
import { typeScale, type TypeVariant } from '@/theme/type';

// Opens outside the app: a new tab on the web, the browser on a phone.
export function ExternalLink({ href, children, v = 'ui', style }: { href: string; children: string; v?: TypeVariant; style?: TextStyle }) {
  const { c } = usePrefs();
  const web = Platform.OS === 'web' ? { href, hrefAttrs: { target: '_blank', rel: 'noopener' } } : {};
  return (
    <Text
      role="link"
      {...web}
      onPress={Platform.OS === 'web' ? undefined : () => Linking.openURL(href)}
      style={[typeScale[v], { color: c.rujYazi, textDecorationLine: 'underline', alignSelf: 'flex-start', paddingVertical: 12 }, style]}
    >
      {children}
    </Text>
  );
}
