"use client";

import { useState } from "react";
import { Gauge } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/tools/design/_kit/slider";

import { writeTime } from "../_kit/clock";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { SoundAction } from "../_kit/sound-action";
import { TimeField } from "../_kit/time-field";
import { useFileUrl } from "../_kit/use-file-url";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";

const SPEEDS = [0.5, 0.75, 0.9, 1.1, 1.25, 1.5, 2, 3];
const SLOWEST = 0.25;
const FASTEST = 4;

/** The settings for one recording. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { duration } = entry.info;
  const [factor, setFactor] = useState(1.25);
  const [keepPitch, setKeepPitch] = useState(true);
  const url = useFileUrl(entry.file);
  // The player shows the new speed right away.
  const player = usePlayer(undefined, { speed: factor, keepPitch });

  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <PlayBar player={player} duration={duration} />
      <div className="space-y-3">
        <Slider
          label="Speed"
          unit="×"
          min={SLOWEST}
          max={FASTEST}
          step={0.05}
          value={factor}
          onChange={setFactor}
        />
        <div className="flex flex-wrap gap-2">
          {SPEEDS.map((speed) => (
            <Button
              key={speed}
              variant="secondary"
              size="sm"
              aria-pressed={factor === speed}
              onClick={() => setFactor(speed)}
            >
              {speed}×
            </Button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <TimeField
          label="New length"
          value={duration / factor}
          onChange={(length) =>
            setFactor(
              Math.round(
                Math.max(SLOWEST, Math.min(FASTEST, duration / length)) * 10000,
              ) / 10000,
            )
          }
        />
        <div className="pb-2">
          <Checkbox
            label="Keep the pitch"
            checked={keepPitch}
            onChange={(event) => setKeepPitch(event.target.checked)}
          />
        </div>
      </div>
      <p role="status" className="text-sm text-muted tabular-nums">
        {writeTime(duration, 1)} becomes {writeTime(duration / factor, 1)}.{" "}
        {keepPitch
          ? "Voices and notes stay as high as they are."
          : "Faster also means higher, and slower means deeper, like on a tape."}
      </p>
      <SoundAction
        entry={entry}
        edit={{ kind: "speed", factor, keepPitch }}
        suffix={`${factor}x`}
        label="Change speed"
        busyLabel="Changing the speed"
        icon={Gauge}
        disabled={factor === 1}
      />
    </>
  );
};

/** Audio Speed Changer: makes recordings faster or slower, with or without a change of pitch. */
const AudioSpeedChanger = () => (
  <SingleMedia need="sound">{(entry) => <Editor entry={entry} />}</SingleMedia>
);

export default AudioSpeedChanger;
