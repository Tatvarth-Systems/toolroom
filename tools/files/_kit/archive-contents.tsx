"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, FileArchive, FolderDown, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { useTask } from "@/tools/pdf/_kit/use-task";
import { SecretField } from "@/tools/security/_kit/secret-field";

import { EntryPreview } from "./entry-preview";
import { Failures } from "./failures";
import { FileTree } from "./file-tree";
import { inspectEntries } from "./inspect";
import { Progress } from "./progress";
import { isSystemFile } from "./safe-path";
import { canPickFolder, pickFolder, saveEach } from "./save-files";
import type { Entry, Failure, MadeFile, Report } from "./types";

/** Most files that are saved one by one; browsers block long rows of downloads. */
const MOST_DOWNLOADS = 30;

type How = "folder" | "each" | "zip" | "preview";

/** What is to be done with some files of an archive. */
type Work = {
  how: How;
  indexes: readonly number[];
  password: string;
  target?: FileSystemDirectoryHandle;
};

type Outcome = {
  message: string;
  preview?: MadeFile;
  failed?: readonly Failure[];
};

type JobOptions = { report: Report; signal: AbortSignal };

type Request = { indexes: readonly number[]; password?: string };

/** How files are taken out of an archive. ZIPs and other archives use different engines. */
export type ArchiveActions = {
  unpack: (
    request: Request,
    options: JobOptions,
  ) => Promise<{ made: MadeFile[]; failed?: Failure[] }>;
  toFolder: (
    request: Request & { target: FileSystemDirectoryHandle; name: string },
    options: JobOptions,
  ) => Promise<{ folder: string; count: number; failed?: Failure[] }>;
  toZip: (
    request: Request & { name: string },
    options: JobOptions,
  ) => Promise<{ made: MadeFile; failed?: Failure[] }>;
};

/** What the bar says while files are unpacked. */
const BUSY_LABELS: Record<How, string> = {
  folder: "Unpacking into your folder",
  each: "Unpacking",
  zip: "Making the ZIP",
  preview: "Opening the file",
};

type ArchiveContentsProps = {
  /** File name of the archive. */
  name: string;
  /** Name for the new folder or ZIP. */
  stem: string;
  /** Size of the archive. */
  size: number;
  entries: readonly Entry[];
  comment: string;
  /** What to call it, e.g. "ZIP". */
  kind: string;
  /** The password, when it was needed to see the names already. */
  password?: string;
  actions: ArchiveActions;
};

