"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileSpreadsheet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { writeCsv } from "@/tools/data/_table/csv";
import { DataGrid } from "@/tools/data/_table/data-grid";
import { useWorkerTask } from "@/tools/developer/_kit/use-worker-task";

import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { Progress } from "../_kit/progress";
import { baseName, folderOf } from "../_kit/safe-path";
import { SampleButton } from "../_kit/sample-button";
import { SaveCopy } from "../_kit/save-copy";
import type { PlacedFile } from "../_kit/types";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import { suggestName } from "../_kit/zip-name";
import {
  DEFAULT_OPTIONS,
  taskKey,
  TOKENS,
  usesDates,
  type RenameOptions,
  type RenameResult,
  type RenameTask,
} from "./logic";

// Names are worked out in a worker, so that a runaway pattern can be stopped.
const createWorker = import.meta.env.SSR
  ? null
  : () =>
      new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

const EXAMPLES = [
  "Goa {n}",
  "{date} {name}",
  "{folder}-{n}",
  "{year}-{month} Invoice {n}",
];

/** Makes photos with names as cameras give them. */
const samplePhotos = (): PlacedFile[] =>
  ["IMG_0009", "IMG_0010", "IMG_0011", "IMG_0100", "DSC 0042"].map(
    (name, index) => ({
      path: `Holiday/${index < 3 ? "Beach" : "Old town"}/${name}.JPG`,
      file: new File([`Sample ${index + 1}`], `${name}.JPG`, {
        lastModified: new Date(2026, 10, 14 + index, 9, 12 + index).getTime(),
      }),
    }),
  );

