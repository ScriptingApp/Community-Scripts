// Re-export widget intents so the rest of the app can import from one place.
// Resume handling belongs to the long-lived run entry (`index.tsx`), whose root
// Navigation.present stays pending while minimized.
export {
  NextTrackIntent,
  PreviousTrackIntent,
  TogglePlaybackIntent,
} from "./widget_actions"
