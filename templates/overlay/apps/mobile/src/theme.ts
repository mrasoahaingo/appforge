import { Platform } from 'react-native';

/**
 * Colors for the places a Tailwind class cannot reach: Reanimated animated
 * styles, SVG, the navigation theme. Same values as `global.css`.
 */
export const colors = {
  ink: '#0E0F13',
  surface: '#15171D',
  card: '#1D2028',
  raise: '#272B35',
  line: 'rgba(226, 232, 255, 0.10)',
  fg: '#F3F4F8',
  muted: '#B0B5C3',
  dim: '#858B9B',
  accent: '#9FB4FF',
  accentDeep: '#6F86E8',
  onAccent: '#0B1233',
} as const;

/**
 * The embedded font (Inter, `expo-font` plugin in `app.json`). On iOS an
 * embedded font is named by its PostScript name, on Android by its file name.
 * Expo Go loads it at runtime under the same names (`dev/expo-go-fonts.ts`).
 */
export const fonts = {
  regular: Platform.select({ ios: 'Inter-Regular', default: 'Inter_400Regular' }),
  semibold: Platform.select({ ios: 'Inter-SemiBold', default: 'Inter_600SemiBold' }),
  /** Big numbers and titles. */
  bold: Platform.select({ ios: 'Inter-Bold', default: 'Inter_700Bold' }),
} as const;

/**
 * Text enlargement caps (the phone's "Text Size" setting). Without a cap, the
 * largest accessibility sizes triple the text and break fixed-height layouts.
 */
export const fontScale = {
  /** Main screen: fixed composition around the primary action. */
  stage: 1.3,
  /** Reading screens: text grows and wraps. */
  reading: 2,
  /** Small labels that repeat a larger text. */
  label: 1.15,
} as const;
