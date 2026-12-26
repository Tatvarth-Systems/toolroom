"use client";

import { useMemo, useState } from "react";
import { ImagePlay } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";

import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import { NoPreview } from "../_kit/no-preview";
import { SingleMedia } from "../_kit/single-media";
import { FilmStrip, Timeline } from "../_kit/timeline";
import { TrimControls } from "../_kit/trim-controls";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { LONGEST, planMoments } from "./logic";

const WIDTHS = [
  { value: "240", label: "240 pixels, small file" },
  { value: "320", label: "320 pixels" },
  { value: "480", label: "480 pixels" },
  { value: "640", label: "640 pixels" },
  { value: "800", label: "800 pixels, large file" },
] as const;

/** A GIF counts time in hundredths of a second, so only some rates are possible. */
const RATES = [
  { value: "200", label: "5 a second, small file" },
  { value: "100", label: "10 a second" },
  { value: "70", label: "14 a second" },
  { value: "50", label: "20 a second" },
  { value: "40", label: "25 a second, large file" },
] as const;

const SHADES = [
  { value: "256", label: "256, best" },
  { value: "128", label: "128" },
  { value: "64", label: "64" },
  { value: "32", label: "32, small file" },
] as const;

const SPEEDS = [
  { value: "0.5", label: "Half" },
  { value: "1", label: "Normal" },
  { value: "1.5", label: "1.5 times" },
  { value: "2", label: "Double" },
  { value: "4", label: "4 times" },
] as const;

const PLAYS = [
  { value: "0", label: "Forever" },
  { value: "1", label: "Once" },
  { value: "3", label: "3 times" },
] as const;

/** Pictures in the strip. */
const SHOTS = 12;

/** The settings for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, info } = entry;
  const { duration } = info;
  const video = info.video!;
  const [range, setRange] = useState({ start: 0, end: Math.min(5, duration) });
  const [width, setWidth] = useState<(typeof WIDTHS)[number]["value"]>("480");
  const [rate, setRate] = useState<(typeof RATES)[number]["value"]>("100");
  const [shades, setShades] = useState<(typeof SHADES)[number]["value"]>("256");
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]["value"]>("1");
  const [plays, setPlays] = useState<(typeof PLAYS)[number]["value"]>("0");
  const stage = useStage(
    entry,
    useMemo(() => ({ speed: Number(speed), keepPitch: true }), [speed]),
  );
  const { player } = stage;
  const shots = useAutoJob(
    "thumbnails",
    useMemo(() => ({ file, count: SHOTS, height: 80 }), [file]),
  );

  // Enlarging would only make the file larger.
  const across = Math.min(Number(width), video.width);
  const size = {
    width: across,
    height: Math.max(1, Math.round((across * video.height) / video.width)),
  };
  const length = range.end - range.start;
  const isLong = length > LONGEST + 0.01;
  const pictures = planMoments(range, Number(rate), Number(speed)).length;

  const settings = {
    range,
    size,
    delay: Number(rate),
    colors: Number(shades),
    speed: Number(speed),
    plays: Number(plays),
  };
  const key = JSON.stringify(settings);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"makeGif">;
  } | null>(null);
  const { run, cancel, read } = useJob("makeGif");
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );

  /** Makes the GIF. */
  const start = async () => {
    const job = { ...settings, file, stem: stemOf(file.name) };
    setWork({ key, job });
    await run(job);
  };

  return (
    <>
      {!stage.canPlay && <NoPreview />}
      <video
        {...stage.video}
        muted
        className={
          stage.canPlay ? "max-h-112 w-full rounded-lg bg-black" : "hidden"
        }
      />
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
        canPlay={stage.canPlay}
        length={length / Number(speed)}
        onRange={setRange}
        onSeek={player.seek}
        onPlay={() => player.play([range])}
        onPause={player.pause}
      />
      <OptionBar>
        <InlineSelect
          label="Width"
          value={width}
          options={WIDTHS}
          onChange={setWidth}
        />
        <InlineSelect
          label="Pictures"
          value={rate}
          options={RATES}
          onChange={setRate}
        />
        <InlineSelect
          label="Colors"
          value={shades}
          options={SHADES}
          onChange={setShades}
        />
        <InlineSelect
          label="Speed"
          value={speed}
          options={SPEEDS}
          onChange={setSpeed}
        />
        <InlineSelect
          label="Plays"
          value={plays}
          options={PLAYS}
          onChange={setPlays}
        />
      </OptionBar>
      <p
        role="status"
        className={
          isLong ? "text-sm text-warning" : "text-sm text-muted tabular-nums"
        }
      >
        {isLong
          ? `Mark at most ${LONGEST} seconds. A longer GIF would be larger than the video itself.`
          : `${pictures} pictures of ${size.width} × ${size.height} pixels.`}
      </p>
      {busy ? (
        <Progress
          label="Making the GIF"
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        <Button size="lg" disabled={isLong} onClick={() => void start()}>
          <ImagePlay aria-hidden="true" />
          Make GIF
        </Button>
      )}
      {error && <StatusLine error={error} />}
      {output && <MadeMediaPanel made={output} />}
    </>
  );
};

/** Video to GIF: turns a part of a video into a GIF. */
const VideoToGif = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default VideoToGif;
