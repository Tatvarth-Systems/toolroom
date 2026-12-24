"use client";

import { useEffect, useRef } from "react";

import { musicGain, type MusicPlan } from "../_kit/mix-music";

/** The player may drift this far from the video, in seconds, before it is moved. */
const DRIFT = 0.2;

/** Plays the added sound along with the video. Gives the reference for an audio element. */
export const useMusicPreview = ({
  now,
  isPlaying,
  duration,
  length,
  plan,
}: {
  /** Where the video is. */
  now: number;
  isPlaying: boolean;
  duration: number;
  /** Length of the added sound. */
  length: number;
  plan: MusicPlan;
}) => {
  const element = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const music = element.current;
    if (!music) return;
    const rest = length - plan.from;
    const time = now - plan.at;
    const end = plan.loop ? duration : Math.min(duration, plan.at + rest);
    if (!isPlaying || time < 0 || now >= end || rest < 0.05) {
      music.pause();
      return;
    }
    const target = plan.from + (time % rest);
    if (Math.abs(music.currentTime - target) > DRIFT)
      music.currentTime = target;
    music.volume = Math.min(1, musicGain(now, end, plan));
    // Changing the song while it starts is no error.
    if (music.paused) void music.play().catch(() => {});
  }, [now, isPlaying, duration, length, plan]);
  return element;
};
