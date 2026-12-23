"use client";

import { useState } from "react";
import { Type } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";
import { cssFont } from "@/tools/pdf/_marks/fonts";
import { useFaces } from "@/tools/pdf/_marks/use-faces";

import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import { MarkEditor } from "../_kit/mark-editor";
import { MarkActions, MarkFields } from "../_kit/mark-fields";
import type { Mark, TextMark } from "../_kit/marks";
import { makeSampleFile } from "../_kit/sample";
import { SaveOne } from "../_kit/save-one";
import { SinglePicture } from "../_kit/single-picture";
import {
  makeMark,
  MARK_STYLE,
  useMarks,
  type MarkStyle,
} from "../_kit/use-marks";
import type { OpenPicture } from "../_kit/use-pictures";
import { fitText, LINE } from "./logic";

/** The look everyone knows: white, heavy letters with a black edge. */
const STYLE: MarkStyle = {
  ...MARK_STYLE,
  colors: { ...MARK_STYLE.colors, text: "#ffffff" },
  letters: 9,
  font: "anton",
  align: "center",
  groundColor: "#000000",
};

const PLACES = [
  { value: "on", label: "On the picture" },
  { value: "above", label: "White bar on top" },
] as const;

/** Usual height of the bar, in percent of the width. */
const FIRST_BAR = 20;

/** Numbers of the two captions among the marks; other texts come after them. */
const CAPTIONS = { top: 1, bottom: 2 } as const;
type Caption = keyof typeof CAPTIONS;

let ruler: CanvasRenderingContext2D | null | undefined;

/** Measures a line with letters of one pixel. */
const measureLine = (
  line: string,
  { font, bold }: Pick<TextMark, "font" | "bold">,
): number => {
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return line.length / 2;
  ruler.font = cssFont({ font, bold }, 100);
  return ruler.measureText(line).width / 100;
};

