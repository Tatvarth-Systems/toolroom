"use client";

import { useState } from "react";

import { useFileUrl } from "./use-file-url";
import type { OpenMedia } from "./use-media";
import { usePlayer } from "./use-player";

/** Prepares a video element that shows the original while its settings are chosen. */
export const useStage = (
  { file }: OpenMedia,
  /** Speed and pitch of the preview. */
  pace?: { speed: number; keepPitch: boolean },
  /** Loudness of the preview at a moment, from 0 to 1. */
  gainAt?: (time: number) => number,
) => {
  const url = useFileUrl(file);
  const player = usePlayer(gainAt, pace);
  const [canPlay, setCanPlay] = useState(true);
  return {
    player,
    /** Whether the browser's player knows the format. The engine often knows more. */
    canPlay,
    /** Properties for the video element. */
    video: {
      ...player.props,
      src: url,
      playsInline: true,
      preload: "auto",
      onError: () => setCanPlay(false),
    } as const,
  };
};

export type Stage = ReturnType<typeof useStage>;
