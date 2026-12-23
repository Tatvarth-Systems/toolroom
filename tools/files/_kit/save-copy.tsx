"use client";

import { useState } from "react";
import { FileArchive, FolderDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { useTask } from "@/tools/pdf/_kit/use-task";

import { MadeFiles } from "./made-files";
import { Progress } from "./progress";
import { runJob } from "./run-job";
import { canPickFolder, pickFolder } from "./save-files";
import type { MadeFile, PlacedFile } from "./types";

type Work = {
  files: readonly PlacedFile[];
  folders?: readonly string[];
  name: string;
  target?: FileSystemDirectoryHandle;
};
type Outcome = { zip?: MadeFile; message?: string };

/** Saves files under their new paths: as a ZIP, or as a new folder where the browser allows it. */
export const SaveCopy = ({
  files,
  folders,
  folderOnly = false,
  name,
  disabled = false,
}: {
  files: readonly PlacedFile[];
  /** Folders to make even if they stay empty. */
  folders?: readonly string[];
  /** Leaves out the ZIP, for files that are saved in another way too. */
  folderOnly?: boolean;
  /** Name of the ZIP or the folder, without an ending. */
  name: string;
  disabled?: boolean;
}) => {
  const canPick = useHydrated() && canPickFolder();
  const [work, setWork] = useState<Work | null>(null);
  const { run, cancel, read } = useTask<Work, Outcome>(
    async (
      { files: chosen, folders: extra, name: called, target },
      options,
    ) => {
      if (!target)
        return {
          zip: await runJob(
            "zip",
            {
              files: chosen,
              folders: extra,
              name: `${called}.zip`,
              compress: false,
            },
            options,
          ),
        };
      const { count, folder } = await runJob(
        "copy",
        { files: chosen, folders: extra, target, name: called },
        options,
      );
      return {
        message: `${count ? pluralize(count, "file") : pluralize(extra?.length ?? 0, "folder")} saved in the new folder “${folder}”.`,
      };
    },
  );
  // An outcome made from other files or under another name is out of date.
  const current =
    work?.files === files && work.folders === folders && work.name === name
      ? work
      : null;
  const { busy, progress, output, error } = read(current);

  /** Starts saving. */
  const start = async (target?: FileSystemDirectoryHandle) => {
    const next: Work = { files, folders, name, target };
    setWork(next);
    const outcome = await run(next);
    if (outcome?.zip) downloadBlob(outcome.zip.data, outcome.zip.name);
  };

  /** Asks for a folder and saves into it. */
  const startInFolder = async () => {
    const target = await pickFolder().catch(() => undefined);
    if (target) await start(target);
  };

  const blocked = disabled || !(files.length || folders?.length);
  if (folderOnly && !canPick) return null;
  return (
    <div className="space-y-3">
      {busy ? (
        <Progress
          label={
            work?.target
              ? "Copying into the folder"
              : "Putting the ZIP together"
          }
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          {!folderOnly && (
            <Button size="lg" disabled={blocked} onClick={() => void start()}>
              <FileArchive aria-hidden="true" />
              Save as ZIP
            </Button>
          )}
          {canPick && (
            <Button
              size="lg"
              variant="secondary"
              disabled={blocked}
              onClick={() => void startInFolder()}
            >
              <FolderDown aria-hidden="true" />
              Save as a folder
            </Button>
          )}
        </div>
      )}
      {canPick && !folderOnly && files.length > 0 && (
        <p className="text-xs text-muted">
          A ZIP keeps the dates of your files. Files saved as a folder get the
          current date.
        </p>
      )}
      {error && <StatusLine error={error} />}
      {output?.message && <StatusLine success={output.message} />}
      {output?.zip && <MadeFiles saved files={[output.zip]} />}
    </div>
  );
};
