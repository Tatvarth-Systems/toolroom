"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Download, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import { formatBytes } from "@/tools/data/_table/format";

import { AutoTask } from "../_kit/auto-task";
import { ChoiceCards } from "../_kit/choice-cards";
import { stem } from "../_kit/file-name";
import { usePageChoice } from "../_kit/page-choice";
import { writeRanges } from "../_kit/page-ranges";
import type { PageText } from "../_kit/page-text";
import { PagesField } from "../_kit/pages-field";
import { checkText } from "../_kit/paragraphs";
import { SinglePdf } from "../_kit/pdf-input";
import { readPages } from "../_kit/read-pages";
import { saveFiles } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { WordPagesView } from "../_word/word-pages";
import type { Converted } from "./convert";

const WAYS = [
  {
    value: "pages",
    label: "Keep the pages",
    hint: "Every page of the PDF starts a new page in Word. Best for letters, contracts and reports.",
  },
  {
    value: "flow",
    label: "One running text",
    hint: "Joins paragraphs across pages. Best for long texts that you want to rewrite.",
  },
] as const;

type Input = {
  pdf: OpenPdf;
  texts: readonly PageText[];
  /** Pages to convert, counted from 0. */
  pages: readonly number[];
  keepPages: boolean;
};

/** Loads the converter in the browser only. */
const loadConverter = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("./convert");

/** Converts the chosen pages in the browser. */
const convert: Task<Input, Converted> = async (
  { pdf, texts, pages, keepPages },
  options,
) => {
  const { convertPages } = await loadConverter();
  return convertPages(
    { pdf, texts, pages, keepPages, name: `${stem(pdf.name)}.docx` },
    options,
  );
};

/** A remark about the text that the visitor should know before using it. */
const Note = ({ children }: { children: ReactNode }) => (
  <p className="flex items-start gap-1.5 text-sm text-warning">
    <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

/** The finished document with a preview of its first pages. */
const Result = ({ file, word, isCut, scans, counts }: Converted) => {
  const found = [
    counts.headings && pluralize(counts.headings, "heading"),
    counts.tables && pluralize(counts.tables, "table"),
    counts.pictures && pluralize(counts.pictures, "picture"),
  ].filter(Boolean);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="lg" onClick={() => saveFiles([file], file.name)}>
          <Download aria-hidden="true" />
          Download Word file
        </Button>
        <p role="status" className="min-w-0 flex-1 basis-56 text-sm text-muted">
          {formatBytes(file.data.length)}
          {found.length > 0 && ` · Found ${found.join(", ")}`}
        </p>
      </div>
      {scans.length > 0 && (
        <Note>
          {scans.length === 1 ? "Page" : "Pages"} {writeRanges(scans)}{" "}
          {scans.length === 1 ? "has" : "have"} no text that could be read, as
          in a scan, so the Word file only has a picture there. To get text that
          you can edit, run the PDF through{" "}
          <Link href="/tools/ocr-pdf" className="font-medium underline">
            OCR PDF
          </Link>{" "}
          first and open the result here.
        </Note>
      )}
      <WordPagesView word={word} label="Preview of the Word file" />
      <p className="text-sm text-muted">
        {isCut && "The preview shows the beginning. "}
        This is how the new file looks, so compare it with your PDF. Colours,
        drawn lines and text side by side aren&apos;t carried over, and Word may
        end pages in slightly other places.
      </p>
    </div>
  );
};

/** Choices and result for one opened file. */
const Converter = ({
  pdf,
  texts,
}: {
  pdf: OpenPdf;
  texts: readonly PageText[];
}) => {
  const count = texts.length;
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("pages");
  const choice = usePageChoice(count, count > 1 ? `1-${count}` : "1");
  const input = useMemo(
    () => ({ pdf, texts, pages: choice.pages, keepPages: way === "pages" }),
    [pdf, texts, choice.pages, way],
  );
  const { garbled, legacyHindi } = useMemo(
    () => checkText(texts.map((text, page) => ({ page, text }))),
    [texts],
  );
  return (
    <div className="space-y-4">
      {count > 1 && (
        <>
          <ChoiceCards
            label="Pages in Word"
            value={way}
            options={WAYS}
            onChange={setWay}
          />
          <PagesField choice={choice} count={count} />
        </>
      )}
      {garbled && (
        <Note>
          This file doesn&apos;t say which letters some of its shapes stand for,
          so parts of the text come out as nonsense. Choose Replace the text in{" "}
          <Link href="/tools/ocr-pdf" className="font-medium underline">
            OCR PDF
          </Link>{" "}
          and convert the result.
        </Note>
      )}
      {legacyHindi && (
        <Note>
          This looks like Hindi in an old font such as Kruti Dev. In Word, it is
          only readable with that font.{" "}
          <Link
            href="/tools/kruti-dev-to-unicode"
            className="font-medium underline"
          >
            Kruti Dev to Unicode
          </Link>{" "}
          turns the text into letters that work everywhere.
        </Note>
      )}
      {choice.pages.length > 0 && (
        <AutoTask task={convert} input={input} label="Making the Word file">
          {(output) => <Result {...output} />}
        </AutoTask>
      )}
    </div>
  );
};

/** Reads the text with its fonts, lines and pictures. */
const readFile: Task<{ pdf: OpenPdf }, PageText[]> = ({ pdf }, options) =>
  readPages(pdf, { looks: true, rules: true, pictures: true }, options);

/** Reads the opened file as soon as it is there. */
const Reader = ({ pdf }: { pdf: OpenPdf }) => {
  const input = useMemo(() => ({ pdf }), [pdf]);
  return (
    <AutoTask task={readFile} input={input} label="Reading pages">
      {(texts) => <Converter pdf={pdf} texts={texts} />}
    </AutoTask>
  );
};

/** PDF to Word: rebuilds the text, tables and pictures of a PDF as a document that can be edited. */
const PdfToWord = () => (
  <SinglePdf
    title="Drop the PDF to edit in Word"
    sample="proposal"
    warn={false}
  >
    {(pdf) => <Reader key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfToWord;
