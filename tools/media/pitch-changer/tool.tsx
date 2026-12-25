"use client";

import { useState } from "react";
import { Music } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/tools/design/_kit/slider";

import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { SoundAction } from "../_kit/sound-action";
import { Taste } from "../_kit/taste";
import { useFileUrl } from "../_kit/use-file-url";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";

const SHIFTS = [
  { label: "Octave lower", steps: -12, cents: 0 },
  { label: "Deeper voice", steps: -4, cents: 0 },
  { label: "Half step lower", steps: -1, cents: 0 },
  { label: "440 to 432 Hz", steps: 0, cents: -32 },
  { label: "Half step higher", steps: 1, cents: 0 },
  { label: "Higher voice", steps: 4, cents: 0 },
  { label: "Octave higher", steps: 12, cents: 0 },
] as const;

/** The settings for one recording. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, info } = entry;
  const { duration } = info;
  const [steps, setSteps] = useState(2);
  const [cents, setCents] = useState(0);
  const semitones = steps + cents / 100;
  const url = useFileUrl(file);
  const player = usePlayer();

  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <div className="space-y-1">
        <p className="text-sm font-medium">Original</p>
        <PlayBar player={player} duration={duration} />
      </div>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Half steps"
          min={-12}
          max={12}
          value={steps}
          onChange={setSteps}
        />
        <Slider
          label="Fine tuning"
          unit=" cents"
          min={-50}
          max={50}
          value={cents}
          onChange={setCents}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {SHIFTS.map((shift) => (
          <Button
            key={shift.label}
            variant="secondary"
            size="sm"
            aria-pressed={steps === shift.steps && cents === shift.cents}
            onClick={() => {
              setSteps(shift.steps);
              setCents(shift.cents);
            }}
          >
            {shift.label}
          </Button>
        ))}
      </div>
      <Taste
        entry={entry}
        now={player.now}
        editFor={(range) => ({ kind: "pitch", semitones, range })}
        label="Part with the new pitch"
        disabled={!semitones}
        onListen={player.pause}
      />
      <p role="status" className="text-sm text-muted">
        {semitones
          ? `Everything gets ${semitones > 0 ? "higher" : "deeper"}. The length stays the same.`
          : "Move a slider to change the pitch."}
      </p>
      <SoundAction
        entry={entry}
        edit={{ kind: "pitch", semitones }}
        suffix={`pitch${semitones > 0 ? "+" : ""}${semitones}`}
        label="Change pitch"
        busyLabel="Changing the pitch"
        icon={Music}
        disabled={!semitones}
      />
    </>
  );
};

/** Pitch Changer: makes a recording higher or deeper at the same speed. */
const PitchChanger = () => (
  <SingleMedia need="sound">{(entry) => <Editor entry={entry} />}</SingleMedia>
);

export default PitchChanger;
