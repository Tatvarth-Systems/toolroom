"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { MediaConverter } from "../_kit/converter";
import { stemOf } from "../_kit/describe";
import type { LevelPlan } from "../_kit/level-sound";
import type { Levels } from "../_kit/loudness";
import { runJob } from "../_kit/run-job";
import { FIRST_SOUND, SoundHint, SoundOptions } from "../_kit/sound-options";
import type { OpenMedia } from "../_kit/use-media";
import { describeLevels } from "./logic";
import { useLevels } from "./use-levels";

const MODES = [
  { value: "step", label: "Louder or quieter" },
  { value: "target", label: "All equally loud" },
  { value: "peak", label: "As loud as it fits" },
] as const satisfies readonly { value: LevelPlan["by"]; label: string }[];

const TARGETS = [
  { value: "-14", label: "-14 LUFS, music streaming" },
  { value: "-16", label: "-16 LUFS, podcasts" },
  { value: "-19", label: "-19 LUFS, a little quieter" },
  { value: "-23", label: "-23 LUFS, radio and TV in Europe" },
] as const;

/** Explains each way in one line. */
const HINTS: Record<LevelPlan["by"], string> = {
  step: "10 dB more sounds about twice as loud, 10 dB less about half as loud.",
  target:
    "Measures how loud people hear each file and brings all of them to the same level.",
  peak: "Raises everything evenly until the loudest moment is just below the limit. Nothing else changes.",
};

/** Hands what was measured to the page, which shows it beside each file. */
const Meter = ({
  entries,
  children,
}: {
  entries: readonly OpenMedia[];
  children: (found: ReadonlyMap<number, Levels | null>) => React.ReactNode;
}) => children(useLevels(entries));

/** Audio Volume Changer: makes files louder, quieter or equally loud. */
const AudioVolumeChanger = () => {
  const [mode, setMode] = useState<LevelPlan["by"]>("step");
  const [decibels, setDecibels] = useState(6);
  const [protect, setProtect] = useState(true);
  const [target, setTarget] =
    useState<(typeof TARGETS)[number]["value"]>("-16");
  const [settings, setSettings] = useState(FIRST_SOUND);

  const plans: Record<LevelPlan["by"], LevelPlan> = {
    step: { by: "step", decibels, protect },
    target: { by: "target", loudness: Number(target) },
    peak: { by: "peak" },
  };
  const plan = plans[mode];

  return (
    <MediaConverter
      need="sound"
      settings={{ settings, plan }}
      zipName="new-volume"
      action="Change volume"
      actionLink=" of"
      icon={Volume2}
      work={({ file, pcm }, options) =>
        runJob(
          "changeVolume",
          {
            source: { file, pcm },
            stem: `${stemOf(file.name)}-volume`,
            settings,
            plan,
          },
          options,
        )
      }
    >
      {(entries) => (
        <Meter entries={entries}>
          {(found) => (
            <>
              <ul
                aria-label="Loudness"
                className="space-y-1 text-sm text-muted tabular-nums"
              >
                {entries.map(({ id, file }) => {
                  const levels = found.get(id);
                  return (
                    <li key={id}>
                      {entries.length > 1 && (
                        <span className="break-all text-foreground">
                          {file.name}:{" "}
                        </span>
                      )}
                      {levels
                        ? describeLevels(levels, plan)
                        : levels === null
                          ? "Could not be measured."
                          : "Measuring…"}
                    </li>
                  );
                })}
              </ul>
              <SegmentedControl
                label="What to do"
                options={MODES}
                value={mode}
                onChange={setMode}
              />
              {mode === "step" && (
                <div className="space-y-3">
                  <Slider
                    label="Change"
                    unit=" dB"
                    min={-30}
                    max={30}
                    step={0.5}
                    value={decibels}
                    onChange={setDecibels}
                  />
                  <Checkbox
                    label="Hold back peaks, so that nothing distorts"
                    checked={protect}
                    onChange={(event) => setProtect(event.target.checked)}
                  />
                </div>
              )}
              <p className="text-xs text-muted">{HINTS[mode]}</p>
              <div className="space-y-2">
                <OptionBar>
                  {mode === "target" && (
                    <InlineSelect
                      label="Loudness"
                      value={target}
                      options={TARGETS}
                      onChange={setTarget}
                    />
                  )}
                  <SoundOptions value={settings} onChange={setSettings} />
                </OptionBar>
                <SoundHint kind={settings.kind} />
              </div>
            </>
          )}
        </Meter>
      )}
    </MediaConverter>
  );
};

export default AudioVolumeChanger;
