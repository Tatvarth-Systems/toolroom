"use client";

import { useId, useMemo, useState } from "react";
import { CopyCheck, FileSpreadsheet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { Stat } from "@/components/ui/stat";
import { downloadText } from "@/lib/download";
import { cn, pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { writeCsv } from "@/tools/data/_table/csv";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { Progress } from "../_kit/progress";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import { SaveCopy } from "../_kit/save-copy";
import type { PlacedFile } from "../_kit/types";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import { suggestName } from "../_kit/zip-name";
import {
  arrangeGroups,
  groupRows,
  withoutCopies,
  type Group,
  type KeepRule,
} from "./logic";

/** Groups shown at first, and added with every press of the button. */
const PAGE = 25;
/** Files of a group shown at once; some groups hold thousands. */
const MOST_MEMBERS = 50;

const RULES: readonly { value: KeepRule; label: string }[] = [
  { value: "name", label: "The one that isn't named like a copy" },
  { value: "oldest", label: "The oldest" },
  { value: "newest", label: "The newest" },
  { value: "first", label: "The first by folder and name" },
];

/** Makes a folder in which some files are there twice. */
const sampleCopies = (): PlacedFile[] => {
  const files = sampleFiles();
  /** Puts a file into the folder once more. */
  const again = (index: number, path: string): PlacedFile => ({
    path,
    file: new File([files[index].file], path.split("/").pop()!, {
      lastModified: files[index].file.lastModified + 86_400_000,
    }),
  });
  return [
    ...files,
    again(4, "Goa trip/Backup/Map.svg"),
    again(4, "Goa trip/Map (1).svg"),
    again(1, "Goa trip/Backup/Budget - Copy.csv"),
  ];
};

/** Shows the files of one group, with a choice which of them stays. */
const GroupCard = ({
  group: { id, members, size, wasted },
  files,
  onKeep,
}: {
  group: Group;
  files: readonly PlacedFile[];
  onKeep: (member: number) => void;
}) => {
  const name = useId();
  return (
    <fieldset className="rounded-lg border border-border">
      <legend className="sr-only">
        Which copy of {files[id].path} should stay?
      </legend>
      <p className="flex flex-wrap justify-between gap-x-4 border-b border-border bg-surface-muted/40 px-3 py-2 text-xs text-muted">
        <span>
          {members.length} equal files of {formatBytes(size)}
        </span>
        <span>{formatBytes(wasted)} could be freed</span>
      </p>
      <ul className="divide-y divide-border text-sm">
        {members.slice(0, MOST_MEMBERS).map((member, place) => {
          const { path, file } = files[member];
          return (
            <li key={member}>
              <label className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-surface-muted/60">
                <input
                  type="radio"
                  name={name}
                  checked={place === 0}
                  onChange={() => onKeep(member)}
                  className="size-4 shrink-0 accent-accent"
                />
                <span
                  className={cn(
                    "min-w-0 flex-1 wrap-anywhere",
                    place > 0 && "text-muted",
                  )}
                >
                  {path}
                </span>
                <span className="shrink-0 text-xs text-muted tabular-nums max-sm:hidden">
                  {new Date(file.lastModified).toLocaleDateString("en-GB")}
                </span>
                <span
                  className={cn(
                    "w-11 shrink-0 rounded px-1.5 text-center text-xs",
                    place
                      ? "bg-warning-soft text-warning"
                      : "bg-success-soft text-success",
                  )}
                >
                  {place ? "Copy" : "Keep"}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {members.length > MOST_MEMBERS && (
        <p className="border-t border-border px-3 py-2 text-xs text-muted">
          and {formatCount(members.length - MOST_MEMBERS)} more copies, all of
          them in the CSV list
        </p>
      )}
    </fieldset>
  );
};

/** Duplicate File Finder: finds files with the same content, whatever they are called. */
const DuplicateFileFinder = () => {
  const state = useFiles();
  const { files } = state;
  const [rule, setRule] = useState<KeepRule>("name");
  const [chosen, setChosen] = useState<ReadonlyMap<number, number>>(new Map());
  const [shown, setShown] = useState(PAGE);
  const { run, cancel, read } = useJob("duplicates");

  const input = useMemo(
    () => ({ files: files.map(({ file }) => file) }),
    [files],
  );
  const { busy, progress, output, error } = read(input);
  const groups = useMemo(
    () => (output ? arrangeGroups(files, output.groups, rule, chosen) : []),
    [files, output, rule, chosen],
  );
  const copies = groups.reduce(
    (sum, { members }) => sum + members.length - 1,
    0,
  );
  const wasted = groups.reduce((sum, group) => sum + group.wasted, 0);
  const remaining = useMemo(
    () => withoutCopies(files, groups),
    [files, groups],
  );

  /** Looks for copies among the current files. */
  const start = async () => {
    setChosen(new Map());
    setShown(PAGE);
    await run(input);
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={state.add}
        title={
          state.empty
            ? "Drop one or more folders to search"
            : "Drop another folder to compare with"
        }
        hint="Your browser may call this an upload. Nothing leaves your device, and nothing is deleted."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton onClick={() => state.add(sampleCopies())} />
        )}
      </FolderDrop>
      {!state.empty && (
        <>
          {!output && !busy && (
            <>
              <GatheredFiles state={state} />
              <Button
                size="lg"
                disabled={files.length < 2}
                onClick={() => void start()}
              >
                <CopyCheck aria-hidden="true" />
                Find duplicates
              </Button>
            </>
          )}
          {busy && (
            <Progress
              label="Comparing files"
              progress={progress}
              onCancel={cancel}
            />
          )}
          {error && <StatusLine error={error} />}
          {output && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p role="status" className="text-sm font-medium">
                  {copies
                    ? `${pluralize(copies, "file is a copy", "files are copies")} of another one.`
                    : "No two files have the same content."}
                </p>
                <Button variant="ghost" size="sm" onClick={cancel}>
                  Back to the files
                </Button>
              </div>
              <Failures items={output.failed} />
              {output.empty > 0 && (
                <p className="text-sm text-muted">
                  {pluralize(output.empty, "empty file")} left out, since all
                  empty files are alike.
                </p>
              )}
            </>
          )}
          {output && copies > 0 && (
            <>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat label="Files checked" value={formatCount(files.length)} />
                <Stat label="Copies" value={formatCount(copies)} />
                <Stat
                  label="Could be freed"
                  value={formatBytes(wasted)}
                  className="max-sm:col-span-2"
                />
              </dl>
              <SelectField
                label="Keep"
                value={rule}
                onChange={(value) => {
                  setRule(value as KeepRule);
                  setChosen(new Map());
                }}
                options={RULES}
                hint="Applies to every group. You can choose another file in each."
                className="sm:max-w-sm"
              />
              <div className="space-y-3">
                {groups.slice(0, shown).map((group) => (
                  <GroupCard
                    key={group.id}
                    group={group}
                    files={files}
                    onKeep={(member) =>
                      setChosen(new Map(chosen).set(group.id, member))
                    }
                  />
                ))}
                {groups.length > shown && (
                  <Button
                    variant="secondary"
                    onClick={() => setShown(shown + PAGE)}
                  >
                    Show more ({formatCount(groups.length - shown)} left)
                  </Button>
                )}
              </div>
              <div className="space-y-3 rounded-lg border border-border p-4">
                <p className="text-sm">
                  <span className="font-medium">What next?</span> Use the list
                  to delete copies yourself, or save a new folder with one of
                  each: {pluralize(remaining.length, "file")}. The originals
                  stay as they are.
                </p>
                <SaveCopy
                  files={remaining}
                  name={`${suggestName(files)}-without-duplicates`}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    downloadText(
                      writeCsv(groupRows(files, groups), {
                        bom: true,
                        guardFormulas: true,
                      }),
                      "duplicates.csv",
                      "text/csv",
                    )
                  }
                >
                  <FileSpreadsheet aria-hidden="true" />
                  Save the list as CSV
                </Button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default DuplicateFileFinder;
