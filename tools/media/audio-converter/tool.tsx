"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { OptionBar } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { estimateAudio, fitSampleRate } from "../_kit/audio-formats";
import { MediaConverter } from "../_kit/converter";
import { stemOf } from "../_kit/describe";
import { runJob } from "../_kit/run-job";
import { FIRST_SOUND, SoundHint, SoundOptions } from "../_kit/sound-options";
import type { OpenMedia } from "../_kit/use-media";

/** Audio Converter: turns audio files, or the sound of videos, into another format. */
const AudioConverter = () => {
  const [settings, setSettings] = useState(FIRST_SOUND);
  const [keepTags, setKeepTags] = useState(true);

  /** Says how large a file will be. */
  const describe = ({ info }: OpenMedia) => {
    if (!info.audio) return undefined;
    const size = estimateAudio({
      ...settings,
      seconds: info.duration,
      sampleRate: fitSampleRate(
        settings.kind,
        settings.sampleRate ?? info.audio.sampleRate,
      ),
      channels: settings.channels ?? Math.min(2, info.audio.channels),
    });
    return size === undefined
      ? undefined
      : `Will be about ${formatBytes(Math.round(size))}`;
  };

  return (
    <MediaConverter
      need="sound"
      settings={{ settings, keepTags }}
      describe={describe}
      zipName="converted-audio"
      work={({ file, pcm }, options) =>
        runJob(
          "convertAudio",
          {
            source: { file, pcm },
            stem: stemOf(file.name),
            settings,
            keepTags,
          },
          options,
        )
      }
    >
      {() => (
        <div className="space-y-2">
          <OptionBar>
            <SoundOptions value={settings} onChange={setSettings} full />
            <Checkbox
              label="Keep title, artist and cover"
              checked={keepTags}
              onChange={(event) => setKeepTags(event.target.checked)}
            />
          </OptionBar>
          <SoundHint kind={settings.kind} />
        </div>
      )}
    </MediaConverter>
  );
};

export default AudioConverter;
