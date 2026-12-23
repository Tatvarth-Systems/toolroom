"use client";

import { useEffect, useState } from "react";

import { loadRaster } from "./as-pictures";
import type { View } from "./placement";
import type { OpenPdf } from "./types";

/** Longest side at which pages are looked at. */
const SIDE = 600;

/** Looks at every page and finds the printed area in each of some parts. Pass the same list of parts every time. */
export const usePrintedAreas = (pdf: OpenPdf, parts: readonly View[]) => {
  const [state, setState] = useState<{
    areas?: (View | undefined)[][];
    done: number;
    failed?: boolean;
  }>({ done: 0 });
  useEffect(() => {
    const control = new AbortController();
    /** Goes through the pages one by one. */
    const look = async () => {
      const [{ inspectPages }, { inkBounds }] = await Promise.all([
        loadRaster(),
        import("./ink-bounds"),
      ]);
      const areas: (View | undefined)[][] = [];
      await inspectPages(
        pdf.document,
        SIDE,
        (page, pixels) => {
          areas[page] = inkBounds(pixels, parts);
          if (page % 10 === 9) setState({ done: page + 1 });
        },
        control.signal,
      );
      setState({ areas, done: areas.length });
    };
    look().catch(
      () => !control.signal.aborted && setState({ done: 0, failed: true }),
    );
    return () => control.abort();
  }, [pdf.document, parts]);
  return state;
};
