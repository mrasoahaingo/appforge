# Widget and Live Activity (optional)

Not enabled in the starter: `expo-widgets` and `@expo/ui` are not installed, nothing here is referenced by `app.json`, and the snippets below are Markdown so the project typechecks without them. Enable them in `/appforge:build`, once the app has something worth glancing at.

## Enable

1. Install, in `apps/mobile`:

   ```bash
   npx expo install expo-widgets @expo/ui
   ```

   If `pnpm install` refuses a version as too recent, add it to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.

2. Add the plugin to `app.json` (`expo.plugins`). The `name` must match the first argument of `createWidget`:

   ```json
   [
     "expo-widgets",
     {
       "widgets": [
         {
           "name": "AppWidget",
           "displayName": "<App name>",
           "description": "<What it shows, in one sentence.>",
           "ios": {
             "supportedFamilies": ["systemSmall", "systemMedium"],
             "initialLayout": "./src/widgets/app-widget.ios.tsx"
           }
         }
       ]
     }
   ]
   ```

3. Create the files below, then `pnpm exec expo prebuild -p ios` and a native build (`pnpm exec expo run:ios`). Neither runs in Expo Go.

## Rules (each one cost a crash or a blank island)

- **No `null` in props**: the native bridge throws. Use `0` or an empty string instead.
- **Isolated component**: the widget function runs in a separate JS environment. Nothing declared outside the function exists there (no constants, no helpers, no imports used at render). Colors are written inside the function; every text arrives ready through props, prepared by `packages/core` in the right language.
- **Lazy import**: `expo-widgets` does not exist in Expo Go nor outside iOS. Never import it from a module loaded at startup: load `@/widgets/...` with `await import()` from a service, behind a platform and Expo Go check.
- **Live Activity only shows what stays true for hours**: it does not update by itself. Show dates and fixed times (`Text` with `dateStyle="timer"`, `ProgressView` with `timerInterval`), never "tomorrow" or a state that changes on its own.
- **Restart: start the new activity before ending the old one**: iOS sometimes refuses a start right after the app comes back ("Target is not foreground"); the old one then stays, updated. iOS also ends an activity after 8 hours: restart it when the app comes back to the foreground.
- A `ProgressView` with `timerInterval` writes the time by itself; `labelsHidden()` removes it in linear style, not circular. So **no circular `ProgressView` in the island**: a black disc laid over it to hide the text let the digits spill out on a real device. The collapsed island and the minimal view show a fixed SF Symbol and the timer. A `font` or `foregroundStyle` modifier on that `ProgressView` empties the whole island.
- Simulator screenshots don't always capture the Dynamic Island: check with `xcrun simctl spawn <udid> log show --last 1m --predicate 'subsystem == "com.apple.activitykit"'`.

## Snippets

### `src/widgets/app-widget.ios.tsx`

```tsx
import { Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

/** Props built by `packages/core` (e.g. `widgetContent(...)`). No `null`. */
export type AppWidgetProps = { eyebrow: string; headline: string; detail: string };

const AppWidget = (props: AppWidgetProps) => {
  'widget';
  // Isolated: everything used here is declared inside the function.
  const ink = '#0E0F13';
  const fg = '#F3F4F8';
  const muted = '#B0B5C3';
  return (
    <VStack alignment="leading" spacing={4} modifiers={[containerBackground(ink, 'widget')]}>
      <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(muted), lineLimit(1)]}>
        {props.eyebrow}
      </Text>
      <Spacer />
      <Text modifiers={[font({ size: 30, weight: 'bold', design: 'rounded' }), foregroundStyle(fg), lineLimit(1)]}>
        {props.headline}
      </Text>
      <Text modifiers={[font({ size: 13 }), foregroundStyle(muted), lineLimit(2)]}>{props.detail}</Text>
    </VStack>
  );
};

// The name must match `widgets[].name` in app.json.
export default createWidget('AppWidget', AppWidget, { eyebrow: '', headline: '', detail: '' });
```

### `src/widgets/app-widget.tsx` (every other platform)

```tsx
import type { AppWidgetProps } from './app-widget.ios';

/** No widget outside iOS: same interface, no effect. */
const AppWidget = {
  updateTimeline(_entries: { date: Date; props: AppWidgetProps }[]): void {},
};

export default AppWidget;
```

### `src/services/home-widget.ts` (lazy loading)

```ts
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { onJournalReady, useJournal } from '@/store/journal';

// The native module exists neither in Expo Go nor outside iOS: importing it
// at startup would crash the app. Load it on demand only.
const isSupported =
  Platform.OS === 'ios' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

async function refresh(): Promise<void> {
  if (!isSupported) return;
  try {
    const { default: widget } = await import('@/widgets/app-widget');
    const props = { eyebrow: '…', headline: '…', detail: '…' }; // from packages/core
    widget.updateTimeline([{ date: new Date(), props }]);
  } catch {
    // The widget is a reminder, not a feature: its failure must break nothing.
  }
}

/** Keeps the widget current: on hydration, on every change, back in the foreground. */
export function useHomeWidgetSync() {
  useEffect(() => {
    if (!isSupported) return;
    const stopReady = onJournalReady(() => void refresh());
    const stopStore = useJournal.subscribe((state, previous) => {
      if (state.days !== previous.days) void refresh();
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      stopReady();
      stopStore();
      appState.remove();
    };
  }, []);
}
```

Call `useHomeWidgetSync()` in `app/_layout.tsx`.

### Live Activity

Same pattern with `createLiveActivity('AppActivity', component)` in `src/widgets/app-activity.ios.tsx`, a no-op `app-activity.tsx` (`start() → null`, `getInstances() → []`), and a service that, on every change: updates the single running instance, or starts a new one **then** ends the old ones, retrying a few times (1.2 s apart) when iOS refuses the start while the app is active. The component returns `{ banner, compactLeading, compactTrailing, minimal, expandedLeading, expandedTrailing, expandedBottom }`; give a timer `Text` in `compactTrailing` a fixed `frame({ width: 60 })`, otherwise it takes the whole island.
