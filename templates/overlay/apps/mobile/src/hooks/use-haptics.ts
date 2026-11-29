import * as Haptics from 'expo-haptics';

import { useJournal } from '@/store/journal';

type Kind = 'select' | 'light' | 'medium' | 'success';

/** A haptic feedback, unless the user turned them off. Never throws. */
export function haptic(kind: Kind): void {
  if (!useJournal.getState().hapticsEnabled) return;

  const play =
    kind === 'select'
      ? Haptics.selectionAsync()
      : kind === 'success'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(
            kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
          );
  play.catch(() => {});
}
