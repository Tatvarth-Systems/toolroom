"use client";

import { useEffect } from "react";

import { installFace, type Face } from "@/tools/pdf/_marks/fonts";

/** Loads fonts as soon as the page opens, so that they are there without a connection later. Pass a constant list. */
export const useFonts = (faces: readonly Face[]) => {
  useEffect(() => {
    // Without a font, the one that stands in for it is used.
    for (const face of faces) installFace(face).catch(() => undefined);
  }, [faces]);
};
