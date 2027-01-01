import { optimize } from "svgo/browser";

import { resizeSvg, svgSize, withNamespaces } from "../_kit/svg";
import { inspectSvg, type Settings } from "./options";

export type Outcome =
  { value: string; error?: undefined } | { value?: undefined; error: string };

/** Describes a problem that the reader ran into. */
const explain = (problem: unknown): string => {
  const { reason, line, column } = problem as {
    reason?: string;
    line?: number;
    column?: number;
  };
  return reason && line
    ? `Line ${line}, column ${column}: ${reason.replace(/\.$/, "")}.`
    : "This SVG couldn't be read.";
};

/** Steps that delete hidden or empty parts, which a page may still use through their id. */
const KEEP_PARTS = {
  cleanupIds: false,
  inlineStyles: false,
  removeHiddenElems: false,
  removeUselessDefs: false,
  removeEmptyContainers: false,
  removeEmptyText: false,
} as const;

/** Makes an SVG smaller without changing how it looks. */
export const optimizeSvg = (svg: string, settings: Settings): Outcome => {
  const size = svgSize(svg);
  if (!size)
    return { error: "This isn't SVG code. It should start with <svg." };
  try {
    // Only a viewBox lets the drawing scale once width and height are gone.
    const complete = settings.dropSize
      ? resizeSvg(svg, size)
      : withNamespaces(svg);
    const { data } = optimize(complete, {
      multipass: true,
      floatPrecision: settings.precision,
      js2svg: { pretty: settings.pretty, indent: 2 },
      plugins: [
        {
          name: "preset-default",
          params: {
            overrides:
              settings.keepIds || inspectSvg(svg).symbols > 0 ? KEEP_PARTS : {},
          },
        },
        ...(settings.keepTitle ? [] : (["removeTitle"] as const)),
        ...(settings.removeScripts ? (["removeScripts"] as const) : []),
        ...(settings.dropSize ? (["removeDimensions"] as const) : []),
      ],
    });
    return data
      ? { value: data }
      : {
          error:
            "Nothing visible is left of this SVG. Its end may be missing, or it is hidden as a whole.",
        };
  } catch (problem) {
    return { error: explain(problem) };
  }
};
