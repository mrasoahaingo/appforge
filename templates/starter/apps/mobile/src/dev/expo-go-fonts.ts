import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useFonts } from 'expo-font';

import { fonts } from '@/theme';

const IN_EXPO_GO = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/**
 * Expo Go does not embed Inter (the `expo-font` plugin adds it to the native
 * build): it is loaded there at runtime, under the same names. In a native
 * build, nothing is loaded and the screen shows right away.
 *
 * Returns `false` while the font is not ready, in Expo Go only.
 */
export function useExpoGoFonts(): boolean {
  const [loaded, error] = useFonts(
    IN_EXPO_GO
      ? {
          [fonts.regular]: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
          [fonts.semibold]: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
          [fonts.bold]: require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'),
        }
      : {},
  );
  // On failure, show anyway: the system font takes over.
  return !IN_EXPO_GO || loaded || error != null;
}
