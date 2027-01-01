"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { cn, pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { formatCount } from "@/tools/data/_table/format";
import { TextOutput } from "@/tools/text/_kit/text-output";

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
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { writeText, type TextOptions, type TextStyle } from "./logic";

const STYLES = [
  {
    value: "flow",
    label: "Paragraphs",
    hint: "Joins broken lines and split words. Best for reading and pasting.",
  },
  {
    value: "lines",
    label: "Line by line",
    hint: "Keeps every line break the way the page has it.",
  },
  {
    value: "layout",
    label: "Like the page",
    hint: "Uses spaces to keep columns and forms in place.",
  },
  {
    value: "markdown",
    label: "Markdown",
    hint: "Marks headings, lists, links, bold text and tables.",
  },
] as const satisfies readonly {
  value: TextStyle;
  label: string;
  hint: string;
}[];

const BETWEEN = [
  { value: "gap", label: "Empty line" },
  { value: "label", label: "Page number" },
  { value: "none", label: "Nothing" },
] as const;

/** A remark about the text that the visitor should know before using it. */
const Note = ({ children }: { children: ReactNode }) => (
  <p className="flex items-start gap-1.5 text-sm text-warning">
    <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

/** Shows the text of the pages that were read, in the chosen form. */
const Result = ({
  pdf,
  pages,
  style,
}: {
  pdf: OpenPdf;
  pages: readonly PageText[];
  style: TextStyle;
}) => {
  const count = pages.length;
  const choice = usePageChoice(count, count > 1 ? `1-${count}` : "1");
  const [between, setBetween] = useState<TextOptions["between"]>("gap");
  const [dropRepeats, setDropRepeats] = useState(false);
  const chosen = useMemo(
    () => choice.pages.map((page) => ({ page, text: pages[page] })),
    [choice.pages, pages],
  );
  const text = useMemo(
    () => writeText(chosen, { style, dropRepeats, between }),
    [chosen, style, dropRepeats, between],
  );
  const { empty, garbled, legacyHindi } = useMemo(
    () => checkText(chosen),
    [chosen],
  );
  const words = useMemo(() => text.match(/\S+/g)?.length ?? 0, [text]);
  const isMarkdown = style === "markdown";

  return (
    <div className="space-y-4">
      {count > 1 && (
        <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
          <PagesField choice={choice} count={count} />
          <div className="flex-1 sm:pt-7">
            <OptionBar>
              <InlineSelect
                label="Between pages"
                value={between}
                options={BETWEEN}
                onChange={setBetween}
              />
              {count > 2 && (
                <Checkbox
                  label="Leave out repeated headers, footers and page numbers"
                  checked={dropRepeats}
                  onChange={(event) => setDropRepeats(event.target.checked)}
                />
              )}
            </OptionBar>
          </div>
        </div>
      )}
      {empty.length > 0 && (
        <Note>
          {empty.length === chosen.length
            ? "There is no text in this file. It is probably a scan, which is a picture of the words, so there is nothing to copy."
            : `No text on ${empty.length === 1 ? "page" : "pages"} ${writeRanges(empty)}. ${empty.length === 1 ? "It is" : "They are"} probably scanned or empty.`}{" "}
          <Link href="/tools/ocr-pdf" className="font-medium underline">
            OCR PDF
          </Link>{" "}
          can read the words of a scan.
        </Note>
      )}
      {garbled && (
        <Note>
          This file doesn&apos;t say which letters some of its shapes stand for,
          so parts of the text are unreadable. Copying from most PDF programs
          gives the same result.
        </Note>
      )}
      {legacyHindi && (
        <Note>
          This looks like Hindi in an old font such as Kruti Dev. Copy the text
          into{" "}
          <Link
            href="/tools/kruti-dev-to-unicode"
            className="font-medium underline"
          >
            Kruti Dev to Unicode
          </Link>{" "}
          to make it readable everywhere.
        </Note>
      )}
      {text && (
        <TextOutput
          label={`${pluralize(chosen.length, "page")} · ${formatCount(words)} ${words === 1 ? "word" : "words"}`}
          value={text}
          placeholder=""
          filename={`${stem(pdf.name)}.${isMarkdown ? "md" : "txt"}`}
          mono={style === "layout" || isMarkdown}
          className={cn(
            "[&_textarea]:min-h-96",
            style === "layout" && "[&_textarea]:whitespace-pre",
          )}
        />
      )}
    </div>
  );
};

/** Reads all pages; `deep` includes fonts, links and drawn lines. */
const readFile: Task<{ pdf: OpenPdf; deep: boolean }, PageText[]> = (
  { pdf, deep },
  options,
) => readPages(pdf, { looks: deep, rules: deep }, options);

/** Reads the opened file as soon as it is there. */
const TextReader = ({ pdf }: { pdf: OpenPdf }) => {
  const [style, setStyle] = useState<TextStyle>("flow");
  // Fonts and drawn lines take longer to read and only Markdown needs them.
  const [deep, setDeep] = useState(false);
  const input = useMemo(() => ({ pdf, deep }), [pdf, deep]);

  return (
    <div className="space-y-4">
      <ChoiceCards
        label="Write the text as"
        value={style}
        options={STYLES}
        onChange={(next) => {
          setStyle(next);
          if (next === "markdown") setDeep(true);
        }}
      />
      <AutoTask task={readFile} input={input} label="Reading pages">
        {(pages) => <Result pdf={pdf} pages={pages} style={style} />}
      </AutoTask>
    </div>
  );
};

/** PDF to text: takes the words out of a PDF as plain text or Markdown. */
const PdfToText = () => (
  <SinglePdf
    title="Drop the PDF to take the text from"
    sample="article"
    warn={false}
  >
    {(pdf) => <TextReader key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfToText;
