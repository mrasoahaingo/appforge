import { computeStreak, getLocaleTag, pick, toLocalDate } from '@__APP_SLUG__/core';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { haptic } from '@/hooks/use-haptics';
import { appNow, useNow } from '@/hooks/use-now';
import { useJournal } from '@/store/journal';
import { colors, fontScale, fonts } from '@/theme';

import { strings } from './strings';

/**
 * The screen the app opens on: a placeholder center, and one big action at
 * the bottom, under the thumb. Nothing in front of it.
 *
 * Replace the center with the app's own visual; keep the layout: the gesture
 * never moves, never waits for storage, never needs the network.
 */
export function HomeScreen() {
  const s = pick(strings);
  const insets = useSafeAreaInsets();

  const days = useJournal((state) => state.days);
  // Read the clock again when the data changes: a tap's entry is never newer than the screen's `now`.
  const now = useNow(60_000, days);
  const checkIn = useJournal((state) => state.checkIn);
  const undo = useJournal((state) => state.undo);

  const today = toLocalDate(now);
  const doneToday = days.includes(today);
  const streak = computeStreak(days, today);

  const handlePress = () => {
    if (doneToday) {
      undo(appNow());
      haptic('light');
      return;
    }
    checkIn(appNow());
    haptic('success');
  };

  return (
    <View
      className="flex-1 bg-ink px-6"
      style={{ paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
      <Text maxFontSizeMultiplier={fontScale.label} style={styles.eyebrow}>
        {s.eyebrow}
      </Text>

      <View className="flex-1 items-center justify-center">
        {streak.days === 0 ? (
          // Never a screen that shows zero: the empty state invites the first gesture.
          <View className="items-center">
            <Text maxFontSizeMultiplier={fontScale.stage} style={styles.welcome}>
              {s.welcome}
            </Text>
            <Text maxFontSizeMultiplier={fontScale.stage} style={styles.body}>
              {s.welcomeBody}
            </Text>
          </View>
        ) : (
          <Animated.View
            key={streak.days}
            entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)}
            className="items-center">
            <Text
              maxFontSizeMultiplier={fontScale.stage}
              adjustsFontSizeToFit
              numberOfLines={1}
              style={styles.number}>
              {streak.days.toLocaleString(getLocaleTag())}
            </Text>
            <Text maxFontSizeMultiplier={fontScale.stage} style={styles.unit}>
              {s.streakUnit(streak.days)}
            </Text>
            {streak.graceDays.length > 0 ? (
              <Text maxFontSizeMultiplier={fontScale.stage} style={styles.body}>
                {s.grace(streak.graceDays.length)}
              </Text>
            ) : null}
            {doneToday ? (
              <Text maxFontSizeMultiplier={fontScale.stage} style={styles.body}>
                {s.doneToday}
              </Text>
            ) : null}
          </Animated.View>
        )}
      </View>

      <PrimaryButton
        label={doneToday ? s.undo : s.checkIn}
        variant={doneToday ? 'quiet' : 'solid'}
        onPress={handlePress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
  },
  welcome: {
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.fg,
    textAlign: 'center',
  },
  number: {
    fontFamily: fonts.bold,
    fontSize: 112,
    lineHeight: 124,
    color: colors.fg,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    color: colors.accent,
  },
  body: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
    textAlign: 'center',
  },
});
