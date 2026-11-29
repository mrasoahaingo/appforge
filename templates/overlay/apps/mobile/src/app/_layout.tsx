// First: the language must be chosen before any module prepares text.
import '@/i18n/init';
import '@/global.css';

import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors } from '@/theme';

// Test tooling: absent from the production bundle.
// A conditional `require`, not an `import`: that is what lets the bundler drop it.
const DevHarness = __DEV__
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('@/dev/harness') as typeof import('@/dev/harness')).DevHarness
  : null;

// Expo Go does not have the embedded font: it is loaded there at runtime.
const useExpoGoFonts = __DEV__
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('@/dev/expo-go-fonts') as typeof import('@/dev/expo-go-fonts')).useExpoGoFonts
  : () => true;

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.ink,
    card: colors.ink,
    text: colors.fg,
    primary: colors.accent,
    border: colors.line,
  },
};

/**
 * Providers and the stack. Native header titles, when a screen gets one, go in
 * a `defineStrings` here rather than in a `strings.ts`: every file in `app/`
 * is a route.
 *
 * Later phases mount their providers around `app` (auth, purchases) only when
 * their flag in `config.ts` is on: guest mode depends on no service.
 */
export default function RootLayout() {
  const fontsReady = useExpoGoFonts();

  // Never true in a native build: only Expo Go waits for its font.
  if (!fontsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.ink }}>
      <ThemeProvider value={navigationTheme}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.ink },
          }}>
          <Stack.Screen name="index" />
        </Stack>
        <StatusBar style="light" />
        {DevHarness ? <DevHarness /> : null}
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
