"use client";

import { useState } from "react";
import { FileArchive, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { useTask } from "@/tools/pdf/_kit/use-task";

import { ArchiveContents, type ArchiveActions } from "../_kit/archive-contents";
import { FolderDrop } from "../_kit/folder-drop";
import { NAME_ENCODINGS, type NameEncoding } from "../_kit/name-encoding";
import { Progress } from "../_kit/progress";
import { runJob } from "../_kit/run-job";
import { splitName } from "../_kit/safe-path";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import type { ZipListing } from "../_kit/zip-read";

type Opened = { file: File; encoding: NameEncoding };

/** Takes files out of a ZIP. */
const actionsFor = ({ file, encoding }: Opened): ArchiveActions => ({
  unpack: async ({ indexes, password }, options) => ({
    made: await runJob(
      "unpack",
      { source: { file, encoding, password }, indexes },
      options,
    ),
  }),
  toFolder: ({ indexes, password, target, name }, options) =>
    runJob(
      "unpackToFolder",
      { source: { file, encoding, password }, indexes, target, name },
      options,
    ),
  toZip: async ({ indexes, password, name }, options) => ({
    made: await runJob(
      "rewrite",
      { source: { file, encoding, password }, indexes, name },
      options,
    ),
  }),
});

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
        <ArchiveContents
          key={`${opened.encoding}-${opened.file.name}-${opened.file.lastModified}`}
          name={opened.file.name}
          stem={splitName(opened.file.name)[0]}
          size={opened.file.size}
          entries={listing.entries}
          comment={listing.comment}
          kind="ZIP"
          actions={actionsFor(opened)}
        />
      )}
    </div>
  );
};

export default ZipExtractor;
