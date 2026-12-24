"use client";

import { useState } from "react";
import { Headphones, LoaderCircle, Music } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import type { JobInput } from "../_kit/jobs";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { SoundAction } from "../_kit/sound-action";
import { useFileUrl } from "../_kit/use-file-url";
import { useJob } from "../_kit/use-job";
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

/** Length of the part to listen to first, in seconds. */
const TASTE = 10;

/** The settings for one recording. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, pcm, info } = entry;
  const { duration } = info;
  const [steps, setSteps] = useState(2);
  const [cents, setCents] = useState(0);
  const semitones = steps + cents / 100;
  const url = useFileUrl(file);
  const player = usePlayer();

  const [tasted, setTasted] = useState<{
    semitones: number;
    job: JobInput<"editSound">;
  } | null>(null);
  const { run, read } = useJob("editSound");
  const taste = read(tasted?.semitones === semitones ? tasted.job : null);
  const tasteUrl = useFileUrl(taste.output?.data);

  /** Changes a short part, from where the player is. */
  const listen = async () => {
    player.pause();
    const start = Math.max(0, Math.min(player.now, duration - TASTE));
    const job = {
      source: { file, pcm },
      stem: "part",
      settings: { kind: "wav", kbps: 192, bits: 16 },
      edit: {
        kind: "pitch",
        semitones,
        range: { start, end: Math.min(duration, start + TASTE) },
      },
    } as const;
    setTasted({ semitones, job });
    await run(job);
  };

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
      <div className="space-y-2">
        <Button
          variant="secondary"
          disabled={taste.busy || !semitones}
          onClick={() => void listen()}
        >
          {taste.busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Headphones aria-hidden="true" />
          )}
          {duration > TASTE ? "Listen to 10 seconds first" : "Listen first"}
        </Button>
        {tasteUrl && (
          <audio
            src={tasteUrl}
            controls
            autoPlay
            aria-label="Part with the new pitch"
            className="w-full"
          />
        )}
        {taste.error && <StatusLine error={taste.error} />}
      </div>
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
