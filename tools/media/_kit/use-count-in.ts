"use client";

import { useEffect, useRef, useState } from "react";

/** Counts down before something starts, so that there is time to get ready. */
export const useCountIn = () => {
  const [left, setLeft] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  /** Ends the countdown without starting anything. */
  const cancel = () => {
    clearInterval(timer.current);
    setLeft(0);
  };
  /** Counts the seconds, then does it. */
  const count = (seconds: number, then: () => void) => {
    cancel();
    if (!seconds) return then();
    let rest = seconds;
    setLeft(rest);
    timer.current = setInterval(() => {
      rest -= 1;
      setLeft(rest);
      if (rest > 0) return;
      clearInterval(timer.current);
      then();
    }, 1000);
  };
  return { left, count, cancel };
};
