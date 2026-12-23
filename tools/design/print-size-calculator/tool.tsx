"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { readNumber } from "@/lib/money";
import { FileDrop } from "@/tools/data/_table/file-drop";

import {
  DISTANCES,
  inMm,
  judge,
  layPaper,
  neededPpi,
  PAPERS,
  pixelsFor,
  placeOn,
  sizeAtPpi,
  UNITS,
  withBleed,
  writeSize,
  type Size,
  type Unit,
  type Verdict,
} from "./logic";

const MODES = [
  { value: "fill", label: "Fill the paper" },
  { value: "fit", label: "Show everything" },
] as const;

const PAPER_OPTIONS = [
  ...PAPERS.map(({ value, label }) => ({ value, label })),
  { value: "own", label: "Own size" },
];

const DISTANCE_OPTIONS = DISTANCES.map(({ value, label }) => ({
  value: String(value),
  label,
}));

const VERDICTS: Record<Verdict, { title: string; text: string }> = {
  sharp: {
    title: "Sharp",
    text: "From this distance, the eye can't see any more detail.",
  },
  good: {
    title: "Good",
    text: "Below the ideal, but fine for most pictures. Small text may look a little soft.",
  },
  soft: {
    title: "Soft",
    text: "Fine details will look blurred. Print smaller, or use a larger file.",
  },
  coarse: {
    title: "Too few pixels",
    text: "Edges will look jagged or blurred. Choose a smaller print or a larger file.",
  },
};

const PIXELS = { min: 1, max: 100_000, integer: true };

/** Writes a size in pixels. */
const pixelText = ({ width, height }: Size): string =>
  `${width.toLocaleString("en-US")} × ${height.toLocaleString("en-US")}px`;

/** Draws the paper with the picture on it. Parts that are cut off are pale. */
const PaperDrawing = ({ paper, picture }: { paper: Size; picture: Size }) => {
  const wide = Math.max(paper.width, picture.width);
  const tall = Math.max(paper.height, picture.height);
  const scale = Math.min(300 / wide, 260 / tall);
  /** Returns the place of a rectangle in the middle of the drawing. */
  const box = ({ width, height }: Size) => ({
    x: ((wide - width) * scale) / 2,
    y: ((tall - height) * scale) / 2,
    width: width * scale,
    height: height * scale,
  });
  const shown = {
    width: Math.min(paper.width, picture.width),
    height: Math.min(paper.height, picture.height),
  };
  return (
    <svg
      viewBox={`-2 -2 ${wide * scale + 4} ${tall * scale + 4}`}
      width={wide * scale + 4}
      height={tall * scale + 4}
      className="mx-auto block h-auto max-w-full"
      role="img"
      aria-label="The picture on the paper"
    >
      <rect {...box(picture)} className="fill-sky-300 opacity-35" />
      <rect {...box(paper)} className="fill-white stroke-border-strong" />
      <rect {...box(shown)} className="fill-sky-300" />
      <rect
        {...box(paper)}
        className="fill-none stroke-accent"
        strokeWidth={3}
      />
    </svg>
  );
};

