"use client";

import { useMemo, useState } from "react";
import { Camera, Download, Images, StepBack, StepForward } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { pluralize } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";
import { SaveCopy } from "@/tools/files/_kit/save-copy";
import { readDecimal, readWhole } from "@/tools/image/_kit/whole-number";

import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { NoPreview } from "../_kit/no-preview";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { FilmStrip, Timeline } from "../_kit/timeline";
import { TrimControls } from "../_kit/trim-controls";
import type { Range } from "../_kit/types";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { FrameGrid } from "./frame-grid";
import { everySeconds, MOST_FRAMES, spread, stepFrame } from "./logic";
import type { Frame, PictureFormat } from "./take";

const MODES = [
  { value: "single", label: "Single pictures" },
  { value: "series", label: "Every few seconds" },
  { value: "sheet", label: "Contact sheet" },
] as const;

const FORMATS = [
  { value: "jpg", label: "JPG, small file" },
  { value: "png", label: "PNG, no loss" },
] as const satisfies readonly { value: PictureFormat; label: string }[];

const WIDTHS = [
  { value: "1200", label: "1200 pixels" },
  { value: "1920", label: "1920 pixels" },
  { value: "3000", label: "3000 pixels" },
  { value: "4000", label: "4000 pixels" },
] as const;

const SHADES = [
  { value: "light", label: "White" },
  { value: "dark", label: "Black" },
] as const;

/** Pictures in the strip. */
const SHOTS = 12;

/** Offers several pictures as a ZIP. */
const SaveAll = ({
  frames,
  name,
}: {
  frames: readonly Frame[];
  name: string;
}) => {
  const files = useMemo(
    () =>
      frames.map((frame) => ({
        path: frame.name,
        file: new File([frame.data], frame.name),
      })),
    [frames],
  );
  return <SaveCopy files={files} name={name} />;
};