/** Puts captions on one opened picture. */
const Meme = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const state = useMarks({ size, style: STYLE });
  /** Height of the bar in percent of the width, as long as there is no top text to keep it. */
  const [emptyBar, setEmptyBar] = useState<number>();
  const [isLoud, setIsLoud] = useState(true);
  const [format, setFormat] = useState<FormatChoice>("same");
  const [saved, setSaved] = useState<readonly Mark[]>(state.marks);
  useLeaveWarning(state.marks !== saved);
  // The letters are measured while typing, so their font has to be there early.
  useFaces([{ font: "anton" }, { font: "sans", bold: true }]);

  /** Finds a caption among the marks. */
  const find = (which: Caption) =>
    state.marks.find(
      (mark): mark is TextMark =>
        mark.kind === "text" && mark.id === CAPTIONS[which],
    );

  /** Turns a share of the width into pixels. */
  const heightOf = (share: number) => Math.round((size.width * share) / 100);

  // The top text keeps the bar, so that undo brings back both together.
  const top = find("top");
  const share = top ? top.bar : emptyBar;
  const bar =
    share === undefined
      ? undefined
      : { height: heightOf(share), color: "#ffffff" };

  /** Tells where a caption lies as long as nobody moves it. */
  const homeOf = (
    mark: Pick<TextMark, "text" | "size" | "bar">,
    which: Caption,
  ): number => {
    if (mark.bar !== undefined) return -heightOf(mark.bar) / 2;
    const half = (mark.text.split("\n").length * mark.size * LINE) / 2;
    const gap = size.height * 0.02;
    return which === "top" ? gap + half : size.height - gap - half;
  };

  /** Writes a caption as large as its place allows. */
  const write = (
    which: Caption,
    raw: string,
    {
      loud = isLoud,
      onBar = which === "top" ? share : undefined,
      isFresh = false,
      group = `write ${which}`,
    }: {
      loud?: boolean;
      /** Height of the bar the caption is on, or null for none. */
      onBar?: number | null;
      /** Puts the caption back to its usual place and look. */
      isFresh?: boolean;
      /** Changes of one group are undone together. */
      group?: string;
    } = {},
  ) => {
    const known = isFresh ? undefined : find(which);
    const height = onBar == null ? undefined : heightOf(onBar);
    const mark =
      known ??
      ({
        ...makeMark(
          "text",
          { x: size.width / 2, y: 0 },
          CAPTIONS[which],
          size,
          STYLE,
        ),
        ...(height !== undefined && {
          font: "sans",
          color: "#111827",
          ground: "none",
        }),
      } as TextMark);
    const fitted = {
      ...fitText(
        loud && height === undefined ? raw.toUpperCase() : raw,
        height === undefined
          ? {
              width: size.width * 0.94,
              height: size.height * 0.28,
              largest: Math.min(size.width * 0.13, size.height * 0.16),
            }
          : {
              width: size.width * 0.94,
              height: height * 0.86,
              largest: Math.min(height * 0.42, size.width * 0.075),
            },
        (line) => measureLine(line, mark),
      ),
      bar: onBar ?? undefined,
    };
    // A caption that was moved stays where it is.
    const isMoved = known && known.y !== homeOf(known, which);
    state.put(
      {
        ...mark,
        ...fitted,
        raw,
        y: isMoved ? known.y : homeOf(fitted, which),
      },
      group,
    );
  };

  /** Moves the top caption onto the bar or back. */
  const setPlace = (place: "on" | "above") => {
    const next = place === "above" ? FIRST_BAR : undefined;
    setEmptyBar(next);
    if (top)
      write("top", top.raw ?? top.text, {
        onBar: next ?? null,
        isFresh: true,
        group: `place ${place}`,
      });
  };

  /** Changes the height of the bar. */
  const setBar = (next: number) => {
    setEmptyBar(next);
    if (top) write("top", top.raw ?? top.text, { onBar: next, group: "bar" });
  };

  if (!look.preview) return null;
  const { selected } = state;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {(["top", "bottom"] as const).map((which) => (
          <TextField
            key={which}
            label={which === "top" ? "Top text" : "Bottom text"}
            rows={2}
            placeholder={
              which === "top" ? "When it works" : "and nobody knows why"
            }
            value={find(which)?.raw ?? ""}
            onChange={(raw) => write(which, raw)}
          />
        ))}
      </div>
      <OptionBar>
        <SegmentedControl
          label="Place of the top text"
          value={bar ? "above" : "on"}
          options={PLACES}
          onChange={setPlace}
        />
        <Checkbox
          label="Capital letters"
          checked={isLoud}
          onChange={(event) => {
            const loud = event.target.checked;
            setIsLoud(loud);
            for (const which of ["top", "bottom"] as const) {
              const raw = find(which)?.raw;
              if (raw) write(which, raw, { loud });
            }
          }}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const mark = state.make("text", {
              x: size.width / 2,
              y: size.height * (0.4 + ((state.marks.length * 0.12) % 0.4)),
            });
            // The first numbers are kept for the captions.
            state.add({ ...mark, id: Math.max(3, mark.id) });
          }}
        >
          <Type aria-hidden="true" />
          Add another text
        </Button>
        <MarkActions state={state} size={size} />
      </OptionBar>
      {share !== undefined && (
        <div className="max-w-sm">
          <Slider
            label="Height of the bar"
            unit="%"
            min={8}
            max={60}
            value={share}
            onChange={setBar}
          />
        </div>
      )}
      <MarkEditor
        picture={look.preview}
        size={size}
        state={state}
        dress={{ bar }}
      />
      <p className="text-sm text-muted">
        Drag a text to move it, and its dot to resize it. Click it for more
        settings.
      </p>
      <MarkFields
        state={state}
        size={size}
        isCaption={
          selected?.id === CAPTIONS.top || selected?.id === CAPTIONS.bottom
        }
      />
      <SaveOne
        picture={picture}
        recipe={{
          dress: { bar, marks: state.marks },
          format,
          quality: fineQuality(format, look.format),
        }}
        suffix="meme"
        onClear={clear}
        onSaved={() => setSaved(state.marks)}
      >
        <FormatSelect value={format} onChange={setFormat} />
      </SaveOne>
    </div>
  );
};

/** Meme Generator: puts captions on a picture or on a bar above it. */
const MemeGenerator = () => (
  <SinglePicture
    title="Drop the picture for your meme"
    makeSample={makeSampleFile}
  >
    {(picture, clear) => (
      <Meme key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default MemeGenerator;
