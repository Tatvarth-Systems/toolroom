"use client";

import { useMemo, useState } from "react";
import { Bold, Captions } from "lucide-react";

import { NumberField } from "@/components/ui/number-field";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";
import {
  FONTS,
  HEADLINE,
  type Face,
  type FontName,
} from "@/tools/pdf/_marks/fonts";
import { Toggle } from "@/tools/pdf/_marks/look-fields";

import { readSeconds } from "../_kit/clock";
import {
  CueDrop,
  CueSummary,
  EncodingChoice,
  type CueFile,
} from "../_kit/cue-file";
import { retime } from "../_kit/cues";
import type { CueLook, Overlay } from "../_kit/overlay";
import { OverlayStage } from "../_kit/overlay-stage";
import { SingleMedia } from "../_kit/single-media";
import { useFonts } from "../_kit/use-fonts";
import type { OpenMedia } from "../_kit/use-media";
import { VideoAction } from "../_kit/video-action";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

const FONT_NAMES: readonly { value: FontName; label: string }[] = [
  ...FONTS,
  HEADLINE,
];

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#ffe14d", label: "Yellow" },
  { value: "#000000", label: "Black" },
] as const;

const GROUNDS = [
  { value: "edge", label: "Outline" },
  { value: "plate", label: "Box" },
  { value: "shadow", label: "Shadow" },
  { value: "none", label: "Nothing" },
] as const;

const PLACES = [
  { value: "bottom", label: "Bottom" },
  { value: "top", label: "Top" },
] as const;

const START: CueLook = {
  font: "sans",
  bold: true,
  color: "#ffffff",
  ground: "edge",
  size: 6,
  place: "bottom",
  space: 6,
};

/** Faces that the usual look needs, also for italics in a file. */
const START_FACES: readonly Face[] = [
  { font: "sans", bold: true },
  { font: "sans", bold: true, italic: true },
];

/** Chooses the look of the subtitles and writes them into one video. */
const Editor = ({
  entry,
  file,
  look,
  onLook,
}: {
  entry: OpenMedia;
  file: CueFile;
  look: CueLook;
  onLook: (change: Partial<CueLook>) => void;
}) => {
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [delay, setDelay] = useState("0");
  const shift = readSeconds(delay, -36_000, 36_000);
  const { duration } = entry.info;
  const cues = useMemo(
    () =>
      retime(file.read?.cues ?? [], { factor: 1, shift: shift ?? 0 }).filter(
        ({ start, end }) => start < duration && end > start,
      ),
    [file, shift, duration],
  );
  const overlay = useMemo(
    (): Overlay => ({ kind: "cues", cues, look }),
    [cues, look],
  );
  const moments = useMemo(() => cues.map(({ start }) => start), [cues]);
  const missing = (file.read?.cues.length ?? 0) - cues.length;

  return (
    <>
      <OverlayStage entry={entry} overlay={overlay} moments={moments} />
      {missing > 0 && (
        <p className="text-sm text-warning">
          {cues.length
            ? `${pluralize(missing, "subtitle")} outside of this video can't be seen.`
            : "None of the subtitles lies inside of this video. Do they belong to another one?"}
        </p>
      )}
      <OptionBar>
        <InlineSelect
          label="Font"
          value={look.font}
          options={FONT_NAMES}
          onChange={(font) => onLook({ font })}
        />
        {look.font !== HEADLINE.value && (
          <Toggle
            label="Bold"
            isOn={look.bold}
            onChange={(bold) => onLook({ bold })}
          >
            <Bold aria-hidden="true" />
          </Toggle>
        )}
        <ColorChoice
          label="Color"
          value={look.color}
          colors={COLORS}
          onChange={(color) => onLook({ color })}
        />
        <InlineSelect
          label="Behind the text"
          value={look.ground}
          options={GROUNDS}
          onChange={(ground) => onLook({ ground })}
        />
        <InlineSelect
          label="Position"
          value={look.place}
          options={PLACES}
          onChange={(place) => onLook({ place })}
        />
      </OptionBar>
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <Slider
          label="Text size"
          unit="%"
          min={3}
          max={15}
          step={0.5}
          value={look.size}
          onChange={(size) => onLook({ size })}
        />
        <Slider
          label="Distance to the edge"
          unit="%"
          min={0}
          max={45}
          value={look.space}
          onChange={(space) => onLook({ space })}
        />
      </div>
      <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
        <NumberField
          label="Show later by"
          suffix="seconds"
          allowNegative
          value={delay}
          onChange={setDelay}
          className="w-44"
          hint="Below zero shows them earlier."
          error={shift === undefined ? "Write a number such as 1.5" : undefined}
        />
        <div className="sm:pt-7">
          <InlineSelect
            label="Quality"
            value={quality}
            options={VIDEO_QUALITIES}
            onChange={setQuality}
          />
        </div>
      </div>
      <VideoAction
        entry={entry}
        change={{ quality, always: true, overlay }}
        suffix="subtitled"
        label="Add subtitles"
        busyLabel="Writing subtitles into the video"
        icon={Captions}
        disabled={!cues.length || shift === undefined}
      />
    </>
  );
};

/** Add Subtitles to Video: writes subtitles into the picture. */
const AddSubtitlesToVideo = () => {
  const [file, setFile] = useState<CueFile>();
  const [look, setLook] = useState(START);
  useFonts(START_FACES);
  return (
    <SingleMedia need="picture">
      {(entry) => (
        <>
          {file && (
            <>
              <CueSummary file={file} />
              <EncodingChoice file={file} onChange={setFile} />
              <Editor
                entry={entry}
                file={file}
                look={look}
                onLook={(change) => setLook((all) => ({ ...all, ...change }))}
              />
            </>
          )}
          <CueDrop
            isEmpty={!file}
            title={file ? undefined : "Now drop the subtitles for this video"}
            onFiles={([next]) => setFile(next)}
          />
        </>
      )}
    </SingleMedia>
  );
};

export default AddSubtitlesToVideo;
