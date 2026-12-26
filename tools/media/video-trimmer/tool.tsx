"use client";

import { useMemo, useState } from "react";
import { Scissors } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";

import { writeTime } from "../_kit/clock";
import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import { pickLargeTarget } from "../_kit/save-target";
import { SingleMedia } from "../_kit/single-media";
import { snapBack } from "../_kit/snap";
import { FilmStrip, Timeline } from "../_kit/timeline";
import { TrimControls } from "../_kit/trim-controls";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFileUrl } from "../_kit/use-file-url";
import { useJob } from "../_kit/use-job";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";
import { homeKind } from "../_kit/video-formats";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

type Way = "fast" | "exact";

const WAYS = [
  { value: "fast", label: "Fast" },
  { value: "exact", label: "Exact" },
] as const satisfies readonly { value: Way; label: string }[];

/** Pictures in the strip. */
const SHOTS = 12;

/** The editor for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, info } = entry;
  const { duration } = info;
  const [range, setRange] = useState({ start: 0, end: duration });
  const [way, setWay] = useState<Way>("fast");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [canPlay, setCanPlay] = useState(true);
  const [work, setWork] = useState<JobInput<"convertVideo"> | null>(null);

  const shots = useAutoJob(
    "thumbnails",
    useMemo(() => ({ file, count: SHOTS, height: 80 }), [file]),
  );
  const keys = useAutoJob(
    "keyFrames",
    useMemo(() => ({ file }), [file]),
  );
  const isFast = way === "fast";
  const start =
    isFast && keys.output ? snapBack(keys.output, range.start) : range.start;
  const result = useMemo(() => ({ start, end: range.end }), [start, range.end]);
  const url = useFileUrl(file);
  const player = usePlayer();

  const kind = isFast
    ? homeKind(info.kind)
    : info.kind === "WebM"
      ? "webm"
      : "mp4";
  const stem = `${stemOf(file.name)}-cut`;
  const { run, cancel, read } = useJob("convertVideo");
  // An earlier result counts only as long as nothing was changed.
  const isCurrent =
    work?.trim?.start === result.start &&
    work.trim.end === result.end &&
    work.asIs === isFast &&
    work.quality === quality;
  const { busy, progress, output, error } = read(isCurrent ? work : null);

  /** Cuts the video. */
  const cut = async () => {
    const share = (result.end - result.start) / duration;
    const handle = await pickLargeTarget(file.size * share, `${stem}.${kind}`);
    if (handle === null) return;
    const next = {
      file,
      kind,
      stem,
      quality,
      always: !isFast,
      asIs: isFast,
      trim: result,
      handle,
    };
    setWork(next);
    await run(next);
  };

  return (
    <>
      <video
        {...player.props}
        src={url}
        playsInline
        preload="auto"
        onError={() => setCanPlay(false)}
        onClick={() =>
          player.isPlaying ? player.pause() : player.play([result])
        }
        className={canPlay ? "max-h-112 w-full rounded-lg bg-black" : "hidden"}
      />
      {!canPlay && (
        <p className="text-sm text-muted">
          This browser can&apos;t play this video, but it can still be cut. Use
          the strip and the time fields.
        </p>
      )}
      <Timeline
        duration={duration}
        range={range}
        now={player.now}
        onRange={setRange}
        onSeek={player.seek}
      >
        {shots.output && <FilmStrip pictures={shots.output} />}
      </Timeline>
      <TrimControls
        range={range}
        duration={duration}
        now={player.now}
        isPlaying={player.isPlaying}
        canPlay={canPlay}
        length={result.end - result.start}
        onRange={setRange}
        onSeek={player.seek}
        onPlay={() => player.play([result])}
        onPause={player.pause}
      />
      <div className="space-y-2">
        <OptionBar>
          <SegmentedControl
            label="How to cut"
            options={WAYS}
            value={way}
            onChange={setWay}
          />
          {!isFast && (
            <InlineSelect
              label="Quality"
              value={quality}
              options={VIDEO_QUALITIES}
              onChange={setQuality}
            />
          )}
        </OptionBar>
        <p role="status" className="text-xs text-muted">
          {isFast
            ? range.start - start > 0.05
              ? `Starts at ${writeTime(start, 1)}, ${(range.start - start).toFixed(1)} seconds before your mark. A video can be cut without loss only at certain pictures.`
              : "Starts exactly at your mark. Picture and sound are copied as they are."
            : "Starts and ends at your marks. The picture is written anew, which takes longer."}
        </p>
      </div>
      {busy ? (
        <Progress label="Cutting" progress={progress} onCancel={cancel} />
      ) : (
        <Button
          size="lg"
          disabled={isFast && !keys.output && !keys.error}
          onClick={() => void cut()}
        >
          <Scissors aria-hidden="true" />
          Cut video
        </Button>
      )}
      {error && <StatusLine error={error} />}
      {output && <MadeMediaPanel made={output} />}
    </>
  );
};

/** Video Trimmer: cuts out a part of a video, without loss or to the exact frame. */
const VideoTrimmer = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default VideoTrimmer;
