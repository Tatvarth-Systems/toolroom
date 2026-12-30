"use client";

import { useEffect, useRef } from "react";

import { listen, measureSound } from "@/tools/media/_kit/listen";

/** Draws the wave of a microphone and reports its loudest moment of the last three seconds. */
export const Scope = ({
  stream,
  onPeak,
}: {
  stream: MediaStream;
  onPeak: (peak: number) => void;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const report = useRef(onPeak);
  useEffect(() => {
    report.current = onPeak;
  }, [onPeak]);
  useEffect(() => {
    let recent: { at: number; peak: number }[] = [];
    let told = 0;
    return listen(stream, 2048, (samples) => {
      const now = performance.now();
      recent = recent.filter(({ at }) => now - at < 3000);
      recent.push({ at: now, peak: measureSound(samples).peak });
      if (now - told > 250) {
        told = now;
        report.current(Math.max(...recent.map(({ peak }) => peak)));
      }
      const element = canvas.current;
      const context = element?.getContext("2d");
      if (!element || !context) return;
      const scale = window.devicePixelRatio || 1;
      const { clientWidth: width, clientHeight: height } = element;
      if (element.width !== Math.round(width * scale)) {
        element.width = Math.round(width * scale);
        element.height = Math.round(height * scale);
      }
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      context.strokeStyle = getComputedStyle(element).color;
      context.lineWidth = 2;
      context.beginPath();
      for (let x = 0; x <= width; x += 1) {
        const value = samples[Math.floor((x / width) * (samples.length - 1))];
        context.lineTo(x, height / 2 - (value * height) / 2);
      }
      context.stroke();
    });
  }, [stream]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="Wave of your microphone"
      className="h-28 w-full rounded-md border border-border bg-surface-muted text-accent"
    />
  );
};
