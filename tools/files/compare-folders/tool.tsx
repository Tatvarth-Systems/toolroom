"use client";

import { useMemo, useState } from "react";
import { CircleCheck, Eraser, FileSpreadsheet, FolderSync } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { writeCsv } from "@/tools/data/_table/csv";
import { DataGrid } from "@/tools/data/_table/data-grid";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import { amountOf } from "../_kit/amount";
import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { Progress } from "../_kit/progress";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import { SaveCopy } from "../_kit/save-copy";
import type { PlacedFile } from "../_kit/types";
import { useFiles, type FilesState } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import { suggestName } from "../_kit/zip-name";
import {
  countStates,
  filesToCopy,
  HEADERS,
  judge,
  STATES,
  tableRows,
  type State,
} from "./logic";

type Way = "content" | "quick";

/** Makes a copy of the sample folder in which some things went wrong. */
const sampleBackup = (): PlacedFile[] => {
  const [list, budget, dayOne, , map] = sampleFiles();
  /** Puts a file into the backup. */
  const place = (path: string, { file }: PlacedFile, text?: string) => ({
    path: `Backup/${path}`,
    file: new File([text ?? file], path.split("/").pop()!, {
      lastModified: file.lastModified - (text ? 86_400_000 : 0),
    }),
  });
  return [
    place("Packing list.txt", list),
    place("Budget.csv", budget, "Item,Amount\nTrain,3200\n"),
    place("Day 1/Plan.txt", dayOne),
    place("Pictures/Map.svg", map),
  ];
};

/** One of the two folders: a place to drop it, or what was dropped. */
const Side = ({
  title,
  hint,
  state,
}: {
  title: string;
  hint: string;
  state: FilesState;
}) => (
  <section aria-label={title} className="space-y-2">
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-medium">{title}</h3>
      {!state.empty && (
        <Button variant="ghost" size="sm" onClick={state.clear}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      )}
    </div>
    <FolderDrop
      onFiles={state.add}
      title={
        state.empty
          ? "Drop the folder here"
          : `${suggestName(state.files)}: ${amountOf(state.files.length, "file")}, ${formatBytes(state.files.reduce((sum, { file }) => sum + file.size, 0))}`
      }
      hint={hint}
      className="px-3 py-8"
    />
  </section>
);

/** Compare Folders: shows what is missing, different or moved between two folders. */
const CompareFolders = () => {
  const first = useFiles();
  const second = useFiles();
  const [way, setWay] = useState<Way>("content");
  const [shown, setShown] = useState<State | null>(null);
  const { run, cancel, read } = useJob("compareFolders");

  const ready = !first.empty && !second.empty;
  const input = useMemo(
    () => ({
      left: first.files,
      right: second.files,
      content: way === "content",
    }),
    [first.files, second.files, way],
  );
  const { busy, progress, output, error } = read(input);
  const rows = output?.rows;
  const counts = useMemo(() => rows && countStates(rows), [rows]);
  const chosen = shown && counts?.[shown] ? shown : null;
  const table = useMemo(
    () =>
      tableRows(
        (rows ?? []).filter(({ state }) =>
          // Equal files are only listed on request, since they hide the rest.
          chosen ? state === chosen : state !== "same",
        ),
        first.files,
        second.files,
      ),
    [rows, chosen, first.files, second.files],
  );
  const missing = useMemo(
    () => filesToCopy(rows ?? [], first.files),
    [rows, first.files],
  );
  const verdict = useMemo(
    () => output && judge(countStates(output.rows), output.failed.length),
    [output],
  );

  /** Fills both sides with a folder and its imperfect backup. */
  const addSample = () => {
    first.add(sampleFiles());
    second.add(sampleBackup());
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Side
          title="First folder, such as the original"
          hint="Your browser may call this an upload. Nothing leaves your device."
          state={first}
        />
        <Side
          title="Second folder, such as the backup"
          hint="Its name may be different. Subfolders are included."
          state={second}
        />
      </div>
      {first.empty && second.empty && (
        <div className="text-center">
          <SampleButton onClick={addSample} />
        </div>
      )}
      <div className="space-y-2">
        <SegmentedControl
          label="How to compare"
          options={[
            { value: "content", label: "Every byte" },
            { value: "quick", label: "Name and size" },
          ]}
          value={way}
          onChange={setWay}
        />
        <p className="text-xs text-muted">
          {way === "content"
            ? "Reads all files with equal names in full. Certain, but large folders take a while."
            : "Takes a moment, but misses files whose content changed while the size stayed the same."}
        </p>
      </div>
      {busy ? (
        <Progress
          label="Comparing the folders"
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        !output && (
          <Button size="lg" disabled={!ready} onClick={() => void run(input)}>
            <FolderSync aria-hidden="true" />
            Compare folders
          </Button>
        )
      )}
      {error && <StatusLine error={error} />}
      {output && counts && verdict && (
        <>
          <p
            role="status"
            className={cn(
              "flex items-start gap-2 text-sm font-medium",
              verdict.complete && "text-success",
            )}
          >
            {verdict.complete && (
              <CircleCheck
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
            )}
            {verdict.text}
          </p>
          <Failures items={output.failed} />
          <div
            role="group"
            aria-label="Show only one result"
            className="flex flex-wrap gap-2"
          >
            {STATES.map(({ state, label }) => (
              <Button
                key={state}
                size="sm"
                variant={chosen === state ? "primary" : "secondary"}
                aria-pressed={chosen === state}
                disabled={!counts[state]}
                onClick={() => setShown(chosen === state ? null : state)}
              >
                {label} ({formatCount(counts[state])})
              </Button>
            ))}
          </div>
          {table.length > 0 && (
            <DataGrid
              headers={HEADERS}
              rows={table}
              activeColumn={0}
              caption="Files of both folders"
            />
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadText(
                writeCsv(
                  [
                    HEADERS,
                    ...tableRows(output.rows, first.files, second.files),
                  ],
                  { bom: true, guardFormulas: true },
                ),
                "folder-comparison.csv",
                "text/csv",
              )
            }
          >
            <FileSpreadsheet aria-hidden="true" />
            Save the whole list as CSV
          </Button>
          {missing.length > 0 && (
            <div className="space-y-3 rounded-lg border border-border p-4">
              <p className="text-sm">
                <span className="font-medium">Complete the second folder.</span>{" "}
                Save the {amountOf(missing.length, "file")} of the first that it
                lacks or has in another version, in the right subfolders. Then
                copy them over.
              </p>
              <SaveCopy
                files={missing}
                name={`${suggestName(first.files)}-to-copy`}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CompareFolders;
