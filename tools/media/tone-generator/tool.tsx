"use client";

import { useEffect, useId, useState } from "react";
import { FileMusic, Play, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { Progress } from "@/tools/files/_kit/progress";
import { readDecimal } from "@/tools/image/_kit/whole-number";

import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import { hertzToNote, nameNote } from "../_kit/pitch";
import { FIRST_SOUND, SoundOptions } from "../_kit/sound-options";
import { useJob } from "../_kit/use-job";
import { useTonePlayer } from "../_kit/use-tone-player";
import { useWarmUp } from "../_kit/use-warm-up";
import { pitchAt, type Shape, type Side, type Tone } from "./tone";

const LOW = 20;
const HIGH = 20000;

const MODES = [
  { value: "tone", label: "One tone" },
  { value: "sweep", label: "Sweep" },
] as const;

const SHAPES = [
  { value: "sine", label: "Sine, pure" },
  { value: "triangle", label: "Triangle, soft" },
  { value: "square", label: "Square, hollow" },
  { value: "sawtooth", label: "Sawtooth, bright" },
] as const satisfies readonly { value: Shape; label: string }[];

const SIDES = [
  { value: "both", label: "Both sides" },
  { value: "left", label: "Left only" },
  { value: "right", label: "Right only" },
] as const satisfies readonly { value: Side; label: string }[];

const PRESETS = [50, 100, 250, 440, 1000, 4000, 8000, 12000, 15000];

/** Steps of the pitch slider. */
const STEPS = 1000;

/** Names the note next to a pitch, with the distance in hundredths of a half step. */
const describePitch = (hertz: number): string => {
  const place = hertzToNote(hertz);
  const note = Math.round(place);
  const cents = Math.round((place - note) * 100);
  return `${nameNote(note)}${cents ? `, ${Math.abs(cents)} cents ${cents > 0 ? "above" : "below"}` : ""}`;
};

/** Tone Generator: plays a tone or a sweep and saves it as a file. */
const ToneGenerator = () => {
  useWarmUp();
  const id = useId();
  const player = useTonePlayer();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("tone");
  const [typed, setTyped] = useState({
    pitch: "440",
    from: "20",
    to: "20000",
    seconds: "10",
  });
  const [shape, setShape] = useState<Shape>("sine");
  const [side, setSide] = useState<Side>("both");
  const [volume, setVolume] = useState(20);
  const [isPlaying, setIsPlaying] = useState(false);
  const [now, setNow] = useState<number>();
  const [settings, setSettings] = useState({
    ...FIRST_SOUND,
    kind: "wav",
  } as typeof FIRST_SOUND);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"saveTone">;
  } | null>(null);
  const { run, cancel, read } = useJob("saveTone");

  const pitch = readDecimal(typed.pitch, LOW, HIGH);
  const from = readDecimal(typed.from, LOW, HIGH);
  const to = readDecimal(typed.to, LOW, HIGH);
  const seconds = readDecimal(typed.seconds, 0.1, 600);
  const isSweep = mode === "sweep";
  const start = isSweep ? from.value : pitch.value;
  const end = isSweep ? to.value : pitch.value;
  const tone: Tone | undefined =
    start && end && seconds.value
      ? {
          shape,
          side,
          from: start,
          to: end,
          seconds: seconds.value,
          // Hearing works in ratios, so the slider does too.
          volume: (volume / 100) ** 2,
        }
      : undefined;
  const key = JSON.stringify([tone, settings]);
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );

  // A steady tone follows the controls while it plays.
  useEffect(() => {
    if (isPlaying && !isSweep && pitch.value)
      player().change({
        shape,
        side,
        from: pitch.value,
        to: pitch.value,
        seconds: 1,
        volume: (volume / 100) ** 2,
      });
  }, [isPlaying, isSweep, player, shape, side, pitch.value, volume]);

  /** Ends the sound. */
  const stop = () => {
    player().stop();
    setIsPlaying(false);
    setNow(undefined);
  };
  /** Starts the tone or the sweep. */
  const play = () => {
    if (!tone) return;
    setIsPlaying(true);
    player().play(tone, isSweep ? stop : undefined);
    if (!isSweep) return;
    setNow(tone.from);
  };
  // Shows where a sweep is.
  const isSweeping = isPlaying && isSweep;
  const [first, last, length] = [from.value, to.value, seconds.value];
  useEffect(() => {
    if (!isSweeping || !first || !last || !length) return;
    const began = performance.now();
    const timer = setInterval(
      () =>
        setNow(
          pitchAt(
            { from: first, to: last, seconds: length },
            (performance.now() - began) / 1000,
          ),
        ),
      50,
    );
    return () => clearInterval(timer);
  }, [isSweeping, first, last, length]);

  /** Changes what was typed. A sweep that plays ends, because it would no longer fit. */
  const type = (change: Partial<typeof typed>) => {
    if (isSweeping) stop();
    setTyped({ ...typed, ...change });
  };
  /** Writes the file. */
  const save = async () => {
    if (!tone) return;
    const job = { tone: { ...tone, volume: 0.5 }, settings };
    setWork({ key, job });
    await run(job);
  };

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="What to play"
        options={MODES}
        value={mode}
        onChange={(next) => {
          stop();
          setMode(next);
        }}
      />
      {isSweep ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField
            label="From"
            suffix="Hz"
            value={typed.from}
            error={from.error}
            onChange={(text) => type({ from: text })}
          />
          <NumberField
            label="To"
            suffix="Hz"
            value={typed.to}
            error={to.error}
            onChange={(text) => type({ to: text })}
          />
          <NumberField
            label="Length"
            suffix="s"
            value={typed.seconds}
            error={seconds.error}
            onChange={(text) => type({ seconds: text })}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <NumberField
              label="Pitch"
              suffix="Hz"
              className="w-40"
              value={typed.pitch}
              error={pitch.error}
              onChange={(text) => type({ pitch: text })}
            />
            <Button
              variant="secondary"
              disabled={!pitch.value || pitch.value / 2 < LOW}
              onClick={() => type({ pitch: String(pitch.value! / 2) })}
            >
              Octave down
            </Button>
            <Button
              variant="secondary"
              disabled={!pitch.value || pitch.value * 2 > HIGH}
              onClick={() => type({ pitch: String(pitch.value! * 2) })}
            >
              Octave up
            </Button>
          </div>
          <div>
            <label htmlFor={id} className="sr-only">
              Pitch, from low to high
            </label>
            <input
              id={id}
              type="range"
              min={0}
              max={STEPS}
              value={Math.round(
                (STEPS * Math.log((pitch.value ?? 440) / LOW)) /
                  Math.log(HIGH / LOW),
              )}
              aria-valuetext={`${typed.pitch} hertz`}
              onChange={(event) => {
                const hertz =
                  LOW * (HIGH / LOW) ** (Number(event.target.value) / STEPS);
                type({
                  pitch: String(
                    hertz < 100
                      ? Math.round(hertz * 10) / 10
                      : Math.round(hertz),
                  ),
                });
              }}
              className="h-6 w-full cursor-pointer accent-accent"
            />
            <p className="text-sm text-muted tabular-nums">
              {pitch.value && `Nearest note: ${describePitch(pitch.value)}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((hertz) => (
              <Button
                key={hertz}
                variant="secondary"
                size="sm"
                aria-pressed={pitch.value === hertz}
                onClick={() => type({ pitch: String(hertz) })}
              >
                {hertz < 1000 ? `${hertz} Hz` : `${hertz / 1000} kHz`}
              </Button>
            ))}
          </div>
        </div>
      )}
      <OptionBar>
        <InlineSelect
          label="Wave"
          value={shape}
          options={SHAPES}
          onChange={(next) => {
            if (isSweeping) stop();
            setShape(next);
          }}
        />
        <InlineSelect
          label="Play on"
          value={side}
          options={SIDES}
          onChange={(next) => {
            if (isSweeping) stop();
            setSide(next);
          }}
        />
      </OptionBar>
      <div className="max-w-md">
        <Slider
          label="Volume"
          unit="%"
          min={0}
          max={100}
          value={volume}
          onChange={(next) => {
            if (isSweeping) stop();
            setVolume(next);
          }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button
          size="lg"
          disabled={!tone && !isPlaying}
          onClick={isPlaying ? stop : play}
        >
          {isPlaying ? (
            <Square aria-hidden="true" />
          ) : (
            <Play aria-hidden="true" />
          )}
          {isPlaying ? "Stop" : "Play"}
        </Button>
        {now !== undefined && (
          <p className="text-xl font-semibold tabular-nums">
            {Math.round(now)} Hz
          </p>
        )}
      </div>
      <p className="text-sm text-muted">
        Start quietly, above all with headphones. If you hear nothing at a very
        high or low pitch, don&apos;t turn it up: your speaker or your ears may
        not reach it, and it can still do harm.
      </p>
      <fieldset className="min-w-0 space-y-3 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-medium">Save as a file</legend>
        {!isSweep && (
          <NumberField
            label="Length"
            suffix="s"
            className="max-w-40"
            value={typed.seconds}
            error={seconds.error}
            onChange={(text) => type({ seconds: text })}
          />
        )}
        <OptionBar>
          <SoundOptions value={settings} onChange={setSettings} />
        </OptionBar>
        {busy ? (
          <Progress
            label="Writing the file"
            progress={progress}
            onCancel={cancel}
          />
        ) : (
          <Button
            variant="secondary"
            disabled={!tone}
            onClick={() => void save()}
          >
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

export default ToneGenerator;
