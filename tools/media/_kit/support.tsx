"use client";

import { TriangleAlert } from "lucide-react";

import { useHydrated } from "@/lib/use-hydrated";

/** Tells whether this browser can write new videos. Ask in the browser only. */
export const canWriteVideo = (): boolean =>
  typeof VideoEncoder !== "undefined" && typeof VideoDecoder !== "undefined";

/** Warns ahead of time in browsers that lack what videos need, such as Firefox on Android. */
export const VideoSupport = () => {
  const isMissing = useHydrated() && !canWriteVideo();
  return (
    isMissing && (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm"
      >
        <TriangleAlert
          className="mt-0.5 size-4 shrink-0 text-warning"
          aria-hidden="true"
        />
        This browser can&apos;t write new videos, so this tool may not work
        here. Open the page in current Chrome, Edge or Safari, or in Firefox on
        a computer.
      </p>
    )
  );
};
