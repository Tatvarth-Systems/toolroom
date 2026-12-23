"use client";

import { useEffect } from "react";

/** Asks before the page is closed while there is unsaved work, because nothing here is kept. */
export const useLeaveWarning = (hasWork: boolean): void => {
  useEffect(() => {
    if (!hasWork) return;
    /** Lets the browser ask. */
    const leave = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [hasWork]);
};
