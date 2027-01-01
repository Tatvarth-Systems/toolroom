"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { cn, pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";

import { AutoTask } from "../_kit/auto-task";
import { ChoiceCards } from "../_kit/choice-cards";
import { CropEditor } from "../_kit/crop-editor";
import { makeUnique } from "../_kit/file-list";
import { stem } from "../_kit/file-name";
import { writeRanges } from "../_kit/page-ranges";
import type { PageText } from "../_kit/page-text";
import { Pager } from "../_kit/pager";
import { SinglePdf } from "../_kit/pdf-input";
import type { View } from "../_kit/placement";
import { readPages } from "../_kit/read-pages";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import {
  groupPages,
  hasText,
  nameFile,
  readRows,
  suggestLabels,
  textInside,
  valueAfter,
} from "./find";

const WAYS = [
  {
    value: "label",
    label: "By a label",
    hint: "Reads what stands after a label, such as Employee ID. A new value starts a new file.",
  },
  {
    value: "area",
    label: "By a place on the page",
    hint: "Reads the text inside a box you draw. Good when there is no label.",
  },
  {
    value: "starts",
    label: "By a first page",
    hint: "Starts a new file on every page that has a certain text, such as Tax invoice.",
  },
] as const;

type Way = (typeof WAYS)[number]["value"];

/** Most files listed one by one. */
const LISTED = 200;

/** Where the box starts: across the top of the page. */
const START: View = { left: 0.08, top: 0.05, right: 0.6, bottom: 0.12 };

