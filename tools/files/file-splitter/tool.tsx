"use client";

import { useMemo, useState } from "react";
import { Scissors, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { useTask } from "@/tools/pdf/_kit/use-task";

import { amountOf } from "../_kit/amount";
import { FolderDrop } from "../_kit/folder-drop";
import { MadeFiles } from "../_kit/made-files";
import { Progress } from "../_kit/progress";
import { runJob } from "../_kit/run-job";
import { SampleButton } from "../_kit/sample-button";
import { SaveCopy } from "../_kit/save-copy";
import type { MadeFile } from "../_kit/types";
import {
  joinCommands,
  MOST_PARTS,
  planParts,
  readMegabytes,
  writeNote,
  type Part,
} from "./logic";

type Work = { file: File; parts: readonly Part[]; note: boolean };

const SIZES = [
  { value: "10", label: "10 MB" },
  { value: "25", label: "25 MB" },
  { value: "100", label: "100 MB" },
  { value: "500", label: "500 MB" },
  { value: "2000", label: "2 GB" },
  { value: "4000", label: "4 GB, for FAT32 sticks" },
  { value: "own", label: "Another size" },
  { value: "count", label: "A number of parts" },
];

/** Makes a file of 30 MB to try the tool with. */
const sampleFile = (): File =>
  new File([new Uint8Array(30_000_000)], "Sample video.mp4");

/** File Splitter: cuts a large file into parts that can be joined again. */
const FileSplitter = () => {
  const [file, setFile] = useState<File | null>(null);
  const [choice, setChoice] = useState("25");
  const [own, setOwn] = useState("50");
  const [count, setCount] = useState("3");
  const [note, setNote] = useState(true);

  const wanted = /^\d{1,3}$/.test(count.trim()) ? Number(count) : 0;
  const partSize = !file
    ? undefined
    : choice === "count"
      ? wanted > 0
        ? Math.max(1, Math.ceil(file.size / wanted))
        : undefined
      : readMegabytes(choice === "own" ? own : choice);
  const amount = file && partSize ? Math.ceil(file.size / partSize) : 0;
  const problem = !file
    ? ""
    : !file.size
      ? "This file is empty, so there is nothing to split."
      : !partSize
        ? choice === "count"
          ? "Enter a number of parts from 2 to 999."
          : "Enter a size, such as 50."
        : amount > MOST_PARTS
          ? `This would give more than ${MOST_PARTS} parts. Choose larger ones.`
          : amount < 2
            ? "The file fits into one part already. Choose a smaller size."
            : "";
  const work = useMemo<Work | null>(
    () =>
      file && partSize && !problem
        ? { file, parts: planParts(file.name, file.size, partSize), note }
        : null,
    [file, partSize, problem, note],
  );

  const { run, cancel, read } = useTask<Work, MadeFile[]>(
    async ({ file: whole, parts, note: withNote }, options) => {
      const made = parts.map(({ name, start, end }) => ({
        name,
        data: whole.slice(start, end),
      }));
      if (!withNote) return made;
      const crc = await runJob("checksum", { files: [whole] }, options);
      const text = writeNote({ name: whole.name, size: whole.size, crc });
      return [...made, { name: `${whole.name}.crc`, data: new Blob([text]) }];
    },
  );
  const { busy, progress, output, error } = read(work);
  const placed = useMemo(
    () =>
      (output ?? []).map(({ name, data }) => ({
        path: name,
        file: new File([data], name),
      })),
    [output],
  );
  const commands = work && joinCommands(work.file.name, work.parts);

  return (
    <div className="space-y-5">
      {!file ? (
        <FolderDrop
          onFiles={([first]) => setFile(first.file)}
          multiple={false}
          folders={false}
          title="Drop a file to split"
          hint="Any kind of file, also several gigabytes. Nothing is uploaded."
          className="py-12"
        >
          <SampleButton onClick={() => setFile(sampleFile())} />
        </FolderDrop>
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm">
            <p className="min-w-0 flex-1">
              <span className="font-medium wrap-anywhere">{file.name}</span>
              <span className="text-muted"> · {formatBytes(file.size)}</span>
            </p>
            <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
              <X aria-hidden="true" />
              Another file
            </Button>
          </div>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <SelectField
              label="Size of each part"
              value={choice}
              onChange={setChoice}
              options={SIZES}
              hint="Counts a million bytes per MB, to stay safely below limits. Lists that count in 1,024s show 25 MB as 23.84 MB."
            />
            {choice === "own" && (
              <NumberField
                label="Your size"
                suffix="MB"
                value={own}
                onChange={setOwn}
              />
            )}
            {choice === "count" && (
              <NumberField label="Parts" value={count} onChange={setCount} />
            )}
          </div>
          <div>
            <Checkbox
              label="Add a small file to check the joined result"
              checked={note}
              onChange={() => setNote(!note)}
            />
            <p className="mt-1 text-xs text-muted">
              It holds the name, the size and a checksum of the whole file.
              Needs one pass through the file.
            </p>
          </div>
          {problem ? (
            <StatusLine error={problem} />
          ) : busy ? (
            <Progress
              label="Working out the checksum"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            !output && (
              <Button
                size="lg"
                disabled={!work}
                onClick={() => work && void run(work)}
              >
                <Scissors aria-hidden="true" />
                Split into {amountOf(amount, "part")}
              </Button>
            )
          )}
          {error && <StatusLine error={error} />}
          {output && commands && (
            <>
              <MadeFiles
                files={output}
                summary="Send all of them. The receiver needs every part."
              />
              <SaveCopy folderOnly files={placed} name={`${file.name} parts`} />
              <section
                aria-label="Joining the parts"
                className="space-y-3 rounded-lg border border-border p-4 text-sm"
              >
                <p>
                  <span className="font-medium">To put it together again,</span>{" "}
                  open all parts in the File Joiner. It also works without this
                  site, with a command in the folder of the parts:
                </p>
                {(
                  [
                    ["Windows, Command Prompt", commands.windows],
                    ["macOS and Linux, Terminal", commands.unix],
                  ] as const
                ).map(
                  ([system, command]) =>
                    command && (
                      <div key={system} className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs text-muted">{system}</p>
                          <CopyButton value={command} />
                        </div>
                        <code className="block max-h-24 overflow-auto rounded-md bg-surface-muted px-3 py-2 font-mono text-xs break-all">
                          {command}
                        </code>
                      </div>
                    ),
                )}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default FileSplitter;
