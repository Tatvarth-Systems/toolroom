"use client";

import { useState } from "react";
import { Headphones, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";

import type { SoundEdit } from "./edit-sound";
import type { JobInput } from "./jobs";
import type { Range } from "./types";
import { useFileUrl } from "./use-file-url";
import { useJob } from "./use-job";
import type { OpenMedia } from "./use-media";

/** Length of the part to listen to first, in seconds. */
const TASTE = 10;

/** Lets people hear a change on a short part, from where the player is, before all of it is worked on. */
export const Taste = ({
  entry: { file, pcm, info },
  now,
  editFor,
  label,
  disabled = false,
  onListen,
}: {
  entry: OpenMedia;
  /** Where the player is, in seconds. */
  now: number;
  /** The change, for only a part of the recording. */
  editFor: (range: Range) => SoundEdit;
  /** Names the player of the part. */
  label: string;
  disabled?: boolean;
  /** Stops the original. */
  onListen: () => void;
}) => {
  const { duration } = info;
  // The part itself is no setting: moving the player doesn't make a finished part wrong.
  const key = JSON.stringify(editFor({ start: 0, end: 0 }));
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"editSound">;
  } | null>(null);
  const { run, read } = useJob("editSound");
  const { busy, output, error } = read(work?.key === key ? work.job : null);
  const url = useFileUrl(output?.data);

  /** Changes the part. */
  const listen = async () => {
    onListen();
    const start = Math.max(0, Math.min(now, duration - TASTE));
    const job: JobInput<"editSound"> = {
      source: { file, pcm },
      stem: "part",
      settings: { kind: "wav", kbps: 192, bits: 16 },
      edit: editFor({ start, end: Math.min(duration, start + TASTE) }),
    };
    setWork({ key, job });
    await run(job);
  };

  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        disabled={busy || disabled}
        onClick={() => void listen()}
      >
        {busy ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : (
          <Headphones aria-hidden="true" />
        )}
        {duration > TASTE ? "Listen to 10 seconds first" : "Listen first"}
      </Button>
      {url && (
        <audio
          src={url}
          controls
          autoPlay
          aria-label={label}
          className="w-full"
        />
      )}
      {error && <StatusLine error={error} />}
    </div>
  );
};
