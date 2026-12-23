"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Combine, Eraser, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { useTask } from "@/tools/pdf/_kit/use-task";

import { amountOf } from "../_kit/amount";
import { FolderDrop } from "../_kit/folder-drop";
import { MadeFiles } from "../_kit/made-files";
import { NameField } from "../_kit/name-field";
import { Progress } from "../_kit/progress";
import { runJob } from "../_kit/run-job";
import { safeName } from "../_kit/safe-path";
import { SampleButton } from "../_kit/sample-button";
import type { MadeFile, PlacedFile } from "../_kit/types";
import {
  planParts,
  readNote,
  writeNote,
  type Note,
} from "../file-splitter/logic";
import { planJoin } from "./logic";

type Work = { files: readonly File[]; name: string; note?: Note };
type Outcome = { made: MadeFile; checked?: boolean };

/** Notes are tiny, so anything larger with this ending is something else. */
const LARGEST_NOTE = 10_000;

/** Makes a text in three parts, with the note that belongs to it. */
const sampleParts = (): PlacedFile[] => {
  const whole = new Blob([
    "These three parts were one file. Now they are again.\n",
  ]);
  const name = "Message.txt";
  const note = writeNote({ name, size: whole.size, crc: "FE44FA76" });
  return [
    ...planParts(name, whole.size, 20).map(({ name: part, start, end }) => ({
      path: part,
      file: new File([whole.slice(start, end)], part),
    })),
    { path: `${name}.crc`, file: new File([note], `${name}.crc`) },
  ];
};

/** File Joiner: puts the parts of a split file together and checks the result. */
const FileJoiner = () => {
  const [files, setFiles] = useState<readonly File[]>([]);
  const [note, setNote] = useState<Note>();
  /** Whether the visitor changed the order, so that it isn't sorted any more. */
  const [sorted, setSorted] = useState(true);
  const [typed, setTyped] = useState("");

  const plan = useMemo(() => planJoin(files), [files]);
  const ordered = useMemo(
    () => (sorted ? plan.order.map((index) => files[index]) : files),
    [files, plan, sorted],
  );
  const suggested = note?.name ?? plan.name;
  const name = safeName(typed.trim() || suggested) || "joined";
  const size = files.reduce((sum, file) => sum + file.size, 0);

  const work = useMemo<Work | null>(
    () => (ordered.length ? { files: ordered, name, note } : null),
    [ordered, name, note],
  );
  const { run, cancel, read } = useTask<Work, Outcome>(
    async ({ files: parts, name: called, note: known }, options) => {
      const made = { name: called, data: new Blob([...parts]) };
      if (!known) return { made };
      const crc =
        made.data.size === known.size
          ? await runJob("checksum", { files: parts }, options)
          : "";
      return { made, checked: crc === known.crc };
    },
  );
  const { busy, progress, output, error } = read(work);

  /** Adds parts, and reads the note when it is among them. */
  const add = async (added: readonly PlacedFile[]) => {
    const parts: File[] = [];
    for (const { file } of added) {
      const found =
        /\.crc$/i.test(file.name) && file.size < LARGEST_NOTE
          ? readNote(await file.text())
          : undefined;
      if (found) setNote(found);
      else parts.push(file);
    }
    setFiles((current) => {
      // A part that is added again replaces the earlier one.
      const names = new Set(parts.map((part) => part.name));
      return [...current.filter((file) => !names.has(file.name)), ...parts];
    });
  };

  /** Moves a part one place up or down. */
  const move = (index: number, step: number) => {
    const next = [...ordered];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setFiles(next);
    setSorted(false);
  };

  /** Starts over. */
  const clear = () => {
    setFiles([]);
    setNote(undefined);
    setSorted(true);
    setTyped("");
  };

  /** Joins the parts, and saves the file unless the check failed. */
  const start = async () => {
    if (!work) return;
    const made = await run(work);
    if (made && made.checked !== false)
      downloadBlob(made.made.data, made.made.name);
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={(added) => void add(added)}
        title={files.length ? "Drop more parts" : "Drop all parts at once"}
        hint="Such as film.mp4.001 and film.mp4.002. The order is found for you, and nothing is uploaded."
        className={files.length ? "py-5" : "py-12"}
      >
        {!files.length && (
          <SampleButton onClick={() => void add(sampleParts())} />
        )}
      </FolderDrop>
      {files.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm">
              <span className="font-medium">
                {amountOf(files.length, "part")}
              </span>
              <span className="text-muted">
                {" "}
                · {formatBytes(size)} together
                {note && " · a file to check the result is there"}
              </span>
            </p>
            <Button variant="ghost" size="sm" onClick={clear}>
              <Eraser aria-hidden="true" />
              Clear
            </Button>
          </div>
          <ol className="max-h-96 divide-y divide-border overflow-y-auto rounded-md border border-border bg-surface text-sm">
            {ordered.map((file, index) => (
              <li
                key={file.name}
                className="flex items-center gap-1 px-3 py-1.5"
              >
                <span className="w-7 shrink-0 text-xs text-muted tabular-nums">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {file.name}
                </span>
                <span className="hidden shrink-0 px-2 text-xs text-muted tabular-nums sm:inline">
                  {formatBytes(file.size)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={`Move ${file.name} up`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={`Move ${file.name} down`}
                  disabled={index === ordered.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => setFiles(files.filter((one) => one !== file))}
                >
                  <X aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ol>
          {!sorted && (
            <Button variant="ghost" size="sm" onClick={() => setSorted(true)}>
              Sort by part number again
            </Button>
          )}
          {plan.warnings.length > 0 && (
            <ul
              role="alert"
              className="space-y-1 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm"
            >
              {plan.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
          <NameField
            label="Name of the whole file, with its ending"
            ending=""
            value={typed}
            placeholder={suggested}
            onChange={setTyped}
          />
          {busy ? (
            <Progress
              label="Checking the joined file"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button
              size="lg"
              disabled={files.length < 2}
              onClick={() => void start()}
            >
              <Combine aria-hidden="true" />
              Join parts
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output &&
            (output.checked === false ? (
              <div className="space-y-3 rounded-lg border border-danger/40 px-4 py-3 text-sm">
                <p role="alert" className="text-danger">
                  The joined file isn&apos;t the original.{" "}
                  {note && output.made.data.size !== note.size
                    ? `It has ${output.made.data.size.toLocaleString("en-US")} bytes instead of ${note.size.toLocaleString("en-US")}, so a part is missing or incomplete.`
                    : "Its checksum is different, so a part is damaged or in the wrong place."}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    downloadBlob(output.made.data, output.made.name)
                  }
                >
                  Save it anyway
                </Button>
              </div>
            ) : (
              <MadeFiles
                saved
                files={[output.made]}
                summary={
                  output.checked
                    ? "Checked: size and checksum are those of the original."
                    : "There was nothing to check it with. Open it to see if it works."
                }
              />
            ))}
        </>
      )}
    </div>
  );
};

export default FileJoiner;