/** Tells how sharp a picture will be on paper and how large it can be printed. */
const PrintSizeCalculator = () => {
  const [texts, setTexts] = useState({ width: "4032", height: "3024" });
  const [file, setFile] = useState("");
  const [failed, setFailed] = useState(false);
  const [paperName, setPaperName] = useState("a4");
  const [own, setOwn] = useState({ width: "30", height: "40" });
  const [turned, setTurned] = useState(false);
  const [unit, setUnit] = useState<Unit>("cm");
  const [mode, setMode] = useState<"fill" | "fit">("fill");
  const [distance, setDistance] = useState("30");
  const [bleedText, setBleedText] = useState("0");

  const width = readNumber(texts.width, PIXELS);
  const height = readNumber(texts.height, PIXELS);
  const pixels: Size | undefined =
    width.value !== undefined && height.value !== undefined
      ? { width: width.value, height: height.value }
      : undefined;
  const limits = { exclusiveMin: true, max: 100_000 };
  const ownWidth = readNumber(own.width, limits);
  const ownHeight = readNumber(own.height, limits);
  const bleed = readNumber(bleedText, { max: 50 });
  const isOwn = paperName === "own";
  const sheet: Size | undefined = !isOwn
    ? PAPERS.find(({ value }) => value === paperName)
    : ownWidth.value !== undefined && ownHeight.value !== undefined
      ? {
          width: ownWidth.value * inMm(unit),
          height: ownHeight.value * inMm(unit),
        }
      : undefined;
  const paper =
    sheet &&
    withBleed(
      pixels ? layPaper(sheet, pixels, turned) : sheet,
      bleed.value ?? 0,
    );
  const print = pixels && paper && placeOn(pixels, paper, mode);
  const away = Number(distance);
  const verdict = print && VERDICTS[judge(print.ppi, away)];

  /** Reads the size of a picture on the device. */
  const measure = async (picture: File) => {
    try {
      const bitmap = await createImageBitmap(picture);
      setTexts({ width: String(bitmap.width), height: String(bitmap.height) });
      bitmap.close();
      setFile(picture.name);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  /** Switches the unit and converts the own size along with it. */
  const switchUnit = (next: Unit) => {
    /** Converts one side, or leaves it when it isn't a number. */
    const convert = (text: string, value?: number) =>
      value === undefined
        ? text
        : String(Number(((value * inMm(unit)) / inMm(next)).toFixed(2)));
    setOwn({
      width: convert(own.width, ownWidth.value),
      height: convert(own.height, ownHeight.value),
    });
    setUnit(next);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-5">
            {(["width", "height"] as const).map((side) => (
              <NumberField
                key={side}
                label={side === "width" ? "Picture width" : "Picture height"}
                suffix="px"
                value={texts[side]}
                onChange={(text) => {
                  setTexts({ ...texts, [side]: text });
                  setFile("");
                  setFailed(false);
                }}
                error={(side === "width" ? width : height).error}
              />
            ))}
          </div>
          <p role="status" className="text-sm text-muted">
            {pixels &&
              `${((pixels.width * pixels.height) / 1e6).toFixed(1)} megapixels${file && `, read from ${file}`}`}
          </p>
        </div>
        <div className="space-y-2">
          <FileDrop
            accept="image/*"
            onFiles={([picture]) => void measure(picture)}
            title="Or drop a picture to read its size"
            hint="It stays on this device."
            className="gap-2 py-4"
          />
          {failed && (
            <p role="alert" className="text-sm text-danger">
              This file couldn&apos;t be opened as a picture.
            </p>
          )}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Paper"
          options={PAPER_OPTIONS}
          value={paperName}
          onChange={setPaperName}
        />
        <SelectField
          label="Seen from"
          options={DISTANCE_OPTIONS}
          value={distance}
          onChange={setDistance}
        />
        {isOwn &&
          (["width", "height"] as const).map((side) => (
            <NumberField
              key={side}
              label={side === "width" ? "One side" : "Other side"}
              suffix={unit}
              value={own[side]}
              onChange={(text) => setOwn({ ...own, [side]: text })}
              error={(side === "width" ? ownWidth : ownHeight).error}
            />
          ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <SegmentedControl
          label="Picture on the paper"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        <Button variant="secondary" onClick={() => setTurned(!turned)}>
          <RotateCw aria-hidden="true" />
          Turn the paper
        </Button>
        <SegmentedControl
          label="Unit"
          options={UNITS}
          value={unit}
          onChange={switchUnit}
        />
        <NumberField
          label="Bleed on each side"
          suffix="mm"
          value={bleedText}
          onChange={setBleedText}
          error={bleed.error}
          className="w-36"
        />
      </div>
      {pixels && paper && print && verdict ? (
        <>
          <div className="grid items-center gap-6 rounded-card border border-border-strong p-5 sm:grid-cols-2">
            <PaperDrawing paper={paper} picture={print.picture} />
            <div role="status" className="space-y-2 text-sm">
              <p className="font-display text-3xl font-semibold">
                {verdict.title}
              </p>
              <p>{verdict.text}</p>
              <p className="text-muted">
                {`${Math.round(print.ppi)} pixels per inch on ${writeSize(paper, unit)}. From this distance, about ${Math.round(neededPpi(away))} are enough.`}
              </p>
              <p className="text-muted">
                {mode === "fill"
                  ? print.cut >= 0.1
                    ? `${print.cut}% of the picture falls off the edge.`
                    : "Nothing is cut off."
                  : `The picture itself measures ${writeSize(print.picture, unit)}. The rest stays white.`}
              </p>
            </div>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm tabular-nums">
                <caption className="border-b border-border bg-surface-muted px-3 py-2 text-left font-medium">
                  Largest sharp print of this picture
                </caption>
                <tbody className="divide-y divide-border">
                  {DISTANCES.map(({ value, label }) => (
                    <tr key={value}>
                      <th
                        scope="row"
                        className="px-3 py-2 text-left font-normal text-muted"
                      >
                        {label}
                      </th>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        {writeSize(sizeAtPpi(pixels, neededPpi(value)), unit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm tabular-nums">
                <caption className="border-b border-border bg-surface-muted px-3 py-2 text-left font-medium">
                  Pixels this paper needs
                </caption>
                <tbody className="divide-y divide-border">
                  {[300, 240, 200, 150, 100].map((ppi) => (
                    <tr key={ppi}>
                      <th
                        scope="row"
                        className="px-3 py-2 text-left font-normal text-muted"
                      >
                        {ppi} per inch
                      </th>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        {pixelText(pixelsFor(paper, ppi))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <p role="status" className="text-sm text-muted">
          Enter the size of the picture and the paper to see the result.
        </p>
      )}
    </div>
  );
};

export default PrintSizeCalculator;
