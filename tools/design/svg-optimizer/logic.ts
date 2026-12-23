import { optimize } from "svgo/browser";

import { svgSize, withNamespaces } from "../_kit/svg";
import type { Settings } from "./options";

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

/** Makes an SVG smaller without changing how it looks. */
export const optimizeSvg = (svg: string, settings: Settings): Outcome => {
  if (!svgSize(svg))
    return { error: "This isn't SVG code. It should start with <svg." };
  try {
    const { data } = optimize(withNamespaces(svg), {
      multipass: true,
      floatPrecision: settings.precision,
      js2svg: { pretty: settings.pretty, indent: 2 },
      plugins: [
        {
          name: "preset-default",
          params: {
            overrides: settings.keepIds
              ? { cleanupIds: false, inlineStyles: false }
              : {},
          },
        },
        ...(settings.keepTitle ? [] : (["removeTitle"] as const)),
        ...(settings.removeScripts ? (["removeScripts"] as const) : []),
        ...(settings.dropSize ? (["removeDimensions"] as const) : []),
      ],
    });
    return data
      ? { value: data }
      : { error: "This SVG is incomplete. Its end may be missing." };
  } catch (problem) {
    return { error: explain(problem) };
  }
};
