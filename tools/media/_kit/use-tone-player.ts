"use client";

import { useCallback, useEffect, useRef } from "react";

import { createTonePlayer, type TonePlayer } from "./tone-player";

/** Gives a player for tones, which falls silent when the page is left. */
export const useTonePlayer = (): (() => TonePlayer) => {
  const player = useRef<TonePlayer>(undefined);
  useEffect(
    () => () => {
      player.current?.close();
      player.current = undefined;
    },
    [],
  );
  return useCallback(() => (player.current ??= createTonePlayer()), []);
};
