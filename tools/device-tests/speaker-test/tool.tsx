"use client";

import { useEffect, useRef, useState } from "react";
import { Flag, Play, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { Slider } from "@/tools/design/_kit/slider";
import { useTonePlayer } from "@/tools/media/_kit/use-tone-player";

import { pitchText, sweepAt, SWEEPS } from "./logic";
import { createChannels, type Channels, type Side } from "./play";

const SIDES = [
  { side: "left", name: "Left", sound: "One note" },
  { side: "both", name: "Both", sound: "Three notes" },
  { side: "right", name: "Right", sound: "Two notes" },
] as const satisfies readonly { side: Side; name: string; sound: string }[];

type Playing = Side | "same" | "flipped" | "sweep";

const CARD = "space-y-3 rounded-card border border-border bg-surface p-4";
const TITLE = "font-sans text-sm font-semibold tracking-normal";

/** Speaker Test: signals for each side, a wiring check and a sweep through all pitches. */
const SpeakerTest = () => {
  const channels = useRef<Channels>(undefined);
  const tones = useTonePlayer();
  const [playing, setPlaying] = useState<Playing>();
  const [loudness, setLoudness] = useState(30);
  const [kind, setKind] = useState<(typeof SWEEPS)[number]["value"]>("all");
  const [pitch, setPitch] = useState<number>();
  const [marks, setMarks] = useState<readonly number[]>([]);
  const sweep = SWEEPS.find(({ value }) => value === kind) ?? SWEEPS[0];
  const isSweeping = playing === "sweep";
  // Ears judge loudness by ratios, so the slider isn't used as it is.
  const volume = (loudness / 100) ** 2;

  useEffect(
    () => () => {
      channels.current?.close();
      channels.current = undefined;
    },
    [],
  );

  useEffect(() => {
    if (!isSweeping) return;
    const start = performance.now();
    let frame = 0;
    /** Shows the pitch that plays now. */
    const tick = () => {
      const share = (performance.now() - start) / 1000 / sweep.seconds;
      setPitch(sweepAt(sweep.from, sweep.to, share));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isSweeping, sweep]);

  /** Gives the player for signals and noise. */
  const sounds = () => (channels.current ??= createChannels());
  /** Ends every sound. */
  const stop = () => {
    channels.current?.stop();
    tones().stop();
    setPlaying(undefined);
  };
  /** Plays the signal of a side. */
  const playSide = (side: Side) => {
    stop();
    sounds().signal(side, volume, () => setPlaying(undefined));
    setPlaying(side);
  };
  /** Plays noise for the wiring check. */
  const playNoise = (next: "same" | "flipped") => {
    stop();
    sounds().noise(next === "flipped", volume);
    setPlaying(next);
  };
  /** Glides through the chosen pitches. */
  const playSweep = () => {
    stop();
    setMarks([]);
    const { from, to, seconds } = sweep;
    tones().play(
      { shape: "sine", side: "both", from, to, seconds, volume },
      () => setPlaying(undefined),
    );
    setPlaying("sweep");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-sm">
          <Slider
            label="Volume"
            value={loudness}
            min={5}
            max={100}
            unit="%"
            onChange={(value) => {
              // A running sound keeps its loudness, so it ends here.
              stop();
              setLoudness(value);
            }}
          />
        </div>
        <Button variant="secondary" onClick={stop} disabled={!playing}>
          <Square aria-hidden="true" />
          Stop
        </Button>
      </div>
      <section aria-label="Left and right" className={CARD}>
        <h2 className={TITLE}>1. Left and right</h2>
        <div className="grid grid-cols-3 gap-2">
          {SIDES.map(({ side, name, sound }) => (
            <button
              key={side}
              type="button"
              aria-pressed={playing === side}
              onClick={() => playSide(side)}
              className={cn(
                "cursor-pointer rounded-lg border border-border-strong bg-surface-muted px-2 py-6 text-center",
                playing === side &&
                  "border-orange-700 bg-orange-700 text-white dark:bg-orange-600",
              )}
            >
              <span className="block text-lg font-semibold">{name}</span>
              <span className="text-xs">{sound}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">
          One note belongs to the left ear, two to the right. If you hear them
          on the wrong side, the headphones or the cables are swapped.
        </p>
      </section>
      <section aria-label="Wiring" className={CARD}>
        <h2 className={TITLE}>2. Do both speakers work together?</h2>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={playing === "same" ? "primary" : "secondary"}
            onClick={() => playNoise("same")}
          >
            <Play aria-hidden="true" />
            Sound A
          </Button>
          <Button
            variant={playing === "flipped" ? "primary" : "secondary"}
            onClick={() => playNoise("flipped")}
          >
            <Play aria-hidden="true" />
            Sound B
          </Button>
        </div>
        <p className="text-sm text-muted">
          A should come full and clear from the middle. B sounds hollow and from
          nowhere. If it is the other way round, plus and minus are swapped at
          one speaker.
        </p>
      </section>
      <section aria-label="Range" className={CARD}>
        <h2 className={TITLE}>3. From deep to high</h2>
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            label="Range"
            options={SWEEPS}
            value={kind}
            onChange={(value) => {
              stop();
              setPitch(undefined);
              setMarks([]);
              setKind(value);
            }}
          />
          <Button onClick={isSweeping ? stop : playSweep}>
            {isSweeping ? (
              <Square aria-hidden="true" />
            ) : (
              <Play aria-hidden="true" />
            )}
            {isSweeping ? "Stop sweep" : `Play ${sweep.seconds} seconds`}
          </Button>
          <Button
            variant="secondary"
            disabled={!isSweeping || pitch === undefined}
            onClick={() => pitch && setMarks([...marks, pitch])}
          >
            <Flag aria-hidden="true" />
            Mark this pitch
          </Button>
        </div>
        <p className="font-display text-3xl font-semibold tabular-nums">
          {pitchText(isSweeping && pitch ? pitch : sweep.from)}
        </p>
        <p className="text-sm text-muted">{sweep.look}</p>
        {marks.length > 0 && (
          <p role="status" className="text-sm">
            <span className="font-medium">Marked:</span>{" "}
            {marks.map(pitchText).join(", ")}
          </p>
        )}
      </section>
    </div>
  );
};

export default SpeakerTest;
