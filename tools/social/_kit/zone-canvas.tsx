"use client";

import { useEffect, useRef } from "react";

import { paintZones } from "./paint-zones";
import { SCREEN, type SafeZone } from "./safe-zones";

/** Shades what an app covers, over whatever lies below. */
export const ZoneCanvas = ({ zone }: { zone: SafeZone }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, SCREEN.width, SCREEN.height);
    paintZones(context, zone.parts);
  }, [zone]);
  return (
    <canvas
      ref={canvas}
      width={SCREEN.width}
      height={SCREEN.height}
      role="img"
      aria-label={`Covered areas: ${zone.name}`}
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
};
