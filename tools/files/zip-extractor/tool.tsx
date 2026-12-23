"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  FileArchive,
  FolderDown,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { pluralize } from "@/lib/utils";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { useTask } from "@/tools/pdf/_kit/use-task";
import { SecretField } from "@/tools/security/_kit/secret-field";

import { EntryPreview } from "../_kit/entry-preview";
import { FileTree } from "../_kit/file-tree";
import { FolderDrop } from "../_kit/folder-drop";
import { NAME_ENCODINGS, type NameEncoding } from "../_kit/name-encoding";
import { Progress } from "../_kit/progress";
import { runJob } from "../_kit/run-job";
import { isSystemFile, splitName } from "../_kit/safe-path";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import { canPickFolder, pickFolder, saveEach } from "../_kit/save-files";
import type { Entry, MadeFile, Report } from "../_kit/types";
import type { ZipListing } from "../_kit/zip-read";
import { inspectEntries } from "./logic";

/** Most files that are saved one by one; browsers block long rows of downloads. */
const MOST_DOWNLOADS = 30;

type Opened = { file: File; encoding: NameEncoding };

type Work = {
  how: "folder" | "each" | "zip" | "preview";
  indexes: readonly number[];
  password: string;
  target?: FileSystemDirectoryHandle;
};
type Outcome = { message: string; preview?: MadeFile };

/** What the bar says while files are unpacked. */
const BUSY_LABELS: Record<Work["how"], string> = {
  folder: "Unpacking into your folder",
  each: "Unpacking",
  zip: "Making the ZIP",
  preview: "Opening the file",
};

/** The contents of an opened ZIP, with everything that can be done with them. */
const Contents = ({
  opened,
  listing,
}: {
  opened: Opened;
  listing: ZipListing;
}) => {
  const { file, encoding } = opened;
  const { entries, comment } = listing;
  const hydrated = useHydrated();
  const [withSystem, setWithSystem] = useState(false);
  const [password, setPassword] = useState("");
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
  const stem = splitName(file.name)[0];

  const { run, cancel, read } = useTask<Work, Outcome>(
    async ({ how, indexes, target, password: secret }, options) => {
      const source = { file, encoding, password: secret || undefined };
      const opts = options as { report: Report; signal: AbortSignal };
      if (how === "folder") {
        const { folder, count } = await runJob(
          "unpackToFolder",
          { source, indexes, target: target!, name: stem },
          opts,
        );
        return {
          message: `${pluralize(count, "file")} saved in the new folder “${folder}”.`,
        };
      }
      if (how === "zip") {
        const made = await runJob(
          "rewrite",
          { source, indexes, name: `${stem}-files.zip` },
          opts,
        );
        downloadBlob(made.data, made.name);
        return { message: `Saved as ${made.name}.` };
      }
      const made = await runJob("unpack", { source, indexes }, opts);
      if (how === "preview") return { message: "", preview: made[0] };
      await saveEach(made);
      return { message: `${pluralize(made.length, "file")} saved.` };
    },
  );
  const { busy, progress, output, error } = read(work);

  /** Starts a job on some of the files. */
  const start = async (
    how: Work["how"],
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
        label={`Contents of ${file.name}`}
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
            This {formatBytes(file.size)} ZIP says that it unpacks to{" "}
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
      {found.locked && (
        <div className="max-w-md">
          <SecretField
            label="Password of the ZIP"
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
      {preview && (
        <EntryPreview file={preview} onClose={() => setPreview(undefined)} />
      )}
    </div>
  );
};

/** ZIP Extractor: shows what is in a ZIP and takes out all of it or some files. */
const ZipExtractor = () => {
  const [opened, setOpened] = useState<Opened | null>(null);
  const { run, cancel, read } = useTask<Opened, ZipListing>((input, options) =>
    runJob("list", input, options),
  );
  const { busy, output: listing, error } = read(opened);

  /** Opens a ZIP, or the same one with its names read differently. */
  const open = (file: File, encoding: NameEncoding = "auto") => {
    const next = { file, encoding };
    setOpened(next);
    void run(next);
  };

  /** Makes a small ZIP and opens it. */
  const openSample = async () => {
    const made = await runJob("zip", {
      files: sampleFiles(),
      name: "goa-trip.zip",
      compress: true,
    });
    open(new File([made.data], made.name));
  };

  if (!opened)
    return (
      <FolderDrop
        multiple={false}
        folders={false}
        onFiles={([{ file }]) => open(file)}
        title="Drop a ZIP file here"
        hint="It is opened on this device, not uploaded."
        className="py-12"
      >
        <SampleButton onClick={() => void openSample()} />
      </FolderDrop>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
        <p className="flex min-w-0 flex-[1_1_15rem] items-center gap-2 text-sm">
          <FileArchive
            className="size-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <span className="font-medium break-all">{opened.file.name}</span>
          <span className="shrink-0 text-muted">
            {formatBytes(opened.file.size)}
          </span>
        </p>
        <InlineSelect
          label="File names"
          value={opened.encoding}
          options={NAME_ENCODINGS}
          onChange={(encoding) => open(opened.file, encoding)}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            cancel();
            setOpened(null);
          }}
        >
          <RotateCcw aria-hidden="true" />
          Another ZIP
        </Button>
      </div>
      {busy && <Progress label="Reading the ZIP" onCancel={cancel} />}
      {error && <StatusLine error={error} />}
      {listing && (
        <Contents
          key={`${opened.encoding}-${opened.file.name}-${opened.file.lastModified}`}
          opened={opened}
          listing={listing}
        />
      )}
    </div>
  );
};

export default ZipExtractor;
