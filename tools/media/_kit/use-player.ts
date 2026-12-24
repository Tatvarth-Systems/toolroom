"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Range } from "./types";

/** Drives an audio or video element: plays marked parts and tells the exact time. */
export const usePlayer = (
  /** Loudness from 0 to 1 for a moment, to preview fades. */
  gainAt?: (time: number) => number,
  /** Speed, and whether voices keep their pitch at it. */
  { speed, keepPitch } = { speed: 1, keepPitch: true },
) => {
  const element = useRef<HTMLMediaElement>(null);
  const parts = useRef<readonly Range[]>([]);
  const gain = useRef(gainAt);
  const [now, setNow] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  useEffect(() => {
    gain.current = gainAt;
  });

  useEffect(() => {
    const player = element.current;
    if (!player) return;
    // Loading a file sets the speed back to the default one, so both are needed.
    player.defaultPlaybackRate = speed;
    player.playbackRate = speed;
    player.preservesPitch = keepPitch;
  }, [speed, keepPitch]);

  // Elements tell the time only four times a second, too rarely to stop at a mark.
  useEffect(() => {
    if (!isPlaying) return;
    let frame = 0;
    /** Checks the time before each picture. */
    const check = () => {
      const player = element.current;
      if (!player) return;
      const time = player.currentTime;
      const index = parts.current.findIndex(({ end }) => time < end);
      if (parts.current.length) {
        const part = parts.current[index];
        if (!part) {
          player.pause();
          player.currentTime = parts.current.at(-1)!.end;
        } else if (time < part.start - 0.05) player.currentTime = part.start;
      }
      if (gain.current)
        player.volume = Math.max(0, Math.min(1, gain.current(time)));
      setNow(player.currentTime);
      frame = requestAnimationFrame(check);
    };
    frame = requestAnimationFrame(check);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  /** Jumps to a moment. */
  const seek = useCallback((time: number) => {
    if (element.current) element.current.currentTime = time;
    setNow(time);
  }, []);

  /** Plays parts one after another, from where the player is if that is inside of one. */
  const play = (ranges: readonly Range[]) => {
    const player = element.current;
    if (!player || !ranges.length) return;
    parts.current = ranges;
    const time = player.currentTime;
    const isInside = ranges.some(
      ({ start, end }) => time >= start - 0.01 && time < end - 0.1,
    );
    if (!isInside) player.currentTime = ranges[0].start;
    // Closing the page while it starts is no error.
    void player.play().catch(() => {});
  };

  /** Properties for the audio or video element. */
  const props = {
    ref: element as React.RefObject<never>,
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
    onEnded: () => setIsPlaying(false),
    onSeeked: () => element.current && setNow(element.current.currentTime),
  };
  return {
    /** The element itself, for tools that draw from it. */
    element: element as React.RefObject<HTMLVideoElement | null>,
    props,
    now,
    isPlaying,
    seek,
    play,
    pause: () => element.current?.pause(),
  };
};
