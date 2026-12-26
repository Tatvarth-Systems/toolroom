"use client";

import { useEffect, useRef, useState } from "react";

import { listen, measureSound } from "./listen";

/** Quietest level that the bar shows, in dB. */
const FLOOR = -60;

/** Shows how loud a microphone is right now, and says so when nothing arrives. */
export const LevelMeter = ({ stream }: { stream: MediaStream }) => {
  const bar = useRef<HTMLDivElement>(null);
  const [isSilent, setIsSilent] = useState(false);
  useEffect(() => {
    let shown = FLOOR;
    let heard = performance.now();
    return listen(stream, 2048, (samples) => {
      const { peak } = measureSound(samples);
      const now = performance.now();
      if (peak > -70) heard = now;
      setIsSilent(now - heard > 4000);
      // Up at once, down slowly, so that the eye can follow.
      shown = Math.max(peak, shown - 1.2, FLOOR);
      if (!bar.current) return;
      bar.current.style.transform = `scaleX(${Math.min(1, 1 - shown / FLOOR)})`;
      bar.current.dataset.loud = String(shown > -3);
    });
  }, [stream]);
  return (
    <div className="space-y-1.5">
      <div
        className="h-3 overflow-hidden rounded-full bg-surface-muted ring-1 ring-border"
        aria-hidden="true"
      >
        <div
          ref={bar}
          className="h-full origin-left bg-success data-[loud=true]:bg-danger"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      <p role="status" className="text-sm text-warning">
        {isSilent &&
          "Nothing is heard. The microphone may be muted, or another one may be the right one."}
      </p>
    </div>
  );
};
