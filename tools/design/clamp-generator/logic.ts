import { sizeAt, type Fluid } from "../_kit/fluid";

export const PROPERTIES = [
  { value: "font-size", label: "Font size" },
  { value: "padding", label: "Padding" },
  { value: "gap", label: "Gap" },
  { value: "margin-block", label: "Margin" },
  { value: "width", label: "Width" },
] as const;

export type Property = (typeof PROPERTIES)[number]["value"];

export const PRESETS: readonly {
  name: string;
  property: Property;
  minSize: number;
  maxSize: number;
}[] = [
  { name: "Main heading", property: "font-size", minSize: 32, maxSize: 64 },
  { name: "Section heading", property: "font-size", minSize: 24, maxSize: 40 },
  { name: "Body text", property: "font-size", minSize: 16, maxSize: 18 },
  { name: "Page edge", property: "padding", minSize: 16, maxSize: 64 },
  {
    name: "Space between sections",
    property: "margin-block",
    minSize: 48,
    maxSize: 128,
  },
];

/** Screen widths for the table, from a small phone to a large monitor. */
export const SAMPLE_SCREENS = [320, 375, 768, 1024, 1280, 1440, 1920];

/** Chrome, Edge and Firefox zoom in up to 500%. */
const MAX_ZOOM = 5;
/** Safari on a Mac stops at 300%. */
export const SAFARI_ZOOM = 3;

/** Returns how many times larger text can get by zooming in on a screen of a given width. */
export const zoomGain = (
  fluid: Fluid,
  screen: number,
  limit = MAX_ZOOM,
): number => {
  const normal = sizeAt(fluid, screen);
  let best = 1;
  // Zooming makes the page behave like a narrower screen, so fluid text shrinks while it is enlarged.
  for (let zoom = 1; zoom <= limit; zoom += 0.25)
    best = Math.max(best, (zoom * sizeAt(fluid, screen / zoom)) / normal);
  return best;
};

/** Finds the screen width where zooming helps least, and how much it still helps there. */
export const worstZoom = (
  fluid: Fluid,
  limit = MAX_ZOOM,
): { screen: number; gain: number } => {
  let worst = { screen: 320, gain: Infinity };
  for (let screen = 320; screen <= 3840; screen += 20) {
    const gain = zoomGain(fluid, screen, limit);
    if (gain < worst.gain - 1e-9) worst = { screen, gain };
  }
  return worst;
};
