"use client";

import { useState, type ReactNode } from "react";
import { FileArchive, LockOpen, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { useTask } from "@/tools/pdf/_kit/use-task";
import { SecretField } from "@/tools/security/_kit/secret-field";

import { ArchiveContents, type ArchiveActions } from "./archive-contents";
import type { ArchiveListing, ArchiveSource } from "./archive-read";
import { FolderDrop } from "./folder-drop";
import { NEEDS_PASSWORD, WRONG_PASSWORD } from "./problems";
import { Progress } from "./progress";
import { runJob } from "./run-job";
import { baseName } from "./safe-path";
import { sampleFiles } from "./sample";
import { SampleButton } from "./sample-button";
import type { PlacedFile } from "./types";
import { groupParts, missingParts, type PartSet } from "./volumes";

type Opened = { set: PartSet; password?: string };

/** Takes files out of an archive that 7-Zip reads. */
const actionsFor = (source: ArchiveSource): ArchiveActions => ({
  unpack: async ({ indexes, password }, options) => {
    const { files, failed } = await runJob(
      "unpackArchive",
      { source: { ...source, password }, indexes },
      options,
    );
    if (!files.length && failed.length) throw new Error(failed[0].reason);
    return {
      made: files.map(({ path, file }) => ({
        name: baseName(path),
        data: file,
      })),
      failed,
    };
  },
  toFolder: ({ indexes, password, target, name }, options) =>
    runJob(
      "unpackArchiveToFolder",
      { source: { ...source, password }, indexes, target, name },
      options,
    ),
  toZip: ({ indexes, password, name }, options) =>
    runJob(
      "archiveToZip",
      { source: { ...source, password }, indexes, name },
      options,
    ),
});

/** Opens an archive of any kind, shows what is in it and takes files out. */
export const ArchiveOpener = ({
  title,
  hint,
  sample = false,
}: {
  title: string;
  hint: ReactNode;
  /** Offers a small 7z to try. */
  sample?: boolean;
}) => {
  const [opened, setOpened] = useState<Opened | null>(null);
  const [password, setPassword] = useState("");
  const [refused, setRefused] = useState("");
  const { run, cancel, read } = useTask<Opened, ArchiveListing>(
    ({ set, password: secret }, options) =>
      runJob("listArchive", { files: set.files, password: secret }, options),
  );
  const { busy, progress, output: listing, error } = read(opened);
  const locked = error === NEEDS_PASSWORD || error === WRONG_PASSWORD;

  /** Reads what is in an archive. */
  const open = (next: Opened) => {
    setOpened(next);
    void run(next);
  };

  /** Opens what was added, if it is a single archive with all of its parts. */
  const add = (files: readonly PlacedFile[]) => {
    const sets = groupParts(files.map(({ file }) => file));
    const problem =
      sets.length > 1
        ? "These are several archives. Open one at a time, or convert them all at once with the Archive Converter."
        : missingParts(sets[0]);
    setRefused(problem);
    if (problem) return;
    setPassword("");
    open({ set: sets[0] });
  };

  /** Makes a small 7z and opens it. */
  const openSample = async () => {
    const made = await runJob("packArchive", {
      files: sampleFiles(),
      name: "goa-trip.7z",
      to: "7z",
    });
    open({ set: groupParts([new File([made.data], made.name)])[0] });
  };

  if (!opened)
    return (
      <div className="space-y-3">
        <FolderDrop
          folders={false}
          archives
          onFiles={add}
          title={title}
          hint={hint}
          className="py-12"
        >
          {sample && <SampleButton onClick={() => void openSample()} />}
        </FolderDrop>
        <StatusLine error={refused} />
      </div>
    );

  const { files, stem } = opened.set;
  const size = files.reduce((sum, file) => sum + file.size, 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
        <p className="flex min-w-0 flex-[1_1_15rem] items-center gap-2 text-sm">
          <FileArchive
            className="size-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <span className="font-medium break-all">{files[0].name}</span>
          <span className="shrink-0 text-muted">
            {listing && `${listing.kind} · `}
            {files.length > 1 && `${files.length} parts · `}
            {formatBytes(size)}
          </span>
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            cancel();
            setOpened(null);
          }}
        >
          <RotateCcw aria-hidden="true" />
          Another archive
        </Button>
      </div>
      {busy && (
        <Progress
          label="Opening the archive"
          progress={progress}
          onCancel={() => {
            cancel();
            setOpened(null);
          }}
        />
      )}
      {error && !locked && <StatusLine error={error} />}
      {locked && !busy && (
        <form
          className="max-w-md space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (password) open({ set: opened.set, password });
          }}
        >
          <SecretField
            label="Password of the archive"
            value={password}
            onChange={setPassword}
            hint="Even the file names in this archive are locked. The password stays on this device."
            error={error === WRONG_PASSWORD ? error : undefined}
          />
          <Button type="submit" disabled={!password}>
            <LockOpen aria-hidden="true" />
            Open
          </Button>
        </form>
      )}
      {listing?.alone && (
        <p className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
          This is one part of a larger archive. Files that continue in another
          part can&apos;t be unpacked. Add all parts together to get everything.
        </p>
      )}
      {listing && (
        <>
          <ArchiveContents
            name={files[0].name}
            stem={stem}
            size={size}
            entries={listing.entries}
            comment={listing.comment}
            kind="archive"
            password={opened.password}
            actions={actionsFor(listing.source)}
          />
          {listing.links > 0 && (
            <p className="text-sm text-muted">
              {listing.links === 1
                ? "1 link to another file is left out."
                : `${listing.links} links to other files are left out.`}{" "}
              Links hold no content of their own.
            </p>
          )}
        </>
      )}
    </div>
  );
};
