"use client";

import { useEffect, useRef, useState } from "react";
import { FileMusic, Play, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { Progress } from "@/tools/files/_kit/progress";
import { useTabTitle } from "@/tools/time/_kit/use-page";

import { writeTime } from "../_kit/clock";
import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import { FIRST_SOUND, SoundOptions } from "../_kit/sound-options";
import { useJob } from "../_kit/use-job";
import { useWarmUp } from "../_kit/use-warm-up";
import { OPEN, type NoiseColor } from "./noise";
import { createNoisePlayer } from "./play";

const COLORS = [
  {
    value: "white",
    label: "White",
    hint: "An even hiss, like an untuned radio. Covers voices best.",
  },
  {
    value: "pink",
    label: "Pink",
    hint: "Softer and fuller, like steady rain.",
  },
  {
    value: "brown",
    label: "Brown",
    hint: "Deep and dark, like a waterfall far away or the inside of a plane.",
  },
  {
    value: "blue",
    label: "Blue",
    hint: "Thin and bright, like a spray can. Mostly for tests.",
  },
  {
    value: "violet",
    label: "Violet",
    hint: "The sharpest of all, only high tones. Mostly for tests.",
  },
] as const satisfies readonly {
  value: NoiseColor;
  label: string;
  hint: string;
}[];

const TIMERS = [
  { value: "0", label: "Never" },
  { value: "15", label: "After 15 minutes" },
  { value: "30", label: "After 30 minutes" },
  { value: "60", label: "After 1 hour" },
  { value: "120", label: "After 2 hours" },
  { value: "480", label: "After 8 hours" },
] as const;

const LENGTHS = [
  { value: "1", label: "1 minute" },
  { value: "10", label: "10 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "60", label: "1 hour" },
] as const;

/** Lowest pitch in hertz down to which high tones can be taken away. */
const DULL = 300;

/** White Noise Generator: plays white, pink, brown, blue or violet noise and saves it. */
const WhiteNoiseGenerator = () => {
  useWarmUp();
  const [color, setColor] = useState<NoiseColor>("white");
  const [volume, setVolume] = useState(40);
  const [brightness, setBrightness] = useState(100);
  const [timer, setTimer] = useState<(typeof TIMERS)[number]["value"]>("0");
  const [isPlaying, setIsPlaying] = useState(false);
  const [endsAt, setEndsAt] = useState<number>();
  const [left, setLeft] = useState<number>();
  const [minutes, setMinutes] =
    useState<(typeof LENGTHS)[number]["value"]>("10");
  const [settings, setSettings] = useState(FIRST_SOUND);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"saveNoise">;
  } | null>(null);
  const { run, cancel, read } = useJob("saveNoise");
  const player = useRef<ReturnType<typeof createNoisePlayer>>(undefined);
  useEffect(
    () => () => {
      player.current?.close();
      player.current = undefined;
    },
    [],
  );
  const cutoff =
    brightness === 100
      ? OPEN
      : Math.round(DULL * (OPEN / DULL) ** (brightness / 100));
  const loud = (volume / 100) ** 2 * 2;
  const key = JSON.stringify([color, cutoff, minutes, settings]);
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );

  useEffect(() => {
    player.current?.change({ color, cutoff, volume: loud });
  }, [color, cutoff, loud]);
  useEffect(() => {
    if (endsAt === undefined) return;
    const clock = setInterval(
      () => setLeft(Math.max(0, (endsAt - Date.now()) / 1000)),
      500,
    );
    return () => clearInterval(clock);
  }, [endsAt]);
  useTabTitle(
    isPlaying
      ? `♪ ${left === undefined ? "Noise" : writeTime(left)}`
      : undefined,
  );

  /** Sets when it ends, counted from now. */
  const book = (choice: typeof timer) => {
    const seconds = Number(choice) * 60;
    player.current?.setTimer(seconds || undefined);
    setEndsAt(seconds ? Date.now() + seconds * 1000 : undefined);
    setLeft(seconds || undefined);
  };
  /** Notes that it is silent. */
  const end = () => {
    setIsPlaying(false);
    setEndsAt(undefined);
    setLeft(undefined);
  };
  /** Starts a color of noise. */
  const play = (next: NoiseColor) => {
    player.current ??= createNoisePlayer(end);
    player.current.play({ color: next, cutoff, volume: loud });
    setIsPlaying(true);
  };
  /** Writes the file. */
  const save = async () => {
    const job = { color, cutoff, minutes: Number(minutes), settings };
    setWork({ key, job });
    await run(job);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <SegmentedControl
          label="Color of the noise"
          className="max-sm:[&>button]:px-2"
          options={COLORS}
          value={color}
          onChange={(next) => {
            setColor(next);
            if (!isPlaying) return;
            play(next);
            if (endsAt !== undefined)
              player.current?.setTimer(
                Math.max(1, (endsAt - Date.now()) / 1000),
              );
          }}
        />
        <p className="text-sm text-muted">
          {COLORS.find(({ value }) => value === color)?.hint}
        </p>
      </div>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Volume"
          unit="%"
          min={0}
          max={100}
          value={volume}
          onChange={setVolume}
        />
        <Slider
          label="High tones"
          unit="%"
          min={0}
          max={100}
          value={brightness}
          onChange={setBrightness}
        />
      </div>
      <OptionBar>
        <InlineSelect
          label="Stop"
          value={timer}
          options={TIMERS}
          onChange={(next) => {
            setTimer(next);
            if (isPlaying) book(next);
          }}
        />
        {timer !== "0" && (
          <span className="text-sm text-muted">
            It fades out during the last 30 seconds.
          </span>
        )}
      </OptionBar>
      <div className="flex flex-wrap items-center gap-4">
        <Button
          size="lg"
          onClick={() => {
            if (isPlaying) {
              player.current?.stop();
              end();
              return;
            }
            play(color);
            book(timer);
          }}
        >
          {isPlaying ? (
            <Square aria-hidden="true" />
          ) : (
            <Play aria-hidden="true" />
          )}
          {isPlaying ? "Stop" : "Play"}
        </Button>
        {left !== undefined && (
          <p className="text-xl font-semibold tabular-nums">
            {writeTime(left)}
          </p>
        )}
      </div>
      <fieldset className="min-w-0 space-y-3 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-medium">
          Save for your music app
        </legend>
        <OptionBar>
          <InlineSelect
            label="Length"
            value={minutes}
            options={LENGTHS}
            onChange={setMinutes}
          />
          <SoundOptions value={settings} onChange={setSettings} />
        </OptionBar>
        {busy ? (
          <Progress
            label="Writing the file"
            progress={progress}
            onCancel={cancel}
          />
        ) : (
          <Button variant="secondary" onClick={() => void save()}>
            <FileMusic aria-hidden="true" />
            Make file
          </Button>
        )}
        {error && <StatusLine error={error} />}
        {output && <MadeMediaPanel made={output} />}
      </fieldset>
    </div>
  );
};

export default WhiteNoiseGenerator;
