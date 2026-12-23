import { round } from "@/lib/color";

import { px } from "../_kit/css";
import { shade } from "../_kit/shade";

export type Loader =
  | "ring"
  | "comet"
  | "dots"
  | "bars"
  | "pulse"
  | "tile"
  | "line"
  | "placeholder";

export type LoaderSettings = {
  loader: Loader;
  color: string;
  track: string;
  /** Width in pixels. */
  size: number;
  /** Line width in pixels, for the shapes made of lines. */
  weight: number;
  /** Length of one round in seconds. */
  duration: number;
};

export const LOADERS = [
  { value: "ring", label: "Ring" },
  { value: "comet", label: "Comet" },
  { value: "dots", label: "Dots" },
  { value: "bars", label: "Bars" },
  { value: "pulse", label: "Pulse" },
  { value: "tile", label: "Tile" },
  { value: "line", label: "Line" },
  { value: "placeholder", label: "Placeholder" },
] as const satisfies readonly { value: Loader; label: string }[];

/** Tells whether the second color shows up in a loader. */
export const hasTrack = (loader: Loader): boolean =>
  ["ring", "line", "placeholder"].includes(loader);

/** Tells whether the main color shows up in a loader. A placeholder only uses the second one and a lighter shade of it. */
export const hasColor = (loader: Loader): boolean => loader !== "placeholder";

/** Tells whether the line width changes a loader. */
export const hasWeight = (loader: Loader): boolean =>
  ["ring", "comet", "line"].includes(loader);

type Parts = {
  /** Declarations of the element. */
  look: readonly string[];
  /** Timing after the duration, e.g. "linear". */
  timing: string;
  frames: string;
};

/** Returns what makes each loader different. */
const partsOf = (settings: LoaderSettings): Parts => {
  const { loader, color, track, size } = settings;
  const weight = Math.min(settings.weight, Math.floor(size / 2));
  const box = [`width: ${px(size)}`, `height: ${px(size)}`];
  switch (loader) {
    case "ring":
      return {
        look: [
          "box-sizing: border-box",
          ...box,
          `border: ${px(weight)} solid ${track}`,
          `border-top-color: ${color}`,
          "border-radius: 50%",
        ],
        timing: "linear",
        frames: "to { transform: rotate(1turn); }",
      };
    case "comet": {
      const hole = `radial-gradient(farthest-side, transparent calc(100% - ${px(weight)}), #000 calc(100% - ${px(weight - 0.5)}))`;
      return {
        look: [
          ...box,
          "border-radius: 50%",
          `background: conic-gradient(transparent 15%, ${color})`,
          `-webkit-mask: ${hole}`,
          `mask: ${hole}`,
        ],
        timing: "linear",
        frames: "to { transform: rotate(1turn); }",
      };
    }
    case "dots":
      return {
        look: [
          `width: ${px(size)}`,
          `height: ${px(size / 2)}`,
          `--dot: radial-gradient(circle closest-side, ${color} 92%, transparent)`,
          "background: var(--dot) 0 50%, var(--dot) 50% 50%, var(--dot) 100% 50%",
          "background-size: 25% 50%",
          "background-repeat: no-repeat",
        ],
        timing: "linear",
        frames: `20% { background-position: 0 0, 50% 50%, 100% 50%; }
  40% { background-position: 0 100%, 50% 0, 100% 50%; }
  60% { background-position: 0 50%, 50% 100%, 100% 0; }
  80% { background-position: 0 50%, 50% 50%, 100% 100%; }`,
      };
    case "bars":
      return {
        look: [
          ...box,
          `--bar: linear-gradient(${color} 0 0)`,
          "background: var(--bar) 0 50%, var(--bar) 50% 50%, var(--bar) 100% 50%",
          "background-size: 20% 50%",
          "background-repeat: no-repeat",
        ],
        timing: "ease-in-out",
        frames: `20% { background-size: 20% 100%, 20% 50%, 20% 50%; }
  40% { background-size: 20% 50%, 20% 100%, 20% 50%; }
  60% { background-size: 20% 50%, 20% 50%, 20% 100%; }
  80% { background-size: 20% 50%, 20% 50%, 20% 50%; }`,
      };
    case "pulse":
      return {
        look: [...box, "border-radius: 50%", `background: ${color}`],
        timing: "ease-out",
        frames: `from { transform: scale(0); opacity: 1; }
  to { transform: scale(1); opacity: 0; }`,
      };
    case "tile":
      return {
        look: [
          ...box,
          `border-radius: ${px(size / 6)}`,
          `background: ${color}`,
        ],
        timing: "ease-in-out",
        frames: `0% { transform: perspective(200px); }
  50% { transform: perspective(200px) rotateX(180deg); }
  100% { transform: perspective(200px) rotateX(180deg) rotateY(180deg); }`,
      };
    case "line":
      return {
        look: [
          `width: ${px(size)}`,
          `height: ${px(weight)}`,
          `border-radius: ${px(weight / 2)}`,
          `background: linear-gradient(${color} 0 0) no-repeat ${track}`,
          "background-size: 40% 100%",
        ],
        timing: "ease-in-out",
        // At these positions a stripe of 40% lies just outside the left and the right end.
        frames: `from { background-position: -67% 0; }
  to { background-position: 167% 0; }`,
      };
    case "placeholder":
      return {
        look: [
          `width: ${px(size)}`,
          `height: ${px(size / 4)}`,
          `border-radius: ${px(size / 24)}`,
          `background: linear-gradient(100deg, ${track} 40%, ${shade(track, 0.07)} 50%, ${track} 60%)`,
          "background-size: 300% 100%",
        ],
        timing: "linear",
        frames: `from { background-position: 100% 0; }
  to { background-position: 0 0; }`,
      };
  }
};

/** Writes the CSS of a loader. The name is used for the class and for the animation. */
export const loaderCss = (
  settings: LoaderSettings,
  name = "loader",
): string => {
  const { look, timing, frames } = partsOf(settings);
  return `.${name} {
${look.map((line) => `  ${line};`).join("\n")}
  animation: ${name}-move ${settings.duration}s ${timing} infinite;
}

@keyframes ${name}-move {
  ${frames}
}

@media (prefers-reduced-motion: reduce) {
  .${name} {
    animation-duration: ${round(settings.duration * 4, 1)}s;
  }
}`;
};

/** The element that belongs to the CSS, with a name that screen readers can say. */
export const LOADER_HTML =
  '<div class="loader" role="status" aria-label="Loading"></div>';
