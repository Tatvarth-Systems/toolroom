"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { PageGrid } from "@/tools/pdf/_kit/page-grid";
import { makeSamplePictures } from "@/tools/pdf/images-to-pdf/sample";

import { FormatSelect } from "../_kit/format-options";
import { fineQuality, stemOf, type FormatChoice } from "../_kit/formats";
import type { GifLook } from "../_kit/gif-frames";
import { planShots } from "../_kit/gif-plan";
import { runJob } from "../_kit/run-job";
import { SaveWork } from "../_kit/save-work";
import { SinglePicture } from "../_kit/single-picture";
import { useJob } from "../_kit/use-job";
import type { OpenPicture } from "../_kit/use-pictures";
import { readWhole } from "../_kit/whole-number";
import { everyNth, nameFrame, suggestColumns } from "./logic";

const STEPS = [
  { value: "1", label: "All frames" },
  { value: "2", label: "Every 2nd" },
  { value: "3", label: "Every 3rd" },
  { value: "5", label: "Every 5th" },
  { value: "10", label: "Every 10th" },
  { value: "own", label: "Own choice" },
] as const;

const KINDS = [
  { value: "files", label: "Single pictures" },
  { value: "sheet", label: "All on one sheet" },
] as const;

/** Makes a short GIF to try the tool with. */
const makeSampleGif = async (): Promise<File> => {
  const sources = (await makeSamplePictures()).map((file) => ({ file }));
  const { data } = await runJob("gif", {
    sources,
    size: { width: 480, height: 360 },
    fit: "contain",
    background: "#ffffff",
    colors: 128,
    shots: planShots(sources.length, {
      delay: 400,
      hold: 0,
      isBounce: true,
      isReversed: false,
    }),
    plays: 0,
  });
  return new File([data], "sample.gif", { type: "image/gif" });
};

/** Lists the frames of an opened GIF and saves the chosen ones. */
const Frames = ({
  picture,
  gif,
  clear,
}: {
  picture: OpenPicture;
  gif: GifLook;
  clear: () => void;
}) => {
  const count = gif.frames.length;
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(gif.frames.map((_, index) => String(index))),
  );
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("files");
  const [typed, setTyped] = useState("");
  const [format, setFormat] = useState<FormatChoice>("png");

  const picks = [...selected].map(Number).sort((a, b) => a - b);
  // The list always says what is chosen, however it was chosen.
  const step =
    STEPS.find(
      ({ value }) =>
        value !== "own" &&
        everyNth(count, Number(value)).join() === picks.join(),
    )?.value ?? "own";
  const usual = suggestColumns(Math.max(1, picks.length), gif);
  const columns = readWhole(typed || String(usual), 1, 100);
  const seconds = gif.frames.reduce((sum, { delay }) => sum + delay, 0) / 1000;
  const stem = stemOf(picture.file.name);

  /** Saves the chosen frames. */
  const run = async () => {
    const made = await runJob("gifSave", {
      file: picture.file,
      picks,
      recipe: { format, quality: fineQuality(format, "GIF") },
      columns: kind === "sheet" ? columns.value : undefined,
    });
    return made.map((file, index) => ({
      ...file,
      name: `${kind === "sheet" ? `${stem}-sheet` : nameFrame(stem, picks[index], count)}.${file.format}`,
    }));
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted tabular-nums">
        {gif.width} × {gif.height} pixels, {count}{" "}
        {count === 1 ? "frame" : "frames"}, {Math.round(seconds * 100) / 100} s,{" "}
        {gif.plays === 0
          ? "plays forever"
          : gif.plays === 1
            ? "plays once"
            : `plays ${gif.plays} times`}
      </p>
      <OptionBar>
        <InlineSelect
          label="Choose"
          value={step}
          options={STEPS}
          onChange={(next) =>
            next !== "own" &&
            setSelected(new Set(everyNth(count, Number(next)).map(String)))
          }
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => setSelected(new Set())}
        >
          Choose none
        </Button>
        <span role="status" className="text-sm text-muted tabular-nums">
          {selected.size} of {count} chosen
        </span>
      </OptionBar>
      <PageGrid
        items={gif.frames.map(({ thumb, delay }, index) => ({
          key: String(index),
          picture: thumb,
          label: `${index + 1} · ${delay / 1000} s`,
        }))}
        selected={selected}
        onSelect={setSelected}
        label="Frames of the GIF"
      />
      <p className="text-sm text-muted">
        Click frames to choose them. With Shift you choose all up to the last
        one.
      </p>
      <OptionBar>
        <SegmentedControl
          label="How to save"
          value={kind}
          options={KINDS}
          onChange={setKind}
        />
        <FormatSelect value={format} onChange={setFormat} without={["same"]} />
      </OptionBar>
      {kind === "sheet" && (
        <NumberField
          label="Frames in each row"
          className="max-w-48"
          placeholder={String(usual)}
          value={typed}
          error={columns.error}
          onChange={setTyped}
        />
      )}
      <SaveWork
        work={JSON.stringify([picks, kind, columns.value, format])}
        run={
          picks.length > 0 && (kind === "files" || columns.value)
            ? run
            : undefined
        }
        zipName={`${stem}-frames.zip`}
        onClear={clear}
        clearLabel="Another GIF"
      />
    </div>
  );
};

/** Reads the frames of one file, or says that it isn't a GIF. */
const Reader = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const isGif = picture.look.format === "GIF";
  const { output: gif, error } = useJob(
    "gifLook",
    isGif ? { file: picture.file } : undefined,
    String(picture.id),
  );
  if (gif) return <Frames picture={picture} gif={gif} clear={clear} />;
  return (
    <div className="space-y-4">
      {!isGif || error ? (
        <StatusLine
          error={
            error ??
            `${picture.file.name} isn't a GIF. Only GIF files can be taken apart here.`
          }
        />
      ) : (
        <p role="status" className="text-sm text-muted">
          Reading the frames…
        </p>
      )}
      <Button variant="secondary" onClick={clear}>
        Another GIF
      </Button>
    </div>
  );
};

/** GIF Frame Extractor: takes a GIF apart into its pictures. */
const GifFrameExtractor = () => (
  <SinglePicture title="Drop a GIF" preview={64} makeSample={makeSampleGif}>
    {(picture, clear) => (
      <Reader key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default GifFrameExtractor;