/** The settings for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, info } = entry;
  const { duration } = info;
  const rate = info.video!.frameRate ?? 30;
  const stem = stemOf(file.name);
  const stage = useStage(entry);
  const { player } = stage;
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("single");
  const [format, setFormat] = useState<PictureFormat>("jpg");
  const [range, setRange] = useState<Range>({ start: 0, end: duration });
  const [taken, setTaken] = useState<readonly Frame[]>([]);
  const [typed, setTyped] = useState({
    step: duration > 120 ? "10" : duration > 20 ? "5" : "1",
    columns: "4",
    count: "16",
  });
  const [width, setWidth] = useState<(typeof WIDTHS)[number]["value"]>("1920");
  const [shade, setShade] = useState<(typeof SHADES)[number]["value"]>("light");
  const [showTimes, setShowTimes] = useState(true);
  const isSingle = mode === "single";
  const isSheet = mode === "sheet";
  const shots = useAutoJob(
    "thumbnails",
    useMemo(
      () => (isSingle ? null : { file, count: SHOTS, height: 80 }),
      [file, isSingle],
    ),
  );

  const step = readDecimal(typed.step, 0.04, 3600);
  const columns = readWhole(typed.columns, 1, 12);
  const count = readWhole(typed.count, 1, 200);
  const times = isSheet
    ? count.value
      ? spread(range, count.value)
      : []
    : step.value
      ? everySeconds(range, step.value)
      : [];
  const isTooMany = times.length > MOST_FRAMES;

  const one = useJob("takeFrames");
  const [shot, setShot] = useState<JobInput<"takeFrames"> | null>(null);
  const shooting = one.read(shot);
  const series = useJob("takeFrames");
  const sheet = useJob("makeSheet");
  const key = JSON.stringify([
    mode,
    format,
    times,
    isSheet && [columns.value, width, shade, showTimes],
  ]);
  const [work, setWork] = useState<{
    key: string;
    series?: JobInput<"takeFrames">;
    sheet?: JobInput<"makeSheet">;
  } | null>(null);
  const current = work?.key === key ? work : null;
  const state = isSheet
    ? sheet.read(current?.sheet ?? null)
    : series.read(current?.series ?? null);

  /** Takes the picture the player shows. */
  const shoot = async () => {
    const job = { file, times: [player.now], format, stem };
    setShot(job);
    const made = await one.run(job);
    if (made)
      setTaken((before) => [
        ...before.filter(
          ({ name }) => !made.frames.some((frame) => frame.name === name),
        ),
        ...made.frames,
      ]);
  };

  /** Takes many pictures, or draws the sheet. */
  const start = async () => {
    if (isSheet) {
      const job = {
        file,
        times,
        columns: columns.value!,
        width: Number(width),
        showTimes,
        isDark: shade === "dark",
        format,
        stem,
      };
      setWork({ key, sheet: job });
      await sheet.run(job);
    } else {
      const job = { file, times, format, stem };
      setWork({ key, series: job });
      await series.run(job);
    }
  };

  const isMissing = isSheet ? !count.value || !columns.value : !step.value;
  const frames = state.output?.frames;
  return (
    <>
      <OptionBar>
        <SegmentedControl
          label="What to save"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        <InlineSelect
          label="Format"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
      </OptionBar>
      {!stage.canPlay && <NoPreview />}
      <video
        {...stage.video}
        className={
          stage.canPlay ? "max-h-112 w-full rounded-lg bg-black" : "hidden"
        }
      />
      {isSingle ? (
        <>
          <PlayBar player={player} duration={duration} />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="lg"
              disabled={shooting.busy}
              onClick={() => void shoot()}
            >
              <Camera aria-hidden="true" />
              Take this picture
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                player.pause();
                player.seek(stepFrame(player.now, rate, -1));
              }}
            >
              <StepBack aria-hidden="true" />
              One back
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                player.pause();
                player.seek(Math.min(duration, stepFrame(player.now, rate, 1)));
              }}
            >
              <StepForward aria-hidden="true" />
              One on
            </Button>
          </div>
          {shooting.error && <StatusLine error={shooting.error} />}
          {taken.length > 0 && (
            <>
              <FrameGrid
                frames={taken}
                onRemove={({ name }) =>
                  setTaken((before) =>
                    before.filter((frame) => frame.name !== name),
                  )
                }
              />
              {taken.length > 1 && (
                <SaveAll frames={taken} name={`${stem}-pictures`} />
              )}
            </>
          )}
        </>
      ) : (
        <>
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
            length={range.end - range.start}
            onRange={setRange}
            onSeek={player.seek}
            onPlay={() => player.play([range])}
            onPause={player.pause}
          />
          <div className="grid max-w-md grid-cols-2 gap-4">
            {isSheet ? (
              <>
                <NumberField
                  label="Pictures"
                  value={typed.count}
                  error={count.error}
                  onChange={(text) => setTyped({ ...typed, count: text })}
                />
                <NumberField
                  label="In each row"
                  value={typed.columns}
                  error={columns.error}
                  onChange={(text) => setTyped({ ...typed, columns: text })}
                />
              </>
            ) : (
              <NumberField
                label="One picture every"
                suffix="s"
                value={typed.step}
                error={step.error}
                onChange={(text) => setTyped({ ...typed, step: text })}
              />
            )}
          </div>
          {isSheet && (
            <OptionBar>
              <InlineSelect
                label="Width"
                value={width}
                options={WIDTHS}
                onChange={setWidth}
              />
              <InlineSelect
                label="Background"
                value={shade}
                options={SHADES}
                onChange={setShade}
              />
              <Checkbox
                label="Write the time on each"
                checked={showTimes}
                onChange={(event) => setShowTimes(event.target.checked)}
              />
            </OptionBar>
          )}
          {!isMissing && (
            <p
              role="status"
              className={
                isTooMany
                  ? "text-sm text-warning"
                  : "text-sm text-muted tabular-nums"
              }
            >
              {isTooMany
                ? `That would be ${times.length} pictures. Up to ${MOST_FRAMES} are possible, so choose a longer pause or a shorter part.`
                : `${pluralize(times.length, "picture")} from the marked part.`}
            </p>
          )}
          {state.busy ? (
            <Progress
              label="Taking pictures"
              progress={state.progress}
              onCancel={isSheet ? sheet.cancel : series.cancel}
            />
          ) : (
            <Button
              size="lg"
              disabled={isMissing || isTooMany}
              onClick={() => void start()}
            >
              <Images aria-hidden="true" />
              {isSheet ? "Make the sheet" : "Take the pictures"}
            </Button>
          )}
          {state.error && <StatusLine error={state.error} />}
          {frames && <FrameGrid frames={frames} isSheet={isSheet} />}
          {frames &&
            (frames.length > 1 ? (
              <SaveAll frames={frames} name={`${stem}-pictures`} />
            ) : (
              frames[0] && (
                <Button
                  size="lg"
                  onClick={() => downloadBlob(frames[0].data, frames[0].name)}
                >
                  <Download aria-hidden="true" />
                  Download
                </Button>
              )
            ))}
        </>
      )}
    </>
  );
};

/** Video Frame Extractor: saves pictures from a video. */
const VideoFrameExtractor = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default VideoFrameExtractor;
