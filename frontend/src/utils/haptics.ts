/**
 * haptics.ts — Task 7C
 * Thin wrapper around navigator.vibrate() for tactile feedback.
 * Safe to call on any device — silently no-ops on desktop/iOS (iOS doesn't
 * support navigator.vibrate, but the API is present on Android Chrome).
 */

/** Short confirmatory tap — used on: message sent, answer submitted */
export const hapticLight = () => {
  try {
    if ('vibrate' in navigator) navigator.vibrate(40);
  } catch {
    // non-fatal
  }
};

/** Medium pulse — used on: mic starts recording */
export const hapticMedium = () => {
  try {
    if ('vibrate' in navigator) navigator.vibrate(80);
  } catch {
    // non-fatal
  }
};

/** Double tap — used on: mic stops, notification tapped */
export const hapticDouble = () => {
  try {
    if ('vibrate' in navigator) navigator.vibrate([40, 30, 40]);
  } catch {
    // non-fatal
  }
};
