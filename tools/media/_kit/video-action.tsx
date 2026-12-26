"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";

import type { VideoChange, VideoJob } from "./convert-video";
import { stemOf } from "./describe";
import { MadeMediaPanel } from "./made-media";
import type { MusicPlan } from "./mix-music";
import { SOUND_UNREADABLE } from "./problem-texts";
import { pickLargeTarget } from "./save-target";
import { unpackSound } from "./unpack-sound";
import { useJob } from "./use-job";
import type { OpenMedia } from "./use-media";
import { changedKind, homeKind } from "./video-formats";

/** The button that makes the new video, with progress and result. A result disappears when a setting changes. */
export const VideoAction = ({
  entry: { file, info },
  change,
  suffix,
  label,
  busyLabel,
  icon: Icon,
  disabled,
  share = 1,
  music,
}: {
  entry: OpenMedia;
  /** What becomes different, as plain data. */
  change: VideoChange;
  /** Added to the file name. */
  suffix: string;
  label: string;
  busyLabel: string;
  icon: LucideIcon;
  disabled?: boolean;
  /** Expected size compared with the original, to decide whether the result fits into memory. */
  share?: number;
  /** Sound to add. */
  music?: { entry: OpenMedia; plan: MusicPlan };
}) => {
  const key = JSON.stringify([change, music?.entry.id, music?.plan]);
  const [work, setWork] = useState<{ key: string; job: VideoJob } | null>(null);
  const [failure, setFailure] = useState<{ key: string; text: string }>();
  const { run, cancel, read } = useJob("convertVideo");
  const current = useMemo(
    () => (work?.key === key ? work.job : null),
    [work, key],
  );
  const { busy, progress, output, error } = read(current);

  /** Asks where to save if needed, then makes the video. */
  const start = async () => {
    setFailure(undefined);
    const stem = `${stemOf(file.name)}-${suffix}`;
    const kind = change.asIs ? homeKind(info.kind) : changedKind(info.kind);
    try {
      const handle = await pickLargeTarget(
        file.size * share,
        `${stem}.${kind}`,
      );
      if (handle === null) return;
      const needsSound =
        info.audio &&
        !change.mute &&
        Boolean(
          change.speed ?? change.cover ?? (music && music.plan.original > 0),
        );
      const pcm =
        needsSound && !info.audio!.readable
          ? await unpackSound(file, info.audio)
          : undefined;
      if (needsSound && !info.audio!.readable && !pcm)
        throw new Error(SOUND_UNREADABLE);
      const job: VideoJob = {
        ...change,
        file,
        kind,
        stem,
        pcm,
        handle,
        ...(music && {
          music: {
            file: music.entry.file,
            pcm: music.entry.pcm,
            plan: music.plan,
          },
        }),
      };
      setWork({ key, job });
      await run(job);
    } catch (problem) {
      setFailure({ key, text: (problem as Error).message });
    }
  };

  const problem = error ?? (failure?.key === key ? failure.text : undefined);
  return (
    <>
      {busy ? (
        <Progress label={busyLabel} progress={progress} onCancel={cancel} />
      ) : (
        <Button size="lg" disabled={disabled} onClick={() => void start()}>
          <Icon aria-hidden="true" />
          {label}
        </Button>
      )}
      {problem && <StatusLine error={problem} />}
      {output && <MadeMediaPanel made={output} />}
    </>
  );
};
