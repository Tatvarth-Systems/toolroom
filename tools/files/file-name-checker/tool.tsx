"use client";

import { useMemo, useState } from "react";
import { CircleCheck, Eraser, FileSpreadsheet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { cn, pluralize } from "@/lib/utils";
import { writeCsv } from "@/tools/data/_table/csv";
import { formatCount } from "@/tools/data/_table/format";

import { FolderDrop } from "../_kit/folder-drop";
import { baseName, folderOf } from "../_kit/safe-path";
import { SampleButton } from "../_kit/sample-button";
import { SaveCopy } from "../_kit/save-copy";
import type { PlacedFile } from "../_kit/types";
import { useFiles } from "../_kit/use-files";
import { suggestName } from "../_kit/zip-name";
import {
  checkNames,
  countKinds,
  isBlocked,
  PROBLEM_NAMES,
  readPaths,
  type Checked,
  type CheckOptions,
  type ProblemKind,
} from "./logic";

/** Rows shown at first, and added with every press of the button. */
const PAGE = 50;

type Target = "both" | "windows" | "onedrive";
type Source = "files" | "text";

/** Makes files with names that a Mac accepts and other systems don't. */
const sampleNames = (): PlacedFile[] =>
  [
    "Client files/Q1: figures/Sales 10/2026.xlsx",
    "Client files/Q1: figures/What next?.docx",
    "Client files/Contract final.pdf ",
    "Client files/aux.txt",
    "Client files/Logo.png",
    "Client files/logo.PNG",
    "Client files/Offer 50% off.pdf",
    "Client files/Notes.txt",
  ].map((path) => ({
    path,
    file: new File(["Sample"], path.split("/").pop()!),
  }));

/** Shows one file or folder with its problems and its new name. */
const FoundRow = ({ found }: { found: Checked }) => {
  const { path, folder, problems, fixed } = found;
  const name = baseName(path);
  const renamed = baseName(fixed);
  return (
    <li className="space-y-1 px-4 py-3 text-sm">
      {folderOf(path) && (
        <p className="text-xs break-all text-muted">{folderOf(path)}/</p>
      )}
      <p className="font-medium break-all whitespace-pre-wrap">
        {name}
        {folder && (
          <span className="ml-2 text-xs font-normal text-muted">Folder</span>
        )}
      </p>
      <ul className={isBlocked(found) ? "text-danger" : "text-warning"}>
        {problems.map(({ text }, index) => (
          <li key={index}>{text}</li>
        ))}
      </ul>
      {renamed !== name && (
        <p className="break-all">
          <span className="text-muted">Better: </span>
          <span className="font-medium text-success">{renamed}</span>
        </p>
      )}
    </li>
  );
};

/** File Name Checker: finds names and paths that Windows, OneDrive or SharePoint refuse, and corrects them. */
const FileNameChecker = () => {
  const state = useFiles();
  const { files } = state;
  const [source, setSource] = useState<Source>("files");
  const [text, setText] = useState("");
  const [target, setTarget] = useState<Target>("both");
  const [windowsPlace, setWindowsPlace] = useState("");
  const [onedrivePlace, setOnedrivePlace] = useState("");
  const [replacement, setReplacement] =
    useState<CheckOptions["replacement"]>("_");
  const [kind, setKind] = useState<ProblemKind | null>(null);
  const [shown, setShown] = useState(PAGE);

  const entries = useMemo(
    () => (source === "files" ? files : readPaths(text)),
    [source, files, text],
  );
  const report = useMemo(
    () =>
      checkNames(entries, {
        windows: target !== "onedrive",
        onedrive: target !== "windows",
        windowsPlace,
        onedrivePlace,
        replacement,
      }),
    [entries, target, windowsPlace, onedrivePlace, replacement],
  );
  const kinds = useMemo(() => countKinds(report.found), [report]);
  const chosen = kinds.some((one) => one.kind === kind) ? kind : null;
  const listed = chosen
    ? report.found.filter(({ problems }) =>
        problems.some((problem) => problem.kind === chosen),
      )
    : report.found;
  const total = report.files + report.folders;
  const checked = `${formatCount(total)} ${total === 1 ? "name" : "names"}`;
  const blocked = report.found.filter(isBlocked).length;
  const corrected = useMemo(
    () =>
      files.map(({ path, file }) => ({
        path: report.renamed.get(path) ?? path,
        file,
      })),
    [files, report],
  );
  const changes = report.found.some(({ path, fixed }) => path !== fixed);

  /** Saves the findings as a table. */
  const saveList = () =>
    downloadText(
      writeCsv(
        [
          ["Path", "Kind", "Problems", "Suggested path"],
          ...report.found.map(({ path, folder, problems, fixed }) => [
            path,
            folder ? "Folder" : "File",
            problems.map((problem) => problem.text).join("; "),
            fixed,
          ]),
        ],
        { bom: true, guardFormulas: true },
      ),
      "file-name-problems.csv",
      "text/csv",
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="What to check"
          options={[
            { value: "files", label: "Files and folders" },
            { value: "text", label: "Pasted names" },
          ]}
          value={source}
          onChange={setSource}
        />
        {source === "files" && !state.empty && (
          <Button variant="ghost" size="sm" onClick={state.clear}>
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>
      {source === "files" ? (
        <FolderDrop
          onFiles={state.add}
          title={
            state.empty ? "Drop the folder to check" : "Drop more to check it"
          }
          hint="Your browser may call this an upload. Only names are checked, and nothing leaves your device."
          className={state.empty ? "py-12" : "py-5"}
        >
          {state.empty && (
            <SampleButton onClick={() => state.add(sampleNames())} />
          )}
        </FolderDrop>
      ) : (
        <TextField
          label="Names or paths, one per line"
          rows={6}
          value={text}
          onChange={setText}
          spellCheck={false}
          placeholder={"Reports/Q1: figures.xlsx\nC:\\Users\\Asha\\aux.txt"}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Check for"
          value={target}
          onChange={(value) => setTarget(value as Target)}
          options={[
            { value: "both", label: "Windows, OneDrive and SharePoint" },
            { value: "windows", label: "Windows only" },
            { value: "onedrive", label: "OneDrive and SharePoint only" },
          ]}
        />
        <SelectField
          label="Replace forbidden characters with"
          value={replacement}
          onChange={(value) =>
            setReplacement(value as CheckOptions["replacement"])
          }
          options={[
            { value: "_", label: "Underscore _" },
            { value: "-", label: "Hyphen -" },
            { value: "", label: "Nothing" },
          ]}
        />
        {target !== "onedrive" && (
          <TextField
            label="Folder on Windows (optional)"
            value={windowsPlace}
            onChange={setWindowsPlace}
            placeholder="C:\Users\Asha\Documents"
            spellCheck={false}
            hint="Where the files will go. Its length counts towards the longest path."
          />
        )}
        {target !== "windows" && (
          <TextField
            label="Folder in OneDrive or the library (optional)"
            value={onedrivePlace}
            onChange={setOnedrivePlace}
            placeholder="Projects/2026"
            spellCheck={false}
            hint="Leave it empty for the top level."
          />
        )}
      </div>

      {entries.length > 0 && (
        <>
          <p
            role="status"
            className={cn(
              "flex items-center gap-2 text-sm font-medium",
              !blocked && "text-success",
            )}
          >
            {!blocked && <CircleCheck className="size-4" aria-hidden="true" />}
            {blocked
              ? `${formatCount(blocked)} of ${checked} would cause trouble.`
              : report.found.length
                ? "All names are allowed. Some are worth a look."
                : `No problems in ${checked}.`}
          </p>
          {kinds.length > 1 && (
            <div
              role="group"
              aria-label="Show only one kind of problem"
              className="flex flex-wrap gap-2"
            >
              {kinds.map((one) => (
                <Button
                  key={one.kind}
                  variant={chosen === one.kind ? "primary" : "secondary"}
                  size="sm"
                  aria-pressed={chosen === one.kind}
                  onClick={() => {
                    setKind(chosen === one.kind ? null : one.kind);
                    setShown(PAGE);
                  }}
                >
                  {PROBLEM_NAMES[one.kind]} ({formatCount(one.count)})
                </Button>
              ))}
            </div>
          )}
          {listed.length > 0 && (
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {listed.slice(0, shown).map((found) => (
                <FoundRow
                  key={`${found.path}${found.folder ? "/" : ""}`}
                  found={found}
                />
              ))}
            </ul>
          )}
          {listed.length > shown && (
            <Button variant="secondary" onClick={() => setShown(shown + PAGE)}>
              Show more ({formatCount(listed.length - shown)} left)
            </Button>
          )}
          {report.unsolved > 0 && (
            <p className="text-sm text-warning">
              {pluralize(report.unsolved, "file is", "files are")} too deep for
              a shorter name to help. Shorten the folders above or move them
              higher.
            </p>
          )}
          {source === "files" && changes && (
            <div className="space-y-3 rounded-lg border border-border p-4">
              <p className="text-sm">
                <span className="font-medium">Save a corrected copy.</span> All{" "}
                {pluralize(files.length, "file")} go in, with the better names.
                The originals stay as they are.
              </p>
              <SaveCopy
                files={corrected}
                name={`${suggestName(corrected)}-corrected`}
              />
            </div>
          )}
          {report.found.length > 0 && (
            <Button variant="secondary" size="sm" onClick={saveList}>
              <FileSpreadsheet aria-hidden="true" />
              Save the list as CSV
            </Button>
          )}
        </>
      )}
    </div>
  );
};

export default FileNameChecker;
