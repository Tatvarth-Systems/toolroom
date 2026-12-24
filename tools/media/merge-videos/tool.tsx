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
import { pickLargeTarget } from "../_kit/save-target";
import { evenSize } from "../_kit/sizes";
import { VideoSupport } from "../_kit/support";
import { unpackSound } from "../_kit/unpack-sound";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import { isOpen, useMedia } from "../_kit/use-media";
import { homeKind, type VideoKind } from "../_kit/video-formats";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

const SIZES = [
  { value: "first", label: "Like the first clip" },
  { value: "1920x1080", label: "16:9, wide" },
  { value: "1080x1920", label: "9:16, upright" },
  { value: "1080x1080", label: "1:1, square" },
] as const;

const FILLS = [
  { value: "blur", label: "Blurred video" },
  { value: "#000000", label: "Black" },
  { value: "#ffffff", label: "White" },
  { value: "cover", label: "Nothing, cut off the sides" },
] as const;

const JOINS = [
  { value: "0", label: "Straight cut" },
  { value: "0.3", label: "Short fade through black" },
  { value: "0.8", label: "Slow fade through black" },
] as const;

/** Merge Videos: joins clips into one video, without loss where they are alike. */
const MergeVideos = () => {
  const media = useMedia("picture");
  const [shape, setShape] = useState<(typeof SIZES)[number]["value"]>("first");
  const [fill, setFill] = useState<(typeof FILLS)[number]["value"]>("blur");
  const [join, setJoin] = useState<(typeof JOINS)[number]["value"]>("0");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [mute, setMute] = useState(false);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"mergeVideos">;
  } | null>(null);
  const [failure, setFailure] = useState<string>();

  const ready = media.entries.filter(isOpen);
  const isOpening = media.entries.some(({ info, error }) => !info && !error);
  const ids = ready.map(({ id }) => id).join();
  const kind: VideoKind =
    ready.length > 0 &&
    ready.every(({ info }) => homeKind(info.kind) === "webm")
      ? "webm"
      : "mp4";
  // Only a straight row of clips can be copied; everything else changes the pictures.
  const isPlain = shape === "first" && join === "0";
  const question = useMemo(
    () =>
      isPlain && !isOpening && ready.length > 1
        ? { files: ready.map(({ file }) => file), kind }
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `ids` stands for the clips and their order
    [ids, isPlain, isOpening, kind],
  );
  const alike = useAutoJob("matchClips", question);
  const copies = Boolean(question && alike.output?.match);

  const key = JSON.stringify([ids, shape, fill, join, quality, mute]);
  const { run, cancel, read } = useJob("mergeVideos");
  const current = work?.key === key ? work.job : null;
  const { busy, progress, output, error } = read(current);
  const [first] = ready;
  const firstSize = first && evenSize(first.info.video!);
  const [across, down] = shape.split("x").map(Number);
  const size = shape === "first" ? undefined : { width: across, height: down };
  const shown = size ?? firstSize;
  // Clips of the same shape fill the frame, so there is nothing to fill.
  const hasSpace =
    shown &&
    ready.some(({ info }) => {
      const { width, height } = info.video!;
      return Math.abs(width / height / (shown.width / shown.height) - 1) > 0.01;
    });

  /** Joins the clips. */
  const start = async () => {
    setFailure(undefined);
    const stem = `${stemOf(first.file.name)}-merged`;
    try {
      const handle = await pickLargeTarget(
        ready.reduce((sum, { file }) => sum + file.size, 0),
        `${stem}.${kind}`,
      );
      if (handle === null) return;
      const clips = [];
      for (const { file, info } of ready)
        clips.push({
          file,
          pcm:
            !mute && info.audio && !info.audio.readable
              ? await unpackSound(file, info.audio)
              : undefined,
        });
      const job = {
        clips,
        kind,
        stem,
        copies,
        size,
        fill,
        quality,
        fade: Number(join),
        mute,
        handle,
      } as const;
      setWork({ key, job });
      await run(job);
    } catch (problem) {
      setFailure((problem as Error).message);
    }
  };

  const isEmpty = !media.entries.length;
  return (
    <div className="space-y-5">
      <VideoSupport />
      <MediaDrop
        need="picture"
        multiple
        isEmpty={isEmpty}
        samples={2}
        onFiles={media.add}
      />
      {!isEmpty && (
        <>
          <ClipList
            entries={media.entries}
            hasPictures
            disabled={busy}
            onMove={media.move}
            onRemove={media.remove}
          />
          <OptionBar>
            <InlineSelect
              label="Shape"
              value={shape}
              options={SIZES}
              onChange={setShape}
            />
            {hasSpace && (
              <InlineSelect
                label="Fill the space with"
                value={fill}
                options={FILLS}
                onChange={setFill}
              />
            )}
            <InlineSelect
              label="Between clips"
              value={join}
              options={JOINS}
              onChange={setJoin}
            />
            {!copies && (
              <InlineSelect
                label="Quality"
                value={quality}
                options={VIDEO_QUALITIES}
                onChange={setQuality}
              />
            )}
            <Checkbox
              label="Without sound"
              checked={mute}
              onChange={(event) => setMute(event.target.checked)}
            />
          </OptionBar>
          <p role="status" className="text-sm text-muted tabular-nums">
            {ready.length < 2
              ? isOpening
                ? "Opening the clips…"
                : "Add at least two clips."
              : alike.busy
                ? "Comparing the clips…"
                : `${ready.length} clips, ${writeTime(ready.reduce((sum, { info }) => sum + info.duration, 0))} in all, ${shown!.width} × ${shown!.height} pixels. ${
                    copies
                      ? "They are alike, so the picture is copied without any loss."
                      : "The picture is written anew."
                  }`}
          </p>
          {busy ? (
            <Progress label="Merging" progress={progress} onCancel={cancel} />
          ) : (
            <Button
              size="lg"
              disabled={ready.length < 2 || isOpening || alike.busy}
              onClick={() => void start()}
            >
              <Combine aria-hidden="true" />
              Merge videos
            </Button>
          )}
          {(error ?? failure) && <StatusLine error={error ?? failure} />}
          {output && <MadeMediaPanel made={output} />}
        </>
      )}
    </div>
  );
};

export default MergeVideos;
