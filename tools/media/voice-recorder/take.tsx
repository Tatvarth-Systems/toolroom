"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";

import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import type { Recording } from "../_kit/recorder";
import { SoundHint, SoundOptions } from "../_kit/sound-options";
import type { Pcm } from "../_kit/types";
import { useAutoJob } from "../_kit/use-auto-job";
import type { SoundSettings } from "../_kit/write-sound";

export type Take = Recording & { id: number; pcm?: Pcm };

/** One finished recording, in the format the visitor wants. */
export const TakeCard = ({
  take: { file, pcm, seconds, isBroken },
  first,
  onSettings,
  onRemove,
}: {
  take: Take;
  /** Format to begin with. */
  first: SoundSettings;
  /** Tells about a new format, so that the next recording gets it as well. */
  onSettings: (settings: SoundSettings) => void;
  onRemove: () => void;
}) => {
  const [settings, setSettings] = useState(first);
  const stem = file.name.replace(/\.[^.]+$/, "");
  const { busy, progress, output, error, cancel } = useAutoJob(
    "convertAudio",
    useMemo(
      (): JobInput<"convertAudio"> => ({
        source: { file, pcm },
        stem,
        settings,
        keepTags: false,
      }),
      [file, pcm, stem, settings],
    ),
  );
  return (
    <li className="space-y-3 rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-sm font-medium">{stem}</p>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete ${stem}`}
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      <div className="space-y-2">
        <OptionBar>
          <SoundOptions
            value={settings}
            onChange={(next) => {
              setSettings(next);
              onSettings(next);
            }}
          />
        </OptionBar>
        <SoundHint kind={settings.kind} />
      </div>
      {isBroken && (
        <p className="text-sm text-warning">
          The browser broke off this recording. What was recorded until then is
          here.
        </p>
      )}
      {busy ? (
        <Progress
          label="Writing the file"
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        <>
          {error && <StatusLine error={error} />}
          <MadeMediaPanel
            made={
              output ?? {
                name: file.name,
                size: file.size,
                data: file,
                duration: seconds,
                notes: ["This is the recording as the browser wrote it."],
              }
            }
          />
        </>
      )}
    </li>
  );
};
