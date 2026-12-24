"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";

import { stemOf } from "./describe";
import type { SoundEdit } from "./edit-sound";
import type { JobInput } from "./jobs";
import { MadeMediaPanel } from "./made-media";
import { FIRST_SOUND, SoundHint, SoundOptions } from "./sound-options";
import { useJob } from "./use-job";
import type { OpenMedia } from "./use-media";

/** Format options, the button that starts the work, its progress and the finished file. */
export const SoundAction = ({
  entry: { file, pcm },
  edit,
  suffix,
  label,
  busyLabel,
  icon: Icon,
  disabled = false,
}: {
  entry: OpenMedia;
  edit: SoundEdit;
  /** Added to the name of the new file. */
  suffix: string;
  label: string;
  busyLabel: string;
  icon: LucideIcon;
  /** Whether there is nothing to do yet. */
  disabled?: boolean;
}) => {
  const [settings, setSettings] = useState(FIRST_SOUND);
  // Edits are plain data, so their text tells whether a result still belongs to them.
  const key = useMemo(() => JSON.stringify([edit, settings]), [edit, settings]);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"editSound">;
  } | null>(null);
  const { run, cancel, read } = useJob("editSound");
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );

  /** Makes the new file. */
  const start = async () => {
    const job = {
      source: { file, pcm },
      stem: `${stemOf(file.name)}-${suffix}`,
      settings,
      edit,
    };
    setWork({ key, job });
    await run(job);
  };

  return (
    <>
      <div className="space-y-2">
        <OptionBar>
          <SoundOptions value={settings} onChange={setSettings} />
        </OptionBar>
        <SoundHint kind={settings.kind} />
      </div>
      {busy ? (
        <Progress label={busyLabel} progress={progress} onCancel={cancel} />
      ) : (
        <Button size="lg" disabled={disabled} onClick={() => void start()}>
          <Icon aria-hidden="true" />
          {label}
        </Button>
      )}
      {error && <StatusLine error={error} />}
      {output && <MadeMediaPanel made={output} />}
    </>
  );
};
