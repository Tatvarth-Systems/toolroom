"use client";

import { useEffect } from "react";

import { runJob } from "./run-job";

/** Loads the image engine while the visitor looks for a file, so that it also works without a connection later. */
export const useWarmUp = () =>
  useEffect(() => {
    // A failure doesn't matter here: the real job loads the code again and says what is wrong.
    const timer = setTimeout(
      () => void runJob("warmUp", undefined).catch(() => undefined),
      1500,
    );
    return () => clearTimeout(timer);
  }, []);
