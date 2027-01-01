"use client";

import { useState } from "react";
import {
  CaretsToAxisDashedHorizontal,
  CaretsToAxisDashedVertical,
  RotateCcw,
  RotateCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import {
  flip,
  turnBy,
  turnedSize,
  UPRIGHT,
  type Turn,
} from "@/tools/image/_kit/size-plan";

import { NoPreview } from "../_kit/no-preview";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { VideoAction } from "../_kit/video-action";
import { homeKind } from "../_kit/video-formats";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

type Way = "anew" | "mark";

const WAYS = [
  { value: "anew", label: "Works everywhere" },
  { value: "mark", label: "No quality loss" },
] as const satisfies readonly { value: Way; label: string }[];

/** The settings for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { info } = entry;
  const stage = useStage(entry);
  const [turn, setTurn] = useState<Turn>(UPRIGHT);
  const [way, setWay] = useState<Way>("anew");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const size = turnedSize(info.video!, turn);
  const ratio = size.width / size.height;
  const isSide = turn.quarters % 2 === 1;
  const isUnchanged = turn.quarters === 0 && !turn.mirror;
  // Only these files have a place for the mark that says how to turn the picture.
  const canMark = ["mp4", "mov"].includes(homeKind(info.kind));
  const isMark = way === "mark" && canMark;

  return (
    <>
      {!stage.canPlay && <NoPreview />}
      <div
        className={
          stage.canPlay
            ? "flex justify-center rounded-lg border border-border bg-surface-muted p-4"
            : "hidden"
        }
      >
        <div
          className="relative overflow-hidden rounded-md bg-black"
          style={{
            aspectRatio: ratio,
            width: `min(100%, calc(50vh * ${ratio}))`,
          }}
        >
          <video
            {...stage.video}
            className="absolute top-1/2 left-1/2 max-w-none"
            style={{
              // On its side, the video is as wide as the box is high.
              width: isSide ? `${100 / ratio}%` : "100%",
              height: isSide ? `${100 * ratio}%` : "100%",
              transform: `translate(-50%, -50%) scaleX(${turn.mirror ? -1 : 1}) rotate(${turn.quarters * 90}deg)`,
            }}
          />
        </div>
      </div>
      {stage.canPlay && (
        <PlayBar player={stage.player} duration={info.duration} />
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setTurn(turnBy(turn, -1))}>
          <RotateCcw aria-hidden="true" />
          Turn left
        </Button>
        <Button variant="secondary" onClick={() => setTurn(turnBy(turn, 1))}>
          <RotateCw aria-hidden="true" />
          Turn right
        </Button>
        <Button
          variant="secondary"
          onClick={() => setTurn(flip(turn, "across"))}
        >
          <CaretsToAxisDashedVertical aria-hidden="true" />
          Mirror
        </Button>
        <Button variant="secondary" onClick={() => setTurn(flip(turn, "down"))}>
          <CaretsToAxisDashedHorizontal aria-hidden="true" />
          Flip top to bottom
        </Button>
      </div>
      <div className="space-y-2">
        <OptionBar>
          {canMark && (
            <SegmentedControl
              label="How to save"
              options={WAYS}
              value={way}
              onChange={setWay}
            />
          )}
          {!isMark && (
            <InlineSelect
              label="Quality"
              value={quality}
              options={VIDEO_QUALITIES}
              onChange={setQuality}
            />
          )}
        </OptionBar>
        <p role="status" className="text-xs text-muted">
          {isMark
            ? "Done in seconds. The file only gets a note that tells players to turn the picture. A few old players ignore it."
            : isUnchanged
              ? "Looks right here, but sideways elsewhere? Save it without turning. The picture is written upright, so that every player shows it like this."
              : "Every frame is written turned, so all players and websites show it like this."}
        </p>
      </div>
      <VideoAction
        entry={entry}
        change={{
          quality,
          always: !isMark,
          asIs: isMark,
          turn: {
            degrees: (turn.quarters * 90) as 0 | 90 | 180 | 270,
            mirror: turn.mirror,
          },
        }}
        suffix="turned"
        label="Save video"
        busyLabel="Turning"
        icon={RotateCw}
        disabled={isMark && isUnchanged}
      />
    </>
  );
};

/** Rotate Video: turns and mirrors videos, by a mark in the file or by writing every frame anew. */
const RotateVideo = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default RotateVideo;
