"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectField } from "@/components/ui/select-field";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatCount } from "@/tools/data/_table/format";

import { amountOf } from "../_kit/amount";
import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { MadeFiles } from "../_kit/made-files";
import { makeOfficeSample } from "../_kit/office-sample-file";
import { Progress } from "../_kit/progress";
import { SampleButton } from "../_kit/sample-button";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import {
  hasTraces,
  listPeople,
  type CleanOptions,
  type OfficeReport,
} from "./logic";

const START: CleanOptions = {
  comments: "remove",
  // Accepting changes alters the text, so that has to be somebody's decision.
  changes: "nameless",
  notes: false,
  pictures: true,
};

/** Shortens a long value for the list. */
const short = (text: string): string =>
  text.length > 160 ? `${text.slice(0, 160)}…` : text;

/** Adds who it was to a number. */
const byPeople = (count: number, people: readonly string[]): string =>
  `${formatCount(count)}${people.length ? `, by ${listPeople(people)}` : ""}`;

/** Lists what a file tells about people. */
const Report = ({ report }: { report: OfficeReport }) => {
  const { details, comments, changes, notes, pictures, hidden } = report;
  const rows: [label: string, value: ReactNode][] = [
    ...details.map(({ label, value }): [string, string] => [
      label,
      short(value),
    ]),
  ];
  if (comments.count)
    rows.push(["Comments", byPeople(comments.count, comments.people)]);
  if (changes.count)
    rows.push(["Tracked changes", byPeople(changes.count, changes.people)]);
  if (notes) rows.push(["Speaker notes", `On ${amountOf(notes, "slide")}`]);
  if (pictures.withDetails)
    rows.push([
      "Pictures with camera or editing details",
      `${formatCount(pictures.withDetails)}${pictures.withPlace ? `, ${formatCount(pictures.withPlace)} with the place where it was taken` : ""}`,
    ]);
  const stays = [
    hidden.length > 0 &&
      `Hidden ${report.kind === "excel" ? "sheets" : "slides"}: ${listPeople(hidden)}. Everyone can show them again.`,
    report.hiddenText && "Text that is formatted as hidden.",
    report.links.length > 0 &&
      `Links to other files: ${short(listPeople(report.links))}`,
    report.extraData &&
      "Extra data from SharePoint, a template or an add-in, which the document may need.",
    report.label &&
      "A sensitivity label. Your organisation set it, so it stays.",
  ].filter(Boolean);
  return (
    <li className="space-y-3 rounded-lg border border-border p-4 text-sm">
      <p className="font-medium break-all">{report.name}</p>
      {rows.length ? (
        <dl className="divide-y divide-border">
          {rows.map(([label, value], index) => (
            <div
              key={index}
              className="grid gap-x-4 py-1.5 sm:grid-cols-[14rem_1fr]"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-success">Nothing personal was found in this file.</p>
      )}
      {stays.length > 0 && (
        <div>
          <p className="font-medium text-warning">
            Look at these yourself, they stay in the copy:
          </p>
          <ul className="list-disc space-y-0.5 pl-5">
            {stays.map((text) => (
              <li key={String(text)} className="wrap-anywhere">
                {text}
              </li>
            ))}
          </ul>
        </div>
      )}
      {report.signed && (
        <p className="text-warning">
          This file is digitally signed. The clean copy won&apos;t be, because
          any change ends a signature.
        </p>
      )}
    </li>
  );
};

/** Office Metadata Remover: shows what Office files tell about people, and saves copies without it. */
const OfficeMetadataRemover = () => {
  const state = useFiles();
  const { files } = state;
  const [options, setOptions] = useState(START);
  const input = useMemo(
    () => (files.length ? { files: files.map(({ file }) => file) } : null),
    [files],
  );
  const found = useAutoJob("inspectOffice", input);
  const reports = found.output?.reports;
  const work = useMemo(() => {
    const names = new Set(reports?.map(({ name }) => name));
    const chosen = files.flatMap(({ file }) =>
      names.has(file.name) ? [file] : [],
    );
    return chosen.length ? { files: chosen, options } : null;
  }, [files, reports, options]);
  const { run, cancel, read } = useJob("cleanOffice");
  const { busy, progress, output, error } = read(work);

  /** Changes some of the choices. */
  const choose = (change: Partial<CleanOptions>) =>
    setOptions({ ...options, ...change });
  /** Cleans the files and saves the result when there is only one. */
  const start = async () => {
    if (!work) return;
    const result = await run(work);
    if (result?.made.length === 1)
      downloadBlob(result.made[0].data, result.made[0].name);
  };
  const word = reports?.some(({ kind }) => kind === "word");

  return (
    <div className="space-y-5">
      <FolderDrop
        folders={false}
        office
        accept=".docx,.docm,.dotx,.pptx,.pptm,.ppsx,.potx,.xlsx,.xlsm,.xltx"
        onFiles={state.add}
        title={
          state.empty
            ? "Drop Word, Excel or PowerPoint files here"
            : "Drop more files"
        }
        hint="You see what is in them first. Nothing is uploaded."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton
            onClick={() => void makeOfficeSample("word").then(state.add)}
          />
        )}
      </FolderDrop>
      {!state.empty && <GatheredFiles state={state} />}
      {found.busy && (
        <Progress
          label="Looking for personal details"
          progress={found.progress}
          onCancel={state.clear}
        />
      )}
      {found.error && <StatusLine error={found.error} />}
      {found.output && <Failures items={found.output.failed} />}
      {reports && reports.length > 0 && (
        <>
          <section aria-label="What was found" className="space-y-3">
            <h3 role="status" className="text-sm font-medium">
              {reports.some(hasTraces)
                ? "Anyone who gets these files can see this:"
                : "There is nothing personal to take out."}
            </h3>
            <ul className="space-y-3">
              {reports.map((report) => (
                <Report key={report.name} report={report} />
              ))}
            </ul>
          </section>
          <fieldset className="space-y-4 rounded-lg border border-border p-4">
            <legend className="px-1 text-sm font-medium">
              What to take out
            </legend>
            <p className="text-sm text-muted">
              Names, dates, company, folders and other properties are always
              taken out.
            </p>
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <SelectField
                label="Comments"
                value={
                  !word && options.comments === "nameless"
                    ? "remove"
                    : options.comments
                }
                onChange={(value) =>
                  choose({ comments: value as CleanOptions["comments"] })
                }
                options={[
                  { value: "remove", label: "Take out" },
                  ...(word
                    ? [
                        {
                          value: "nameless",
                          label: reports?.some(({ kind }) => kind !== "word")
                            ? "Keep without names in Word, take out elsewhere"
                            : "Keep without names",
                        },
                      ]
                    : []),
                  { value: "keep", label: "Keep with names" },
                ]}
              />
              {word && (
                <SelectField
                  label="Tracked changes in Word"
                  value={options.changes}
                  onChange={(value) =>
                    choose({ changes: value as CleanOptions["changes"] })
                  }
                  options={[
                    { value: "nameless", label: "Keep without names" },
                    {
                      value: "accept",
                      label: "Accept all, deleted text is gone",
                    },
                    { value: "keep", label: "Keep with names" },
                  ]}
                />
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Checkbox
                label="Camera and editing details of pictures, such as the place"
                checked={options.pictures}
                onChange={() => choose({ pictures: !options.pictures })}
              />
              {reports.some(({ notes }) => notes > 0) && (
                <Checkbox
                  label="Speaker notes"
                  checked={options.notes}
                  onChange={() => choose({ notes: !options.notes })}
                />
              )}
            </div>
          </fieldset>
          {busy ? (
            <Progress
              label="Cleaning the files"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button size="lg" disabled={!work} onClick={() => void start()}>
              <ShieldCheck aria-hidden="true" />
              {reports.length > 1 ? "Save clean copies" : "Save a clean copy"}
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && <Failures items={output.failed} />}
          {output && output.made.length > 0 && (
            <MadeFiles
              files={output.made}
              saved={output.made.length === 1}
              summary="When you save a copy in Office again, your name is added again. Send it as it is."
            />
          )}
        </>
      )}
    </div>
  );
};

export default OfficeMetadataRemover;