/** Settings and the list of files to come. */
const Splitter = ({
  pdf,
  pages,
}: {
  pdf: OpenPdf;
  pages: readonly PageText[];
}) => {
  const rows = useMemo(() => pages.map(readRows), [pages]);
  const labels = useMemo(() => suggestLabels(rows), [rows]);
  const [way, setWay] = useState<Way>("label");
  const [label, setLabel] = useState(labels[0] ?? "");
  const [first, setFirst] = useState("");
  const [area, setArea] = useState(START);
  const [shown, setShown] = useState(0);
  const [gather, setGather] = useState(false);
  const [pattern, setPattern] = useState("{text}");

  const values = useMemo(
    () =>
      way === "area"
        ? pages.map((page) => textInside(page, area) || undefined)
        : way === "label"
          ? rows.map((own) => valueAfter(own, label))
          : rows.map((own) =>
              hasText(own, first)
                ? // The label, if there is one, still gives the better name.
                  (valueAfter(own, label) ?? "")
                : undefined,
            ),
    [way, pages, rows, area, label, first],
  );
  const found = values.filter((value) => value !== undefined).length;
  const files = useMemo(() => {
    if (!found) return [];
    const groups = groupPages(values, {
      gather: gather && way !== "starts",
      starts: way === "starts",
    });
    const names = makeUnique(
      groups.map(({ value }, index) =>
        nameFile(pattern, {
          value: value || undefined,
          number: index + 1,
          count: groups.length,
          original: pdf.name,
        }),
      ),
    );
    return groups.map((group, index) => ({ ...group, name: names[index] }));
  }, [found, values, gather, way, pattern, pdf.name]);
  const input = useMemo(
    () =>
      files.length > 1
        ? {
            source: { file: pdf.file, password: pdf.password },
            original: pdf.name,
            parts: files.map(({ name, pages: own }) => ({ name, pages: own })),
          }
        : null,
    [files, pdf],
  );
  const missing = values.flatMap((value, page) =>
    value === undefined ? [page] : [],
  );
  const isAsked = way === "area" || (way === "label" ? label : first).trim();

  return (
    <div className="space-y-4">
      <ChoiceCards
        label="How to tell the documents apart"
        value={way}
        options={WAYS}
        onChange={setWay}
      />
      {way === "starts" && (
        <TextField
          label="Text on the first page of each document"
          value={first}
          onChange={setFirst}
          placeholder="Tax invoice"
          hint="Capital letters and spaces don't matter. Page 1 of often works well."
          spellCheck={false}
          className="max-w-xl"
        />
      )}
      {way !== "area" && (
        <div className="space-y-2">
          <TextField
            label={
              way === "label"
                ? "Label in front of the text"
                : "Label to name the files after (optional)"
            }
            value={label}
            onChange={setLabel}
            placeholder="Employee ID"
            hint="Type it as it is printed on the page."
            spellCheck={false}
            className="max-w-xl"
          />
          {labels.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-sm">
              <span className="mr-1 text-muted">Found in this file:</span>
              {labels.map((name) => (
                <Button
                  key={name}
                  variant="secondary"
                  size="sm"
                  aria-pressed={name === label}
                  className={cn(
                    name === label && "border-accent bg-accent-soft",
                  )}
                  onClick={() => setLabel(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
      {way === "area" && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="min-w-56 flex-1 text-sm text-muted">
              Drag a box around the text that is different on each document,
              with a little room for longer ones.
            </p>
            <Pager
              kind="Page"
              index={shown}
              count={pages.length}
              onChange={setShown}
            />
          </div>
          <CropEditor
            document={pdf.document}
            page={shown}
            view={area}
            onChange={setArea}
          />
          <p role="status" className="text-sm wrap-anywhere">
            <span className="text-muted">In the box on this page:</span>{" "}
            {values[shown] ?? "nothing"}
          </p>
        </div>
      )}
      <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
        <TextField
          label="File names"
          value={pattern}
          onChange={setPattern}
          hint="{text} is what was found, {number} counts the files, {file} is the name of this PDF."
          spellCheck={false}
          className="w-full max-w-xl"
        />
        {way !== "starts" && (
          <div className="sm:pt-9">
            <Checkbox
              label="Join pages with the same text, even when they are apart"
              checked={gather}
              onChange={(event) => setGather(event.target.checked)}
            />
          </div>
        )}
      </div>
      {isAsked && !found && (
        <p role="status" className="text-sm text-warning">
          {way === "area"
            ? "There is no text in this box on any page."
            : `No page has “${(way === "label" ? label : first).trim()}”${way === "label" ? " with a text after it" : ""}.`}
        </p>
      )}
      {files.length > 0 && (
        <div className="space-y-2">
          <p role="status" className="text-sm">
            <span className="font-medium">
              {pluralize(files.length, "file")}
            </span>
            {files.length === 1 && (
              <span className="text-muted">
                , so there is nothing to split. Try another label or place.
              </span>
            )}
          </p>
          {missing.length > 0 && (
            <p className="text-sm text-muted">
              {way === "starts"
                ? "Pages without the text go with the page before them."
                : `Nothing was found on ${missing.length === 1 ? "page" : "pages"} ${writeRanges(missing)}. ${missing.length === 1 ? "It goes" : "They go"} with the page before${missing.includes(0) ? ", or into a file of its own at the start" : ""}.`}
            </p>
          )}
          <ol
            aria-label="Files to make"
            className="max-h-80 divide-y divide-border overflow-y-auto rounded-lg border border-border text-sm"
          >
            {files.slice(0, LISTED).map(({ name, pages: own }, index) => (
              <li key={index} className="flex items-baseline gap-3 px-3 py-1.5">
                <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
                <span className="max-w-[40%] shrink-0 text-right text-muted tabular-nums">
                  {own.length === 1 ? "Page" : "Pages"} {writeRanges(own)}
                </span>
              </li>
            ))}
            {files.length > LISTED && (
              <li className="px-3 py-1.5 text-muted">
                and {files.length - LISTED} more
              </li>
            )}
          </ol>
        </div>
      )}
      <RunBar
        job="split"
        input={input}
        label="Split PDF"
        busyLabel="Splitting"
        zipName={`${stem(pdf.name)}-split.zip`}
        hint={
          input
            ? "Look through the names first. All files are saved together as a ZIP."
            : "Say how to tell the documents apart first."
        }
      />
    </div>
  );
};

/** Reads the words of all pages. */
const readFile: Task<{ pdf: OpenPdf }, PageText[]> = ({ pdf }, options) =>
  readPages(pdf, {}, options);

/** Reads the opened file, then shows the settings, or says that it is a scan. */
const Reader = ({ pdf }: { pdf: OpenPdf }) => {
  const input = useMemo(() => ({ pdf }), [pdf]);
  return (
    <AutoTask task={readFile} input={input} label="Reading pages">
      {(pages) =>
        pages.some(({ layers }) => layers.length) ? (
          <Splitter pdf={pdf} pages={pages} />
        ) : (
          <div className="space-y-2 text-sm">
            <StatusLine error="There is no text in this file. It is probably a scan, which is only a picture of the words." />
            <p className="text-muted">
              Run it through{" "}
              <Link
                href="/tools/ocr-pdf"
                className="font-medium text-accent underline"
              >
                OCR PDF
              </Link>{" "}
              first, then come back with the new file.
            </p>
          </div>
        )
      }
    </AutoTask>
  );
};

/** Split PDF by text: makes one file for each person, invoice or order and names it after them. */
const SplitPdfByText = () => (
  <SinglePdf title="Drop the PDF to split" sample="payslips">
    {(pdf) => <Reader key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default SplitPdfByText;
