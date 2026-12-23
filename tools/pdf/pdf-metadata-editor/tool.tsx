"use client";

import { useId, useMemo, useState } from "react";
import { Eraser, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { TextField } from "@/components/ui/text-field";
import { pluralize } from "@/lib/utils";
import { OptionBar } from "@/tools/data/_table/controls";

import { AutoTask } from "../_kit/auto-task";
import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import type { JobInput } from "../_kit/jobs";
import { withZone } from "../_kit/pdf-date";
import { SinglePdf } from "../_kit/pdf-input";
import { TaskBar } from "../_kit/run-bar";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import type { Properties } from "../_kit/xmp";
import type { MetaReport, Traces } from "./logic";

const TEXTS = [
  { key: "title", label: "Title" },
  { key: "author", label: "Author" },
  { key: "subject", label: "Subject" },
  { key: "keywords", label: "Keywords" },
  { key: "creator", label: "Written with" },
  { key: "producer", label: "PDF made by" },
] as const;

const DATES = [
  { key: "created", label: "Created" },
  { key: "modified", label: "Changed" },
] as const;

const NOTHING: Properties = {
  title: "",
  author: "",
  subject: "",
  keywords: "",
  creator: "",
  producer: "",
  created: "",
  modified: "",
};

/** Reads the details of a file. */
const read: Task<OpenPdf, MetaReport> = (pdf, options) =>
  runJob(
    "readMeta",
    { source: { file: pdf.file, password: pdf.password } },
    options,
  );

/** Saves a file, then reads it again to see that it says what it should. */
const save: Task<
  JobInput<"writeMeta">,
  Awaited<ReturnType<typeof runJob<"writeMeta">>>
> = async (input, options) => {
  const [file] = await runJob("writeMeta", input, options);
  const { properties } = await runJob(
    "readMeta",
    { source: { file: new Blob([file.data]) } },
    { signal: options.signal },
  );
  const isRight = TEXTS.every(
    ({ key }) => properties[key] === input.properties[key].trim(),
  );
  if (!isRight)
    throw new Error(
      "The new details couldn't be read back, so the file wasn't saved. Try without unusual signs.",
    );
  return [file];
};

/** Box for a date and time. The time zone of the file stays until the date is changed. */
const DateTimeField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (iso: string) => void;
}) => {
  const id = useId();
  const zone = /([+-]\d\d:\d\d|Z)$/.exec(value)?.[0];
  return (
    <Field
      id={id}
      label={label}
      hint={zone && (zone === "Z" ? "Time zone: UTC" : `Time zone: UTC${zone}`)}
    >
      <Input
        id={id}
        type="datetime-local"
        value={value.slice(0, 16)}
        onChange={(event) => onChange(withZone(event.target.value))}
        aria-describedby={zone ? `${id}-message` : undefined}
        className="tabular-nums"
      />
    </Field>
  );
};

/** Lists the traces that were found, as short sentences. */
const describeTraces = ({
  people,
  photos,
  notes,
  thumbnails,
}: Traces): string[] => [
  ...(people.length ? [`Names in comments: ${people.join(", ")}`] : []),
  ...(photos
    ? [`${pluralize(photos, "photo")} with camera data or a caption`]
    : []),
  ...(notes
    ? [`${pluralize(notes, "note")} that programs left for themselves`]
    : []),
  ...(thumbnails ? [`${pluralize(thumbnails, "small preview")} of pages`] : []),
];