/** The contents of an opened archive, with everything that can be done with them. */
export const ArchiveContents = ({
  name,
  stem,
  size,
  entries,
  comment,
  kind,
  password: known,
  actions,
}: ArchiveContentsProps) => {
  const hydrated = useHydrated();
  const [withSystem, setWithSystem] = useState(false);
  const [password, setPassword] = useState(known ?? "");
  const [trusted, setTrusted] = useState(false);
  const [work, setWork] = useState<Work | null>(null);
  const [preview, setPreview] = useState<MadeFile>();

  const systemCount = useMemo(
    () =>
      entries.filter(({ path, folder }) => !folder && isSystemFile(path))
        .length,
    [entries],
  );
  const shown = useMemo(
    () =>
      withSystem ? entries : entries.filter(({ path }) => !isSystemFile(path)),
    [entries, withSystem],
  );
  const items = useMemo(
    () =>
      shown.map((entry: Entry) => ({
        id: entry.index,
        path: entry.path,
        size: entry.size,
        folder: entry.folder,
        modified: entry.modified,
        note: entry.locked ? "locked" : undefined,
      })),
    [shown],
  );
  const [selected, setSelected] = useState<ReadonlySet<number>>(
    () => new Set(items.map(({ id }) => id)),
  );
  const found = useMemo(() => inspectEntries(shown), [shown]);
  const chosen = shown.filter(
    ({ index, folder }) => !folder && selected.has(index),
  );
  const chosenSize = chosen.reduce((sum, { size }) => sum + size, 0);
  const canPick = hydrated && canPickFolder();

  const { run, cancel, read } = useTask<Work, Outcome>(
    async ({ how, indexes, target, password: secret }, options) => {
      const request = { indexes, password: secret || undefined };
      const jobOptions = options as JobOptions;
      if (how === "folder") {
        const { folder, count, failed } = await actions.toFolder(
          { ...request, target: target!, name: stem },
          jobOptions,
        );
        return {
          message: `${pluralize(count, "file")} saved in the new folder “${folder}”.`,
          failed,
        };
      }
      if (how === "zip") {
        const { made, failed } = await actions.toZip(
          { ...request, name: `${stem}-files.zip` },
          jobOptions,
        );
        downloadBlob(made.data, made.name);
        return { message: `Saved as ${made.name}.`, failed };
      }
      const { made, failed } = await actions.unpack(request, jobOptions);
      if (how === "preview") return { message: "", preview: made[0] };
      await saveEach(made);
      return { message: `${pluralize(made.length, "file")} saved.`, failed };
    },
  );
  const { busy, progress, output, error } = read(work);

  /** Starts a job on some of the files. */
  const start = async (
    how: How,
    indexes: readonly number[],
    target?: FileSystemDirectoryHandle,
  ) => {
    const next: Work = { how, indexes, password, target };
    setWork(next);
    const outcome = await run(next);
    if (outcome?.preview) setPreview(outcome.preview);
  };

  /** Asks for a folder and unpacks into it. */
  const saveToFolder = async () => {
    const target = await pickFolder().catch(() => undefined);
    if (target) await start("folder", [...selected], target);
  };

  const needsPassword = chosen.some(({ locked }) => locked) && password === "";
  const blocked = busy || !chosen.length || (found.bomb && !trusted);
  const indexes = chosen.map(({ index }) => index);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm">
          <span className="font-medium">{pluralize(found.files, "file")}</span>
          <span className="text-muted">
            {" "}
            · {formatBytes(found.size)} unpacked
          </span>
        </p>
        {items.length > 0 && (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelected(new Set(items.map(({ id }) => id)))}
            >
              Choose all
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelected(new Set())}
            >
              Choose none
            </Button>
          </div>
        )}
      </div>

      <FileTree
        items={items}
        label={`Contents of ${name}`}
        selected={selected}
        onSelect={setSelected}
        onOpen={(id) => void start("preview", [id])}
        actions={(row) =>
          !row.folder && (
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label={`Download ${row.name}`}
              disabled={busy}
              onClick={() => void start("each", row.ids)}
            >
              <Download aria-hidden="true" />
            </Button>
          )
        }
      />

      {systemCount > 0 && (
        <Checkbox
          label={`Show ${pluralize(systemCount, "hidden system file")} from macOS or Windows`}
          checked={withSystem}
          onChange={() => {
            setWithSystem(!withSystem);
          }}
        />
      )}
      {comment && (
        <p className="text-sm text-muted">
          <span className="font-medium text-foreground">Comment: </span>
          <span className="break-words whitespace-pre-wrap">{comment}</span>
        </p>
      )}
      {found.programs.length > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <span>
            {found.programs.length === 1
              ? `“${found.programs[0]}” can run as a program.`
              : `${found.programs.length} files can run as programs, such as “${found.programs[0]}”.`}{" "}
            Open such files only when you know who sent them. The{" "}
            <Link
              href="/tools/file-type-checker"
              className="font-medium underline underline-offset-2"
            >
              File Type Checker
            </Link>{" "}
            shows what a file really is.
          </span>
        </p>
      )}
      {found.bomb && (
        <div className="space-y-2 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
          <p>
            This {formatBytes(size)} archive says that it unpacks to{" "}
            {formatBytes(found.size)}. Some files are made like this to fill up
            a disk.
          </p>
          <Checkbox
            label="I know where it comes from"
            checked={trusted}
            onChange={() => setTrusted(!trusted)}
          />
        </div>
      )}
      {found.locked && !known && (
        <div className="max-w-md">
          <SecretField
            label={`Password of the ${kind}`}
            value={password}
            onChange={setPassword}
            hint="Files marked “locked” need it. It stays on this device."
          />
        </div>
      )}

      {busy ? (
        <Progress
          label={BUSY_LABELS[work!.how]}
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {canPick ? (
              <Button
                size="lg"
                disabled={blocked || needsPassword}
                onClick={() => void saveToFolder()}
              >
                <FolderDown aria-hidden="true" />
                Unpack into a folder
              </Button>
            ) : (
              <Button
                size="lg"
                disabled={
                  blocked || needsPassword || chosen.length > MOST_DOWNLOADS
                }
                onClick={() => void start("each", indexes)}
              >
                <Download aria-hidden="true" />
                {chosen.length === 1
                  ? "Download 1 file"
                  : `Download ${chosen.length} files`}
              </Button>
            )}
            <Button
              variant="secondary"
              size="lg"
              disabled={blocked || needsPassword}
              onClick={() => void start("zip", [...selected])}
            >
              <FileArchive aria-hidden="true" />
              {found.locked ? "Save as unlocked ZIP" : "Save chosen as ZIP"}
            </Button>
          </div>
          <p className="text-sm text-muted">
            {!chosen.length
              ? "Tick the files you want."
              : needsPassword
                ? "Enter the password first."
                : `${pluralize(chosen.length, "file")} chosen, ${formatBytes(chosenSize)}.`}
            {!canPick &&
              chosen.length > MOST_DOWNLOADS &&
              ` Browsers allow only a few downloads at once, so tick up to ${MOST_DOWNLOADS} files.`}
          </p>
        </div>
      )}
      <StatusLine error={error} success={output?.message} />
      {output?.failed && <Failures items={output.failed} />}
      {preview && (
        <EntryPreview file={preview} onClose={() => setPreview(undefined)} />
      )}
    </div>
  );
};
