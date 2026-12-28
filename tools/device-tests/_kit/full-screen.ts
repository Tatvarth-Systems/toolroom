/**
 * Fills the screen with the page where the browser allows it, and waits for that. Open a dialog
 * only afterwards, so that it lies on top of the page. An iPhone never fills the screen, so
 * callers cover the window themselves.
 */
export const fillScreen = async (): Promise<void> => {
  if (!document.fullscreenEnabled) return;
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    // The test works in the window too.
  }
};

/** Leaves the full screen. */
export const leaveScreen = () => {
  if (document.fullscreenElement)
    void document.exitFullscreen().catch(() => {});
};
