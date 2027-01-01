"use client";

import { useEffect } from "react";

/** Loads the strength checker a moment after the page, so that it still rates passwords when people go offline first. */
export const useEarlyStrength = () =>
  useEffect(() => {
    // A failure doesn't matter here: the checker is loaded again when something is typed.
    const timer = setTimeout(() => {
      if (!import.meta.env.SSR)
        void import("./strength").catch(() => undefined);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);
