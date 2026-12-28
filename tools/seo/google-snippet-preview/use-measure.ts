import { useHydrated } from "@/lib/use-hydrated";

import type { Measure } from "./logic";

let context: CanvasRenderingContext2D | null | undefined;

/** Measures text in Arial, the font of Google's results on computers. Browser only. */
const measureText: Measure = (text, size) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return 0;
  context.font = `${size}px Arial, "Liberation Sans", Helvetica, sans-serif`;
  return context.measureText(text).width;
};

/** Counts nothing, so that the page is the same on the server and in the first moment of the browser. */
const measureNothing: Measure = () => 0;

/** Gives the function that measures text, once the browser is ready. */
export const useMeasure = (): Measure =>
  useHydrated() ? measureText : measureNothing;