/** The details of a file as boxes to change, and what else gives something away. */
const Editor = ({ pdf, report }: { pdf: OpenPdf; report: MetaReport }) => {
  const [properties, setProperties] = useState(report.properties);
  const [dropExtras, setDropExtras] = useState(false);
  const [dropTraces, setDropTraces] = useState(false);
  const [showsTitle, setShowsTitle] = useState(report.showsTitle);
  const [name, setName] = useState(`${stem(pdf.name)}-new-details`);
  const traces = describeTraces(report.traces);
  const isEmpty = Object.values(properties).every((value) => !value.trim());
  const isChanged =
    dropExtras ||
    dropTraces ||
    showsTitle !== report.showsTitle ||
    Object.entries(properties).some(
      ([key, value]) => value !== report.properties[key as keyof Properties],
    );
  const input = useMemo(
    (): JobInput<"writeMeta"> | null =>
      isChanged
        ? {
            source: { file: pdf.file, password: pdf.password },
            properties,
            dropExtras,
            dropTraces,
            showsTitle,
            name: pdfName(name, "new-details"),
          }
        : null,
    [isChanged, pdf, properties, dropExtras, dropTraces, showsTitle, name],
  );

  /** Changes one of the details. */
  const set = (key: keyof Properties, value: string) =>
    setProperties((current) => ({ ...current, [key]: value }));
  /** Empties every box and marks everything else for removal. */
  const removeAll = () => {
    setProperties(NOTHING);
    setDropExtras(true);
    setDropTraces(true);
    setShowsTitle(false);
  };
  /** Goes back to what the file says. */
  const restore = () => {
    setProperties(report.properties);
    setDropExtras(false);
    setDropTraces(false);
    setShowsTitle(report.showsTitle);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={removeAll}>
          <Eraser aria-hidden="true" />
          Remove everything
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!isChanged}
          onClick={restore}
        >
          <RotateCcw aria-hidden="true" />
          Put everything back
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {TEXTS.map(({ key, label }) => (
          <TextField
            key={key}
            label={label}
            value={properties[key]}
            onChange={(value) => set(key, value)}
            placeholder="Empty"
          />
        ))}
        {DATES.map(({ key, label }) => (
          <DateTimeField
            key={key}
            label={label}
            value={properties[key]}
            onChange={(value) => set(key, value)}
          />
        ))}
      </div>
      <Checkbox
        label="Show the title instead of the file name at the top of the window"
        checked={showsTitle && Boolean(properties.title.trim())}
        disabled={!properties.title.trim()}
        onChange={(event) => setShowsTitle(event.target.checked)}
      />
      {report.extras.length > 0 && (
        <div className="space-y-3 rounded-lg border border-border p-4">
          <h3 className="text-sm font-semibold">Added by programs</h3>
          <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
            {report.extras.map((extra) => (
              <div key={extra.name} className="contents">
                <dt className="text-muted">{extra.name}</dt>
                <dd className="min-w-0 wrap-break-word">
                  {extra.value || "(empty)"}
                </dd>
              </div>
            ))}
          </dl>
          <Checkbox
            label="Take these out"
            checked={dropExtras}
            onChange={(event) => setDropExtras(event.target.checked)}
          />
        </div>
      )}
      <div className="space-y-3 rounded-lg border border-border p-4">
        <h3 className="text-sm font-semibold">Hidden traces</h3>
        {traces.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {traces.map((trace) => (
              <li key={trace}>{trace}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            None found in comments, photos and parts of the file.
          </p>
        )}
        <Checkbox
          label={
            traces.length
              ? "Take these out, along with the ID of the file"
              : "Take out the ID of the file"
          }
          checked={dropTraces}
          onChange={(event) => setDropTraces(event.target.checked)}
        />
      </div>
      {report.archive && (
        <p className="text-sm text-muted">
          This file says it follows the archive standard {report.archive}.{" "}
          {isEmpty && dropTraces
            ? "That note goes too, so archives may no longer accept it."
            : "The note is kept, but have the new file checked before you hand it in."}
        </p>
      )}
      <p className="text-sm text-muted">
        What is written on the pages stays, also names and dates.
      </p>
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
      </OptionBar>
      <TaskBar
        task={save}
        input={input}
        label="Save PDF"
        busyLabel="Saving"
        hint={
          !isChanged
            ? "Change something first."
            : isEmpty
              ? "All details will be empty."
              : undefined
        }
        summary={() => "Read again to check: the details are as you set them."}
      />
    </div>
  );
};

/** PDF Metadata Editor: shows, changes and removes title, author, dates and hidden traces. */
const PdfMetadataEditor = () => (
  <SinglePdf title="Drop the PDF to look into" sample="draft">
    {(pdf) => (
      <AutoTask
        key={pdf.id}
        task={read}
        input={pdf}
        label="Reading the details"
      >
        {(report) => <Editor pdf={pdf} report={report} />}
      </AutoTask>
    )}
  </SinglePdf>
);

export default PdfMetadataEditor;
