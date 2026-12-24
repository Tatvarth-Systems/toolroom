"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { estimateAudio, fitSampleRate } from "../_kit/audio-formats";
import { codecName } from "../_kit/codec-names";
import { MediaConverter } from "../_kit/converter";
import { stemOf } from "../_kit/describe";
import { runJob } from "../_kit/run-job";
import { LameCredit } from "../_kit/sound-options";
import type { OpenMedia } from "../_kit/use-media";
import type { SoundSettings } from "../_kit/write-sound";

const WAYS = [
  { value: "mp3", label: "MP3" },
  { value: "wav", label: "WAV" },
  { value: "original", label: "Original" },
] as const;

const QUALITIES = [
  { value: "320", label: "320 kbps, best" },
  { value: "192", label: "192 kbps, good for music" },
  { value: "128", label: "128 kbps, small" },
  { value: "64", label: "64 kbps in mono, for speech" },
] as const;

type Way = (typeof WAYS)[number]["value"];

/** Video to MP3: takes the sound out of videos. */
const VideoToMp3 = () => {
  const [way, setWay] = useState<Way>("mp3");
  const [quality, setQuality] =
    useState<(typeof QUALITIES)[number]["value"]>("192");
  const settings: SoundSettings = {
    kind: way === "wav" ? "wav" : "mp3",
    kbps: Number(quality),
    bits: 16,
    channels: way === "mp3" && quality === "64" ? 1 : undefined,
  };

  /** Says what becomes of a file. */
  const describe = ({ info }: OpenMedia) => {
    if (!info.audio) return undefined;
    if (way === "original")
      return `Its sound is ${codecName(info.audio.codec)} and stays exactly as it is`;
    if (!info.audio.readable)
      return "This browser can't read its sound. It can only be taken out unchanged";
    const size = estimateAudio({
      ...settings,
      seconds: info.duration,
      sampleRate: fitSampleRate(settings.kind, info.audio.sampleRate),
      channels: settings.channels ?? Math.min(2, info.audio.channels),
    });
    return size === undefined
      ? undefined
      : `Will be about ${formatBytes(Math.round(size))}`;
  };

  return (
    <MediaConverter
      need="soundtrack"
      settings={{ way, quality }}
      describe={describe}
      zipName="soundtracks"
      work={({ file, pcm }, options) =>
        way === "original"
          ? runJob("extractSound", { file, stem: stemOf(file.name) }, options)
          : runJob(
              "convertAudio",
              {
                source: { file, pcm },
                stem: stemOf(file.name),
                settings,
                keepTags: false,
              },
              options,
            )
      }
    >
      {() => (
        <OptionBar>
          <SegmentedControl
            label="Save as"
            options={WAYS}
            value={way}
            onChange={setWay}
            className="flex-wrap"
          />
          {way === "mp3" && (
            <InlineSelect
              label="Quality"
              value={quality}
              options={QUALITIES}
              onChange={setQuality}
            />
          )}
          {way === "mp3" && (
            <p className="basis-full text-xs text-muted">
              Plays on everything.
              <LameCredit />
            </p>
          )}
        </OptionBar>
      )}
    </MediaConverter>
  );
};

export default VideoToMp3;
