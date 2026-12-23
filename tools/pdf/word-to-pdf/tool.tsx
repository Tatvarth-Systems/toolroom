"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Printer, RefreshCw, Sparkles } from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { usePrintTitle } from "@/lib/use-print-title";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { AutoTask } from "../_kit/auto-task";
import { safeName } from "../_kit/file-name";
import { runJob } from "../_kit/run-job";
import type { Task } from "../_kit/use-task";
import type { WordPages } from "../_word/draw";
import { fillRoot, WordPagesView } from "../_word/word-pages";

const TYPES =
  ".docx,.docm,.dotx,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** Loads the layout of Word files in the browser only. */
const loadDraw = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("../_word/draw");

/** Draws the document in the browser. */
const draw: Task<{ file: File }, WordPages> = async ({ file }, options) => {
  const { drawWord } = await loadDraw();
  return drawWord(file, {
    signal: options.signal,
    // How many pages there will be isn't known before the end.
    report: (pages) => options.report(pages, pages),
  });
};

/** Gives each size of paper a name and says which one a page is on. */
const listPapers = (sizes: WordPages["sizes"]) => {
  const papers: WordPages["sizes"] = [];
  const names = sizes.map(({ width, height }) => {
    let index = papers.findIndex(
      (paper) =>
        Math.abs(paper.width - width) < 1 &&
        Math.abs(paper.height - height) < 1,
    );
    if (index < 0) index = papers.push({ width, height }) - 1;
    return `word-${index}`;
  });
  return { papers, names };
};

/** The copy that goes to the printer. It is the only thing on the page that prints. */
const PrintCopy = ({ word, title }: { word: WordPages; title: string }) => {
  usePrintTitle(title);
  const host = useRef<HTMLDivElement>(null);
  const { papers, names } = useMemo(() => listPapers(word.sizes), [word.sizes]);

  useEffect(() => {
    if (!host.current) return;
    // One pixel less than the paper, or rounding would add empty pages.
    const rules = names.map(
      (name, index) =>
        `.docx-wrapper > section.docx:nth-child(${index + 1}) { page: ${name}; height: ${word.sizes[index].height - 1}px; min-height: 0 !important; overflow: hidden; }`,
    );
    fillRoot(
      host.current,
      word,
      `${rules.join("\n")}
.docx-wrapper > section.docx:not(:last-child) { break-after: page; }`,
    );
  }, [word, names]);

  return createPortal(
    <>
      <style>
        {papers
          .map(
            ({ width, height }, index) =>
              `@page word-${index} { size: ${width}px ${height}px; margin: 0; }`,
          )
          .join("\n")}
        {".print-only.is-word { page: auto; }"}
      </style>
      <div ref={host} className="print-only is-word" />
    </>,
    document.body,
  );
};

/** Preview of the pages with the button that opens the print window. */
const Result = ({ file, word }: { file: File; word: WordPages }) => {
  const count = word.pages.length;
  const { papers } = listPapers(word.sizes);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Save as PDF
        </Button>
        <p className="min-w-0 flex-1 basis-64 text-sm text-muted">
          Your browser&apos;s print window opens with these{" "}
          {pluralize(count, "page")}. Choose Save as PDF there instead of a
          printer.
        </p>
      </div>
      {word.found.changes && (
        <p className="text-sm text-warning">
          This document has tracked changes. The pages show the text as if all
          of them were accepted.
        </p>
      )}
      {word.found.comments && (
        <p className="text-sm text-muted">Comments are left out.</p>
      )}
      {papers.length > 1 && (
        <p className="text-sm text-muted">
          The pages have different sizes. Chrome and Edge keep each one; other
          browsers may use one size for all.
        </p>
      )}
      <WordPagesView word={word} label="Pages of the PDF" />
      <p className="text-sm text-muted">
        Compare the pages with Word before you send them. Lines and pages can
        end in other places, above all when this device doesn&apos;t have the
        fonts of the document.
      </p>
      <PrintCopy
        word={word}
        title={
          safeName(file.name.replace(/\.(?:docx|docm|dotx)$/i, "")) ||
          "document"
        }
      />
    </div>
  );
};

/** Word to PDF: draws a Word document on pages and hands them to the browser's print window. */
const WordToPdf = () => {
  const [input, setInput] = useState<{ file: File }>();
  const [problem, setProblem] = useState<string>();

  /** Opens the made-up document. */
  const openSample = async () => {
    try {
      const { name, data } = await runJob("wordSample", undefined);
      setProblem(undefined);
      setInput({ file: new File([data], name) });
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
  };

  if (!input)
    return (
      <div className="space-y-3">
        <FileDrop
          accept={TYPES}
          onFiles={([file]) => {
            setProblem(undefined);
            setInput({ file });
          }}
          title="Drop a Word document"
          hint="A .docx file. It is opened by your browser and stays on this device."
          className="py-12"
        />
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={() => void openSample()}>
            <Sparkles aria-hidden="true" />
            Try it with a sample
          </Button>
        </div>
        {problem && <StatusLine error={problem} />}
      </div>
    );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <FileText className="size-5 text-muted" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-sm font-medium">
          {input.file.name}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setInput(undefined)}>
          <RefreshCw aria-hidden="true" />
          Another file
        </Button>
      </div>
      <AutoTask task={draw} input={input} label="Laying out the pages">
        {(word) => <Result file={input.file} word={word} />}
      </AutoTask>
    </div>
  );
};

export default WordToPdf;
