"use client";

import { useEffect, useState, type RefObject } from "react";

import { listen, measureSound } from "../_kit/listen";
import { findPitch } from "../_kit/pitch";
import { middle } from "./logic";

/** Pause between measurements and time until an old one disappears, in milliseconds. */
const EVERY = 70;
const FORGET = 1500;

/** Measures the pitch that a microphone hears. Undefined while there is none. */
export const usePitch = (
  stream: MediaStream | undefined,
  /** Whether to look away for now, because the page makes a sound itself. */
  isDeaf: RefObject<boolean>,
): number | undefined => {
  const [pitch, setPitch] = useState<number>();
  useEffect(() => {
    if (!stream) return;
    let last = 0;
    let heard = 0;
    let recent: number[] = [];
    const end = listen(stream, 8192, (samples, sampleRate) => {
      const now = performance.now();
      if (now - last < EVERY) return;
      last = now;
      const found =
        !isDeaf.current && measureSound(samples).rms > -65
          ? findPitch(samples, sampleRate)
          : undefined;
      if (!found) {
        if (now - heard < FORGET) return;
        recent = [];
        setPitch(undefined);
        return;
      }
      heard = now;
      // A new note begins a new row; a single outlier in the middle of a note doesn't count.
      const isNew =
        recent.length > 0 && Math.abs(found / middle(recent) - 1) > 0.03;
      if (isNew && recent.length >= 3) recent = recent.slice(-2);
      recent = [...recent.slice(-4), found];
      setPitch(middle(recent));
    });
    return () => {
      end();
      setPitch(undefined);
    };
  }, [stream, isDeaf]);
  return pitch;
};
