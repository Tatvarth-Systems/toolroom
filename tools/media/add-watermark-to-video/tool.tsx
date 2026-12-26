"use client";

import { useMemo, useState } from "react";
import { Stamp } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import {
  useWatermark,
  WatermarkContent,
  WatermarkLook,
  type WatermarkState,
} from "@/tools/image/_kit/watermark-settings";
import type { Face } from "@/tools/pdf/_marks/fonts";

import type { Overlay } from "../_kit/overlay";
import { OverlayStage } from "../_kit/overlay-stage";
import { SingleMedia } from "../_kit/single-media";
import { TimeField } from "../_kit/time-field";
import { useFonts } from "../_kit/use-fonts";
import type { OpenMedia } from "../_kit/use-media";
import { VideoAction } from "../_kit/video-action";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

const PACES = [
  { value: "0", label: "Stays in one place" },
  { value: "5", label: "New corner every 5 s" },
  { value: "15", label: "New corner every 15 s" },
  { value: "60", label: "New corner every minute" },
] as const;

/** The face that is chosen at first. */
const START_FACES: readonly Face[] = [{ font: "sans", bold: true }];

/** Puts a mark on one video. */
const Editor = ({
  entry,
  state,
}: {
  entry: OpenMedia;
  state: WatermarkState;
}) => {
  const { duration } = entry.info;
  const { watermark } = state;
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [pace, setPace] = useState<(typeof PACES)[number]["value"]>("0");
  const [isPartly, setIsPartly] = useState(false);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(duration);
  const isWrong = isPartly && (end <= start || start >= duration);
  const overlay = useMemo(
    (): Overlay | undefined =>
      watermark && {
        kind: "mark",
        watermark,
        ...(isPartly && { range: { start, end } }),
        ...(Number(pace) > 0 && { wander: Number(pace) }),
      },
    [watermark, isPartly, start, end, pace],
  );

  return (
    <>
      <OverlayStage entry={entry} overlay={overlay} />
      <WatermarkContent state={state} />
      <WatermarkLook state={state} />
      <OptionBar>
        {state.spread === "once" && (
          <InlineSelect
            label="Movement"
            value={pace}
            options={PACES}
            onChange={setPace}
          />
        )}
        <Checkbox
          label="Only for a part of the video"
          checked={isPartly}
          onChange={(event) => setIsPartly(event.target.checked)}
        />
        <InlineSelect
          label="Quality"
          value={quality}
          options={VIDEO_QUALITIES}
          onChange={setQuality}
        />
      </OptionBar>
      {isPartly && (
        <div className="flex flex-wrap gap-3">
          <TimeField label="From" value={start} onChange={setStart} />
          <TimeField label="Until" value={end} onChange={setEnd} />
        </div>
      )}
      {isWrong && (
        <StatusLine error="The end has to come after the start, and both have to lie inside of the video." />
      )}
      {state.hint && <p className="text-sm text-muted">{state.hint}</p>}
      <VideoAction
        entry={entry}
        change={{ quality, always: true, overlay }}
        suffix="watermark"
        label="Add watermark"
        busyLabel="Adding the watermark"
        icon={Stamp}
        disabled={!overlay || isWrong}
      />
    </>
  );
};

/** Add Watermark to Video: puts a text or a logo on every picture of a video. */
const AddWatermarkToVideo = () => {
  const state = useWatermark();
  useFonts(START_FACES);
  return (
    <SingleMedia need="picture">
      {(entry) => <Editor entry={entry} state={state} />}
    </SingleMedia>
  );
};

export default AddWatermarkToVideo;
