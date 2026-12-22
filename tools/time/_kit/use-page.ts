"use client";

import { useEffect, useEffectEvent } from "react";

/** Shows a short text in the browser tab, and puts the page's title back afterwards. */
export const useTabTitle = (text: string | undefined) => {
  const shown = text !== undefined;
  useEffect(() => {
    if (!shown) return;
    const title = document.title;
    return () => {
      document.title = title;
    };
  }, [shown]);
  useEffect(() => {
    if (text !== undefined) document.title = text;
  }, [text]);
};

/** Keeps the screen on while a timer runs, where the browser allows it. */
export const useAwake = (active: boolean) => {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    /** Asks for the lock; browsers drop it whenever the tab is hidden. */
    const ask = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (over) void next.release();
        else lock = next;
      } catch {
        // Refused, for example on low battery. The timer works all the same.
      }
    };
    void ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
    };
  }, [active]);
};

/** Runs an action for a key, unless the visitor is typing or on a button that uses the key itself. */
export const useKeys = (actions: Readonly<Record<string, () => void>>) => {
  const press = useEffectEvent((event: KeyboardEvent) => {
    const { target } = event;
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!(target instanceof Element)) return;
    if (
      target.closest(
        "input, select, textarea, [contenteditable], dialog, [role=dialog]",
      )
    )
      return;
    // Space and Enter press whatever has the focus, so they are left to it.
    if (
      /^( |Enter)$/.test(event.key) &&
      target.closest("button, a, summary, [tabindex='0']")
    )
      return;
    const action = actions[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  });
  useEffect(() => {
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);
};
