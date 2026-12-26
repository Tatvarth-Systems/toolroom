"use client";

import { useMemo, useState } from "react";
import { AudioLines } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { writeTime } from "../_kit/clock";
import { describeMedia } from "../_kit/describe";
import { MediaDrop } from "../_kit/media-drop";
import type { MusicPlan } from "../_kit/mix-music";
import { NoPreview } from "../_kit/no-preview";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { TimeField } from "../_kit/time-field";
import { useFileUrl } from "../_kit/use-file-url";
import { isOpen, useMedia, type OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { VideoAction } from "../_kit/video-action";
import { useMusicPreview } from "./use-music-preview";

const MODES = [
  { value: "mix", label: "Add to the sound" },
  { value: "replace", label: "Replace the sound" },
] as const;

/** The settings for one video and one sound. */
const Mixer = ({ video, music }: { video: OpenMedia; music: OpenMedia }) => {
  const { duration, audio } = video.info;
  const length = music.info.duration;
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("mix");
  const [volume, setVolume] = useState(audio ? 40 : 100);
  const [original, setOriginal] = useState(100);
  const [at, setAt] = useState(0);
  const [from, setFrom] = useState(0);
  const [loop, setLoop] = useState(true);
  const [fadeOut, setFadeOut] = useState(2);
  const mixes = mode === "mix" && Boolean(audio);

  const plan = useMemo<MusicPlan>(
    () => ({
      volume: volume / 100,
      original: mixes ? original / 100 : 0,
      at: Math.min(at, Math.max(0, duration - 0.1)),
      from: Math.min(from, Math.max(0, length - 0.1)),
      loop,
      fadeOut,
    }),
    [volume, mixes, original, at, from, loop, fadeOut, duration, length],
  );
  const stage = useStage(video, undefined, () => plan.original);
  const { player } = stage;
  const url = useFileUrl(music.file);
  const sound = useMusicPreview({
    now: player.now,
    isPlaying: player.isPlaying,
    duration,
    length,
    plan,
  });
  const isShort = plan.at + length - plan.from < duration - 0.05;

  return (
    <>
      {stage.canPlay ? (
        <>
          <video
            {...stage.video}
            muted={!mixes}
            className="max-h-112 w-full rounded-lg bg-black"
          />
          <audio ref={sound} src={url} preload="auto" className="hidden" />
          <PlayBar player={player} duration={duration} />
        </>
      ) : (
        <NoPreview />
      )}
      {(audio || isShort) && (
        <OptionBar>
          {audio && (
            <SegmentedControl
              label="What to do with the sound of the video"
              options={MODES}
              value={mode}
              onChange={(next) => {
                setMode(next);
                setVolume(next === "mix" ? 40 : 100);
              }}
            />
          )}
          {isShort && (
            <Checkbox
              label="Repeat until the video ends"
              checked={loop}
              onChange={(event) => setLoop(event.target.checked)}
            />
          )}
        </OptionBar>
      )}
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Loudness of the new sound"
          unit="%"
          min={5}
          max={100}
          step={5}
          value={volume}
          onChange={setVolume}
        />
        {mixes && (
          <Slider
            label="Loudness of the video"
            unit="%"
            min={5}
            max={100}
            step={5}
            value={original}
            onChange={setOriginal}
          />
        )}
        <Slider
          label="Fade out at the end"
          unit=" s"
          min={0}
          max={10}
          step={0.5}
          value={fadeOut}
          onChange={setFadeOut}
        />
      </div>
      <div className="flex flex-wrap gap-5">
        <TimeField label="Begins at" value={plan.at} onChange={setAt} />
        <TimeField
          label="Skip the first"
          value={plan.from}
          onChange={setFrom}
        />
      </div>
      <p role="status" className="text-xs text-muted">
        {isShort && !loop
          ? `The new sound ends at ${writeTime(plan.at + length - plan.from)}, before the video does.`
          : "The new sound ends with the video."}{" "}
        The picture is copied as it is.
      </p>
      <VideoAction
        entry={video}
        change={{ quality: "high", asIs: true }}
        music={{ entry: music, plan }}
        suffix="with-sound"
        label="Add the sound"
        busyLabel="Mixing"
        icon={AudioLines}
      />
    </>
  );
};

/** Asks for the sound once the video is there. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { entries, add } = useMedia("sound");
  const [music] = entries;
  return (
    <>
      {music && isOpen(music) && (
        <Mixer key={music.id} video={entry} music={music} />
      )}
      {music?.error && (
        <StatusLine error={`${music.file.name}: ${music.error}`} />
      )}
      {music && !music.error && (
        <p className="text-sm break-all text-muted">
          New sound: {music.file.name}
          {music.info && `, ${describeMedia(music.info, music.file.size)}`}
        </p>
      )}
      <MediaDrop
        need="sound"
        isEmpty={!music}
        title={
          music
            ? "Drop another song or recording"
            : "Now drop the song or recording to add"
        }
        onFiles={(files) => add(files.slice(0, 1), true)}
      />
    </>
  );
};

/** Add Audio to Video: lays music or a voice over a video, or puts it in the place of its sound. */
const AddAudioToVideo = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default AddAudioToVideo;
