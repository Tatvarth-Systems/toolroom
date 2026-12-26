"use client";

import { useEffect } from "react";

import { runJob } from "./run-job";

/** Loads the engine while the visitor looks for a file, so that it also works without a connection later. */
export const useWarmUp = () =>
  useEffect(() => {
    const control = new AbortController();
    void runJob("warmUp", undefined, { signal: control.signal }).catch(
      () => {},
    );
    return () => control.abort();
  }, []);
