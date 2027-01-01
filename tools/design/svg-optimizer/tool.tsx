"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { round } from "@/lib/color";
import { downloadText } from "@/lib/download";
import { pluralize } from "@/lib/utils";
import { formatBytes } from "@/tools/data/_table/format";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";
import { useAsyncValue } from "@/tools/developer/_kit/use-async-value";

import { CodeOutput } from "../_kit/code-output";
import { CHECKERBOARD } from "../_kit/css";
import { exactSvgUrl, loadSvg } from "../_kit/draw-svg";
import { Slider } from "../_kit/slider";
import { resizeSvg, svgSize, withNamespaces } from "../_kit/svg";
import { SvgInput, useSvgSource } from "../_kit/svg-source";
import { changedShare, DEFAULTS, inspectSvg, type Settings } from "./options";

/** Loads SVGO in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const FORMATS = [
  { value: "svg", label: "SVG" },
  { value: "css", label: "CSS background" },
] as const;

const SWITCHES = [
  ["removeScripts", "Remove scripts"],
  ["keepTitle", "Keep the title for screen readers"],
  ["keepIds", "Keep IDs and classes"],
  ["dropSize", "Drop width and height"],
  ["pretty", "Readable code"],
] as const;

/** Longer side of the pictures that are compared, in pixels. */
const COMPARED = 400;

/** Counts the bytes of a text as a file. */
const bytesOf = (text: string): number => new TextEncoder().encode(text).length;

/** Counts the bytes that travel over the network, where servers compress SVG with gzip. */
const zippedBytes = async (text: string): Promise<number> =>
  (
    await new Response(
      new Blob([text]).stream().pipeThrough(new CompressionStream("gzip")),
    ).arrayBuffer()
  ).byteLength;

/** Draws an SVG and returns its pixels. */
const pixelsOf = async (svg: string, width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.drawImage(
    await loadSvg(resizeSvg(svg, { width, height }), exactSvgUrl),
    0,
    0,
    width,
    height,
  );
  return context.getImageData(0, 0, width, height).data;
};

/** Compares two versions of an SVG by size and by look. */
const compare = async (before: string, after: string) => {
  const [zippedBefore, zippedAfter] = await Promise.all([
    zippedBytes(before),
    zippedBytes(after),
  ]);
  const size = svgSize(before)!;
  const scale = COMPARED / Math.max(size.width, size.height);
  const [width, height] = [size.width, size.height].map((side) =>
    Math.max(1, Math.round(side * scale)),
  );
  const changed = await Promise.all([
    pixelsOf(before, width, height),
    pixelsOf(after, width, height),
  ]).then(
    ([a, b]) => changedShare(a, b),
    () => undefined,
  );
  return { zippedBefore, zippedAfter, changed };
};

/** Says how much the look has changed. */
const lookText = (changed: number | undefined): string => {
  if (changed === undefined)
    return "This browser couldn't draw the picture, so the look isn't compared.";
  if (changed === 0) return "Looks the same: no visible pixel has changed.";
  const percent = round(changed * 100, 2);
  return `${percent < 0.01 ? "Less than 0.01" : percent}% of the pixels look different. Compare the two pictures, and allow more decimals if you mind.`;
};

/** Makes SVG files smaller and checks that they still look the same. */
const SvgOptimizer = () => {
  const { source, svg, name, isSample } = useSvgSource();
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [format, setFormat] = useState<"svg" | "css">("svg");
  const logic = useBrowserModule(loadLogic);
  const input = useDeferredValue(svg);
  const options = useDeferredValue(settings);
  const outcome = useMemo(
    () => logic?.optimizeSvg(input, options),
    [logic, input, options],
  );
  const result = outcome?.value;
  const check = useAsyncValue(
    useMemo(
      () => (result ? () => compare(input, result) : null),
      [input, result],
    ),
  );
  const facts = useMemo(() => inspectSvg(input), [input]);
  const before = bytesOf(input);
  const after = result ? bytesOf(result) : 0;
  const saved = round((1 - after / before) * 100, 1);

  const notes = [
    facts.pictures > 0 &&
      `Contains ${pluralize(facts.pictures, "photo or pixel picture", "photos or pixel pictures")}. These stay as they are and often make up most of the size.`,
    facts.scripts > 0 &&
      (settings.removeScripts
        ? "Contained scripts, which have been removed."
        : "Contains scripts. Remove them unless you know what they do."),
    facts.symbols > 0 &&
      `Contains ${pluralize(facts.symbols, "symbol")}, which a page shows by their IDs. IDs and hidden parts therefore stay, and the pictures here may be empty.`,
    facts.texts > 0 &&
      "Contains real text. It looks different on devices without its font, unless you turn it into paths in your drawing program.",
    facts.links > 0 &&
      "Loads something from another address. That won't work when the file is used as an image.",
  ].filter((note) => note !== false);

  return (
    <div className="space-y-6">
      <SvgInput source={source} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider
          label="Decimals to keep"
          min={0}
          max={6}
          value={settings.precision}
          onChange={(precision) => setSettings({ ...settings, precision })}
        />
        <div className="grid gap-2.5">
          {SWITCHES.map(([key, label]) => (
            <Checkbox
              key={key}
              label={label}
              checked={settings[key]}
              onChange={(event) =>
                setSettings({ ...settings, [key]: event.target.checked })
              }
            />
          ))}
        </div>
      </div>
      {outcome?.error !== undefined && (
        <p role="alert" className="text-sm text-danger">
          {outcome.error}
        </p>
      )}
      {!logic && <p className="text-sm text-muted">Loading the optimizer…</p>}
      {result && (
        <>
          <div
            role="status"
            className="space-y-1 rounded-lg border border-border bg-surface-muted p-5"
          >
            <p className="font-display text-3xl font-semibold tabular-nums">
              {saved > 0 ? `${saved}% smaller` : "Already as small as it gets"}
            </p>
            <p className="text-sm text-muted">
              {`${formatBytes(before)} before, ${formatBytes(after)} now.`}
              {check &&
                ` Compressed by a web server: ${formatBytes(check.zippedBefore)} before, ${formatBytes(check.zippedAfter)} now.`}
            </p>
            {check && (
              <p className="text-sm text-muted">{lookText(check.changed)}</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              [isSample ? "Sample before" : "Before", withNamespaces(input)],
              ["After", withNamespaces(result)],
            ].map(([label, code]) => (
              <figure key={label} className="space-y-1.5">
                <div
                  className="h-56 rounded-lg border border-border-strong p-3"
                  style={{ background: CHECKERBOARD }}
                >
                  <div
                    role="img"
                    aria-label={label}
                    className="size-full"
                    style={{
                      background: `url("${exactSvgUrl(code)}") center / contain no-repeat`,
                    }}
                  />
                </div>
                <figcaption className="text-sm text-muted">{label}</figcaption>
              </figure>
            ))}
          </div>
          {notes.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
          <SegmentedControl
            label="Code format"
            options={FORMATS}
            value={format}
            onChange={setFormat}
          />
          <CodeOutput
            label={format === "svg" ? "Smaller SVG" : "CSS"}
            code={
              format === "svg"
                ? result
                : `background-image: url("${exactSvgUrl(result)}");`
            }
          >
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                downloadText(result, `${name}.min.svg`, "image/svg+xml")
              }
            >
              <Download aria-hidden="true" />
              SVG
            </Button>
          </CodeOutput>
        </>
      )}
    </div>
  );
};

export default SvgOptimizer;