/** Batch Rename Files: gives many files new names by a pattern and saves them as a copy. */
const BatchRenameFiles = () => {
  const state = useFiles();
  const { files } = state;
  const [options, setOptions] = useState<RenameOptions>(DEFAULT_OPTIONS);
  const [start, setStart] = useState("1");

  // Loads the worker ahead of time, so that the page also works without a connection later.
  useEffect(() => {
    const worker = createWorker?.();
    return () => worker?.terminate();
  }, []);
  const [onlyChanged, setOnlyChanged] = useState(false);
  const pattern = useRef<HTMLDivElement>(null);

  /** Changes one option. */
  const set = <K extends keyof RenameOptions>(
    key: K,
    value: RenameOptions[K],
  ) => setOptions((current) => ({ ...current, [key]: value }));

  const dated = usesDates(options);
  const photos = useMemo(
    () => ({ files: files.map(({ file }) => file) }),
    [files],
  );
  const taken = useJob("photoDates");
  const { busy, progress, output, error: dateError } = taken.read(photos);
  const datesMissing = dated && !output;

  const task = useMemo<RenameTask | null>(
    () =>
      files.length
        ? {
            paths: files.map(({ path }) => path),
            dates: files.map(
              ({ file }, index) => output?.[index] ?? file.lastModified,
            ),
            options,
          }
        : null,
    [files, output, options],
  );
  const outcome = useWorkerTask<RenameTask, RenameResult>(task, createWorker);
  const result = outcome?.state === "done" ? outcome.result : undefined;
  const items = result?.items;

  const key = useMemo(() => task && taskKey(task), [task]);
  /** Whether the names on the page belong to the current files and options. */
  const current = Boolean(result && result.key === key);
  const changed = items?.filter(({ from, to }) => from !== to).length ?? 0;
  const renamed = useMemo(
    () =>
      current && items
        ? items.map(({ to }, index) => ({ path: to, file: files[index].file }))
        : [],
    [current, items, files],
  );
  const rows = useMemo(
    () =>
      (items ?? [])
        .filter(({ from, to }) => !onlyChanged || from !== to)
        .map(({ from, to, note = "" }) => [
          baseName(from),
          baseName(to),
          folderOf(from),
          note,
        ]),
    [items, onlyChanged],
  );
  const error =
    outcome?.state === "timeout"
      ? "The pattern in “Find” takes too long. Make it simpler."
      : outcome?.state === "failed"
        ? "The names couldn't be worked out. Reload the page and try again."
        : (result?.error ?? dateError);
  const takenCount = output?.filter((date) => date !== undefined).length ?? 0;
  const numbered = /\{n\}/i.test(options.pattern);
  const clashes = items?.filter(({ note }) => note).length ?? 0;

  /** Puts a word in curly brackets where the cursor is. */
  const insert = (token: string) => {
    const input = pattern.current?.querySelector("input");
    const from = input?.selectionStart ?? options.pattern.length;
    const to = input?.selectionEnd ?? from;
    set(
      "pattern",
      options.pattern.slice(0, from) + token + options.pattern.slice(to),
    );
    // The new text has to be there before the cursor can go behind the word.
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(from + token.length, from + token.length);
    });
  };

  /** Takes a first number as soon as it makes sense. */
  const changeStart = (value: string) => {
    setStart(value);
    if (/^\d{1,9}$/.test(value.trim())) set("start", Number(value));
  };

  /** Saves old and new names as a table. */
  const saveList = () =>
    downloadText(
      writeCsv(
        [
          ["Folder", "Old name", "New name"],
          ...(items ?? []).map(({ from, to }) => [
            folderOf(from),
            baseName(from),
            baseName(to),
          ]),
        ],
        { bom: true, guardFormulas: true },
      ),
      "renamed-files.csv",
      "text/csv",
    );

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={state.add}
        title={
          state.empty
            ? "Drop the files or folder to rename"
            : "Drop more to add them"
        }
        hint="The originals keep their names. You save a renamed copy."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton onClick={() => state.add(samplePhotos())} />
        )}
      </FolderDrop>
      {!state.empty && (
        <>
          <details className="rounded-lg border border-border px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium">
              {pluralize(files.length, "file")} added. Show or remove some
            </summary>
            <div className="pt-3">
              <GatheredFiles state={state} />
            </div>
          </details>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <div ref={pattern} className="space-y-2">
              <TextField
                label="New name"
                value={options.pattern}
                onChange={(value) => set("pattern", value)}
                spellCheck={false}
                hint="Type any text and add the parts below. The ending, such as .jpg, is kept. Also possible: {year}, {month} and {day}."
              />
              <div className="flex flex-wrap gap-2">
                {TOKENS.map(({ token, label }) => (
                  <Button
                    key={token}
                    variant="secondary"
                    size="sm"
                    onClick={() => insert(token)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                Examples:
                {EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => set("pattern", example)}
                    className="cursor-pointer font-mono underline underline-offset-2 hover:text-foreground"
                  >
                    {example}
                  </button>
                ))}
              </p>
            </div>

            {numbered && (
              <div className="grid items-start gap-4 sm:grid-cols-3">
                <NumberField
                  label="First number"
                  value={start}
                  onChange={changeStart}
                  error={
                    /^\d{1,9}$/.test(start.trim())
                      ? undefined
                      : "Enter a whole number, such as 1."
                  }
                />
                <SelectField
                  label="Digits"
                  value={String(options.digits)}
                  onChange={(value) => set("digits", Number(value))}
                  options={[
                    { value: "1", label: "1, 2, 3" },
                    { value: "2", label: "01, 02, 03" },
                    { value: "3", label: "001, 002, 003" },
                    { value: "4", label: "0001, 0002, 0003" },
                  ]}
                />
                <SelectField
                  label="Count in order of"
                  value={options.order}
                  onChange={(value) =>
                    set("order", value as RenameOptions["order"])
                  }
                  options={[
                    { value: "name", label: "Old name" },
                    { value: "date", label: "Date, oldest first" },
                    { value: "added", label: "How they were added" },
                  ]}
                />
                <Checkbox
                  label="Start again in every folder"
                  checked={options.perFolder}
                  onChange={() => set("perFolder", !options.perFolder)}
                  className="sm:col-span-3"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Find in the old name"
                value={options.find}
                onChange={(value) => set("find", value)}
                placeholder={options.regex ? "^IMG_(\\d+)" : "IMG_"}
                spellCheck={false}
              />
              <TextField
                label="Replace with"
                value={options.replace}
                onChange={(value) => set("replace", value)}
                placeholder="Leave empty to remove it"
                spellCheck={false}
              />
              <div className="flex flex-wrap gap-x-5 gap-y-2 sm:col-span-2">
                <Checkbox
                  label="Match capital letters"
                  checked={options.matchCase}
                  onChange={() => set("matchCase", !options.matchCase)}
                />
                <Checkbox
                  label="Regular expression"
                  checked={options.regex}
                  onChange={() => set("regex", !options.regex)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <SelectField
                label="Letters"
                value={options.letters}
                onChange={(value) =>
                  set("letters", value as RenameOptions["letters"])
                }
                options={[
                  { value: "keep", label: "Keep" },
                  { value: "lower", label: "all small" },
                  { value: "upper", label: "ALL CAPITALS" },
                  { value: "title", label: "Every Word Capitalised" },
                ]}
              />
              <SelectField
                label="Spaces"
                value={options.spaces}
                onChange={(value) =>
                  set("spaces", value as RenameOptions["spaces"])
                }
                options={[
                  { value: "keep", label: "Keep" },
                  { value: "hyphen", label: "Turn into -" },
                  { value: "underscore", label: "Turn into _" },
                  { value: "remove", label: "Remove" },
                ]}
              />
              <SelectField
                label="Ending"
                value={options.ending}
                onChange={(value) =>
                  set("ending", value as RenameOptions["ending"])
                }
                options={[
                  { value: "keep", label: "Keep" },
                  { value: "lower", label: ".jpg" },
                  { value: "upper", label: ".JPG" },
                ]}
              />
            </div>
          </div>

          {datesMissing &&
            !dateError &&
            (busy ? (
              <Progress
                label="Reading when photos were taken"
                progress={progress}
                onCancel={taken.cancel}
              />
            ) : (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-muted/40 px-4 py-3 text-sm">
                <p className="min-w-0 flex-1 basis-60">
                  Names show the date of the last change so far. Photos can say
                  when they were taken.
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void taken.run(photos)}
                >
                  Use the date taken
                </Button>
              </div>
            ))}
          {dated && output && (
            <p className="text-sm text-muted">
              {takenCount
                ? `${pluralize(takenCount, "photo")} of ${files.length} with a date taken. The others use the date of their last change.`
                : "No photo here says when it was taken, so the date of the last change is used."}
            </p>
          )}

          {error && <StatusLine error={error} />}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p role="status" className="text-sm">
                <span className="font-medium">
                  {changed
                    ? `${pluralize(changed, "file gets", "files get")} a new name`
                    : "No name changes yet"}
                </span>
                {clashes > 0 && (
                  <span className="text-warning">
                    {" "}
                    · {pluralize(clashes, "name")} corrected, see the notes
                  </span>
                )}
              </p>
              <Checkbox
                label="Show only changed names"
                checked={onlyChanged}
                onChange={() => setOnlyChanged(!onlyChanged)}
              />
            </div>
            <DataGrid
              headers={["Old name", "New name", "Folder", "Note"]}
              rows={rows}
              activeColumn={1}
              height={360}
              caption="Old and new names"
            />
          </div>

          <SaveCopy
            files={renamed}
            name={`${suggestName(files)}-renamed`}
            disabled={!changed || Boolean(error) || busy}
          />
          <Button
            variant="ghost"
            size="sm"
            disabled={!changed || !current}
            onClick={saveList}
          >
            <FileSpreadsheet aria-hidden="true" />
            Save old and new names as CSV
          </Button>
        </>
      )}
    </div>
  );
};

export default BatchRenameFiles;
