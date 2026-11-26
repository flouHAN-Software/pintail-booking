import type { TextStyle } from 'react-native';

// Font family names as registered by @expo-google-fonts. Custom fonts need one family per weight.
export const fonts = {
  serif: 'Gloock_400Regular',
  regular: 'SchibstedGrotesk_400Regular',
  medium: 'SchibstedGrotesk_500Medium',
  semibold: 'SchibstedGrotesk_600SemiBold',
  bold: 'SchibstedGrotesk_700Bold',
} as const;

// Type scale from the identity. Gloock is used only at 24 px and above.
// The smallest size anywhere is 14 px.
export const typeScale = {
  hero: { fontFamily: fonts.serif, fontSize: 84, lineHeight: 80, letterSpacing: -2 },
  display: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 44, letterSpacing: -0.5 },
  card: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 30, letterSpacing: -0.15 },
  section: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 25 },
  ui: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20 },
  button: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  small: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  smallStrong: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof typeScale;
