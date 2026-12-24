"use client";

import { useMemo, useState } from "react";
import { Combine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";

import { ClipList } from "../_kit/clip-list";
import { writeTime } from "../_kit/clock";
import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import { MediaDrop } from "../_kit/media-drop";
import { FIRST_SOUND, SoundHint, SoundOptions } from "../_kit/sound-options";
import { useJob } from "../_kit/use-job";
import { isOpen, useMedia } from "../_kit/use-media";
import { blendLength, joinedLength, type Between } from "./join-blocks";

const SEAMS = [
  { value: "cut", label: "Nothing" },
  { value: "pause-1", label: "1 second of silence" },
  { value: "pause-2", label: "2 seconds of silence" },
  { value: "pause-5", label: "5 seconds of silence" },
  { value: "blend-1", label: "Blend for 1 second" },
  { value: "blend-3", label: "Blend for 3 seconds" },
  { value: "blend-6", label: "Blend for 6 seconds" },
] as const;

/** Turns a choice into its parts. */
const readSeam = (seam: (typeof SEAMS)[number]["value"]): Between => {
  const [how, seconds] = seam.split("-");
  return how === "cut"
    ? { how }
    : { how: how as "pause" | "blend", seconds: Number(seconds) };
};

/** Audio Joiner: plays several recordings one after another in one file. */
const AudioJoiner = () => {
  const media = useMedia("sound");
  const [seam, setSeam] = useState<(typeof SEAMS)[number]["value"]>("cut");
  const [even, setEven] = useState(false);
  const [settings, setSettings] = useState(FIRST_SOUND);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"joinAudio">;
  } | null>(null);
  const ready = media.entries.filter(isOpen);
  const isOpening = media.entries.some(({ info, error }) => !info && !error);
  const between = useMemo(() => readSeam(seam), [seam]);
  const key = JSON.stringify([ready.map(({ id }) => id), seam, even, settings]);
  const { run, cancel, read } = useJob("joinAudio");
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );
  const durations = ready.map(({ info }) => info.duration);
  const isEnough = ready.length > 1;
  const isShortened =
    isEnough &&
    between.how === "blend" &&
    blendLength(between, durations) < between.seconds;

  /** Joins the recordings. */
  const start = async () => {
    const job = {
      sources: ready.map(({ file, pcm }) => ({ file, pcm })),
      stem: `${stemOf(ready[0].file.name)}-joined`,
      settings,
      between,
      even,
    };
    setWork({ key, job });
    await run(job);
  };

  const isEmpty = !media.entries.length;
  return (
    <div className="space-y-5">
      <MediaDrop
        need="sound"
        multiple
        isEmpty={isEmpty}
        samples={2}
        onFiles={media.add}
      />
      {!isEmpty && (
        <>
          <ClipList
            entries={media.entries}
            disabled={busy}
            onMove={media.move}
            onRemove={media.remove}
          />
          <div className="space-y-2">
            <OptionBar>
              <InlineSelect
                label="In between"
                value={seam}
                options={SEAMS}
                onChange={setSeam}
              />
              <Checkbox
                label="Make all equally loud"
                checked={even}
                onChange={(event) => setEven(event.target.checked)}
              />
              <SoundOptions value={settings} onChange={setSettings} />
            </OptionBar>
            <SoundHint kind={settings.kind} />
          </div>
          <p role="status" className="text-sm text-muted tabular-nums">
            {isEnough
              ? `${ready.length} recordings, ${writeTime(joinedLength(durations, between))} in all.${
                  isShortened
                    ? " The blend is shorter than chosen, because one recording is very short."
                    : ""
                }`
              : isOpening
                ? "Opening the files…"
                : "Add at least two recordings."}
          </p>
          {busy ? (
            <Progress label="Joining" progress={progress} onCancel={cancel} />
          ) : (
            <Button
              size="lg"
              disabled={!isEnough || isOpening}
              onClick={() => void start()}
            >
              <Combine aria-hidden="true" />
              Join audio
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && <MadeMediaPanel made={output} />}
        </>
      )}
    </div>
  );
};

export default AudioJoiner;
