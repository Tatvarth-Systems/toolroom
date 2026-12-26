"use client";

import { useEffect, useRef, useState } from "react";
import { Hand, Minus, Play, Plus, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { cn } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { readWhole } from "@/tools/image/_kit/whole-number";
import { useAwake, useKeys } from "@/tools/time/_kit/use-page";

import {
  FASTEST,
  fitTempo,
  nameTempo,
  readTaps,
  SLOWEST,
  type Stress,
  type Tick,
} from "./logic";
import { createMetronome, type Setup, type Voice } from "./play";

const COUNTS = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: index ? `${index + 1} beats` : "1 beat",
}));

const PARTS = [
  { value: "1", label: "Beats only" },
  { value: "2", label: "Halves (eighths)" },
  { value: "3", label: "Thirds (triplets)" },
  { value: "4", label: "Quarters (sixteenths)" },
] as const;

const VOICES = [
  { value: "wood", label: "Wood" },
  { value: "click", label: "Click" },
  { value: "beep", label: "Beep" },
] as const satisfies readonly { value: Voice; label: string }[];

const NEXT: Record<Stress, Stress> = {
  strong: "normal",
  normal: "silent",
  silent: "strong",
};

/** Metronome: keeps a steady beat, with accents, subdivisions and training. */
const Metronome = () => {
  const [tempo, setTempo] = useState(100);
  const [beats, setBeats] = useState<readonly Stress[]>([
    "strong",
    "normal",
    "normal",
    "normal",
  ]);
  const [parts, setParts] = useState<(typeof PARTS)[number]["value"]>("1");
  const [voice, setVoice] = useState<Voice>("wood");
  const [volume, setVolume] = useState(70);
  const [isTraining, setIsTraining] = useState(false);
  const [typed, setTyped] = useState({ by: "5", every: "4", upTo: "140" });
  const [isRunning, setIsRunning] = useState(false);
  const [tick, setTick] = useState<Tick>();
  const taps = useRef<number[]>([]);
  const by = readWhole(typed.by, 1, 50);
  const every = readWhole(typed.every, 1, 64);
  const upTo = readWhole(typed.upTo, SLOWEST, FASTEST);

  const setup = useRef<Setup>(undefined);
  useEffect(() => {
    setup.current = {
      plan: {
        tempo,
        beats,
        parts: Number(parts),
        ...(isTraining &&
          by.value &&
          every.value &&
          upTo.value && {
            training: { by: by.value, every: every.value, upTo: upTo.value },
          }),
      },
      voice,
      volume: (volume / 100) ** 2,
    };
  });
  useEffect(() => {
    if (!isRunning) return;
    return createMetronome(() => setup.current!, setTick);
  }, [isRunning]);
  useAwake(isRunning);

  /** Starts or stops. */
  const toggle = () => {
    setTick(undefined);
    setIsRunning(!isRunning);
  };
  /** Changes the tempo by some beats. */
  const step = (change: number) =>
    setTempo((before) => fitTempo(before + change));
  /** Takes a tap and works out the tempo from the last ones. */
  const tap = () => {
    taps.current = [...taps.current.slice(-20), performance.now() / 1000];
    const found = readTaps(taps.current);
    if (found) setTempo(found);
  };
  useKeys({
    " ": toggle,
    t: tap,
    arrowup: () => step(1),
    arrowdown: () => step(-1),
  });
  const shown = (isRunning && isTraining && tick?.tempo) || tempo;

  return (
    <div className="space-y-6">
      <div className="space-y-4 text-center">
        <div>
          <p className="text-6xl font-bold tabular-nums">{shown}</p>
          <p className="text-sm text-muted">
            beats per minute · {nameTempo(shown)}
          </p>
        </div>
        <ol
          aria-label="Beats of a bar"
          className="flex flex-wrap justify-center gap-2"
        >
          {beats.map((stress, index) => (
            <li key={index}>
              <button
                type="button"
                aria-label={`Beat ${index + 1}: ${stress}. Press to change.`}
                onClick={() =>
                  setBeats(
                    beats.map((before, place) =>
                      place === index ? NEXT[before] : before,
                    ),
                  )
                }
                className={cn(
                  "flex size-11 cursor-pointer items-center justify-center rounded-full border-2 text-sm font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  stress === "strong" && "border-accent",
                  stress === "normal" && "border-border-strong",
                  stress === "silent" &&
                    "border-dashed border-border text-muted line-through",
                  isRunning &&
                    tick?.beat === index &&
                    "bg-accent text-accent-foreground",
                )}
              >
                {index + 1}
              </button>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            aria-label="One beat slower"
            onClick={() => step(-1)}
          >
            <Minus aria-hidden="true" />
          </Button>
          <Button size="lg" className="min-w-32" onClick={toggle}>
            {isRunning ? (
              <Square aria-hidden="true" />
            ) : (
              <Play aria-hidden="true" />
            )}
            {isRunning ? "Stop" : "Start"}
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label="One beat faster"
            onClick={() => step(1)}
          >
            <Plus aria-hidden="true" />
          </Button>
          <Button variant="secondary" size="lg" onClick={tap}>
            <Hand aria-hidden="true" />
            Tap
          </Button>
        </div>
      </div>
      <Slider
        label="Tempo"
        unit=" BPM"
        min={SLOWEST}
        max={FASTEST}
        value={tempo}
        onChange={setTempo}
      />
      <OptionBar>
        <InlineSelect
          label="Bar"
          value={String(beats.length)}
          options={COUNTS}
          onChange={(count) =>
            setBeats(
              Array.from(
                { length: Number(count) },
                (_, index) => beats[index] ?? (index ? "normal" : "strong"),
              ),
            )
          }
        />
        <InlineSelect
          label="Clicks"
          value={parts}
          options={PARTS}
          onChange={setParts}
        />
        <InlineSelect
          label="Sound"
          value={voice}
          options={VOICES}
          onChange={setVoice}
        />
      </OptionBar>
      <p className="text-sm text-muted">
        Press a beat to make it strong, normal or silent. Keys: Space starts and
        stops, T taps the tempo, the up and down arrows change it.
      </p>
      <div className="max-w-md">
        <Slider
          label="Volume"
          unit="%"
          min={0}
          max={100}
          value={volume}
          onChange={setVolume}
        />
      </div>
      <div className="space-y-3">
        <Checkbox
          label="Get faster while I practise"
          checked={isTraining}
          onChange={(event) => setIsTraining(event.target.checked)}
        />
        {isTraining && (
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField
              label="Faster by"
              suffix="BPM"
              value={typed.by}
              error={by.error}
              onChange={(text) => setTyped({ ...typed, by: text })}
            />
            <NumberField
              label="Every"
              suffix="bars"
              value={typed.every}
              error={every.error}
              onChange={(text) => setTyped({ ...typed, every: text })}
            />
            <NumberField
              label="Up to"
              suffix="BPM"
              value={typed.upTo}
              error={upTo.error}
              onChange={(text) => setTyped({ ...typed, upTo: text })}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Metronome;
