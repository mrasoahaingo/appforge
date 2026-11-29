import { useState } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import Animated, {
  FadeIn,
  LayoutAnimationConfig,
  ReduceMotion,
  cubicBezier,
} from 'react-native-reanimated';

import { colors, fontScale, fonts } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

export const PRIMARY_BUTTON_HEIGHT = 72;

type PrimaryButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** `solid`: the main action. `quiet`: an action we don't want to encourage. */
  variant?: 'solid' | 'quiet';
};

/**
 * The big button at the bottom of the screen, sized for the thumb.
 *
 * When its label or variant changes (start → stop → continue), it is the same
 * button changing state: the color slides and the label cross-fades. The
 * button stays active during these transitions.
 */
export function PrimaryButton({ label, variant = 'solid', ...props }: PrimaryButtonProps) {
  const [pressed, setPressed] = useState(false);
  const solid = variant === 'solid';

  return (
    <AnimatedPressable
      accessibilityRole="button"
      pressRetentionOffset={16}
      {...props}
      onPressIn={(event) => {
        setPressed(true);
        props.onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        props.onPressOut?.(event);
      }}
      style={[
        styles.button,
        {
          backgroundColor: solid ? colors.accent : colors.card,
          borderColor: solid ? colors.accent : colors.line,
          // A soft glow under the solid button: it is the one thing lit on screen.
          shadowOpacity: solid ? 0.32 : 0,
          transform: [{ scale: pressed ? 0.97 : 1 }],
          transitionProperty: ['transform', 'backgroundColor', 'borderColor', 'shadowOpacity'],
          transitionDuration: [120, 220, 220, 220],
          transitionTimingFunction: EASE_OUT,
        },
      ]}>
      {/* No fade on first render: when the app opens, the label is there right away. */}
      <LayoutAnimationConfig skipEntering>
        <Animated.Text
          maxFontSizeMultiplier={fontScale.stage}
          key={label}
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.Never)}
          style={[styles.label, { color: solid ? colors.onAccent : colors.fg }]}>
          {label}
        </Animated.Text>
      </LayoutAnimationConfig>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: PRIMARY_BUTTON_HEIGHT,
    borderRadius: 26,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    shadowColor: colors.accent,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 10 },
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 19,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
});
