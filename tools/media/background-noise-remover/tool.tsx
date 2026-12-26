"use client";

import { useEffect, useState } from "react";
import { AudioWaveform } from "lucide-react";

import { Slider } from "@/tools/design/_kit/slider";

import { PlayBar } from "../_kit/play-bar";
import { runJob } from "../_kit/run-job";
import { SingleMedia } from "../_kit/single-media";
import { SoundAction } from "../_kit/sound-action";
import { Taste } from "../_kit/taste";
import { useFileUrl } from "../_kit/use-file-url";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";

/** The settings for one recording. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const [strength, setStrength] = useState(95);
  const amount = strength / 100;
  const url = useFileUrl(entry.file);
  const player = usePlayer();
  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <div className="space-y-1">
        <p className="text-sm font-medium">Original</p>
        <PlayBar player={player} duration={entry.info.duration} />
      </div>
      <div className="max-w-md">
        <Slider
          label="Strength"
          unit="%"
          min={50}
          max={100}
          value={strength}
          onChange={setStrength}
        />
      </div>
      <Taste
        entry={entry}
        now={player.now}
        editFor={(range) => ({ kind: "denoise", amount, range })}
        label="Part without the noise"
        onListen={player.pause}
      />
      <p role="status" className="text-sm text-muted">
        {strength === 100
          ? "Everything that isn't a voice goes. Pauses become completely silent."
          : "A little of the room stays, which sounds more natural."}{" "}
        Made for speech: music is taken for noise.
      </p>
      <SoundAction
        entry={entry}
        edit={{ kind: "denoise", amount }}
        suffix="clean"
        label="Remove noise"
        busyLabel="Removing noise"
        icon={AudioWaveform}
      />
    </>
  );
};

/** Background Noise Remover: keeps the voice in a recording and takes out the rest. */
const BackgroundNoiseRemover = () => {
  // Loaded ahead, so that it also works when the connection is gone later.
  useEffect(() => {
    const control = new AbortController();
    void runJob("warmUpDenoiser", undefined, { signal: control.signal }).catch(
      () => {},
    );
    return () => control.abort();
  }, []);
  return (
    <SingleMedia need="sound">
      {(entry) => <Editor entry={entry} />}
    </SingleMedia>
  );
};

export default BackgroundNoiseRemover;
