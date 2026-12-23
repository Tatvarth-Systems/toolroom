"use client";

import { useMemo, useState } from "react";

import { pluralize } from "@/lib/utils";
import { TextOutput } from "@/tools/text/_kit/text-output";

import { AutoTask } from "../_kit/auto-task";
import { ChoiceCards } from "../_kit/choice-cards";
import { outputName, stem } from "../_kit/file-name";
import { usePageChoice } from "../_kit/page-choice";
import { writeRanges } from "../_kit/page-ranges";
import type { PageText } from "../_kit/page-text";
import { PagesField } from "../_kit/pages-field";
import { checkText } from "../_kit/paragraphs";
import { SinglePdf } from "../_kit/pdf-input";
import { readPages } from "../_kit/read-pages";
import { ResultPanel, type Outcome } from "../_kit/result-panel";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { writeText } from "../pdf-to-text/logic";
import type { ReadPage } from "./logic";
import type { Language } from "./recognize";
import { countLetters, dropKnown, howSure, toPageText } from "./words";

const LANGUAGES = [
  {
    value: "english",
    label: "English",
    hint: "Also fine for most text in the Latin alphabet, apart from accents.",
  },
  {
    value: "hindi",
    label: "Hindi",
    hint: "For pages in Devanagari only.",
  },
  {
    value: "both",
    label: "English and Hindi",
    hint: "For mixed pages, such as many forms and bills in India.",
  },
] as const satisfies readonly {
  value: Language;
  label: string;
  hint: string;
}[];

const WAYS = [
  {
    value: "scans",
    label: "Pages without text",
    hint: "Reads scanned pages and leaves all others as they are.",
  },
  {
    value: "all",
    label: "Pictures on all pages",
    hint: "Also reads words inside pictures and screenshots. Text that is there already stays.",
  },
  {
    value: "redo",
    label: "Replace the text",
    hint: "For files whose text comes out as nonsense. Pages become pictures with new text behind them.",
  },
] as const;

type Way = (typeof WAYS)[number]["value"];

/** Fewest letters that make a page one with text. A stamp or a page number alone doesn't count. */
const FEW = 40;

/** Below this, a word is listed for checking. */
const UNSURE = 70;

/** Most words listed for checking. */
const LISTED = 80;

type Settings = {
  pdf: OpenPdf;
  texts: readonly PageText[];
  pages: readonly number[];
  way: Way;
  language: Language;
};

type Result = Outcome & {
  text: string;
  unsure: { page: number; text: string }[];
};

/** Loads the text recognition in the browser only. */
const loadReader = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("./recognize");

/** Reads the pages, then puts the words behind them. */
const recognize: Task<Settings, Result> = async (
  { pdf, texts, pages, way, language },
  options,
) => {
  const { recognizePages } = await loadReader();
  const read = (
    await recognizePages(
      { document: pdf.document, pages, language, withPictures: way === "redo" },
      options,
    )
  ).map((page): ReadPage => ({
    ...page,
    lines:
      way === "redo" ? page.lines : dropKnown(page.lines, texts[page.page]),
  }));
  const file = await runJob(
    "letter",
    {
      source: { file: pdf.file, password: pdf.password },
      pages: read,
      name: outputName(pdf.name, "searchable"),
    },
    { signal: options.signal },
  );
  const words = read.flatMap(({ page, lines }) =>
    lines.flatMap((line) => line.words.map((word) => ({ page, ...word }))),
  );
  const unsure = words.filter(({ sure }) => sure < UNSURE);
  const empty = read.filter(({ lines }) => !lines.length);
  const turned = read.filter(({ turn }) => turn);
  const sure = howSure(read.flatMap(({ lines }) => lines));
  return {
    file,
    isGood: words.length > 0 && sure >= UNSURE,
    headline: !words.length
      ? "No words were found"
      : `${pluralize(words.length, "word")} on ${pluralize(read.length - empty.length, "page")} can now be searched and copied`,
    notes: [
      ...(words.length && sure < UNSURE
        ? [
            "Much of it was hard to read. Another language, or a sharper scan with 300 dots per inch, may help.",
          ]
        : []),
      ...(empty.length && words.length
        ? [
            `Nothing was found on ${empty.length === 1 ? "page" : "pages"} ${writeRanges(empty.map(({ page }) => page))}.`,
          ]
        : []),
      ...(turned.length
        ? [
            `Turned ${turned.length === 1 ? "page" : "pages"} ${writeRanges(turned.map(({ page }) => page))} upright.`,
          ]
        : []),
    ],
    text: writeText(
      read.map(({ page, lines }) => ({
        page,
        text: toPageText(lines, pdf.sizes[page]),
      })),
      { style: "lines", dropRepeats: false, between: "gap" },
    ),
    unsure: unsure.map(({ page, text }) => ({ page, text })),
  };
};

/** Lists words that the reader wasn't sure about. */
const Unsure = ({ words }: { words: Result["unsure"] }) =>
  words.length > 0 && (
    <details className="text-sm">
      <summary className="cursor-pointer font-medium">
        {pluralize(words.length, "word")} to check
      </summary>
      <p className="mt-1 text-muted">
        These were hard to read. Others can be wrong too, so compare names,
        dates and amounts with the page.
      </p>
      <ul className="mt-2 flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
        {words.slice(0, LISTED).map(({ page, text }, index) => (
          <li
            key={index}
            className="rounded border border-border bg-surface-muted px-1.5 py-0.5 wrap-anywhere"
          >
            {text} <span className="text-xs text-muted">p. {page + 1}</span>
          </li>
        ))}
        {words.length > LISTED && (
          <li className="px-1.5 py-0.5 text-muted">
            and {words.length - LISTED} more
          </li>
        )}
      </ul>
    </details>
  );

/** Choices and result for one opened file. */
const Recognizer = ({
  pdf,
  texts,
}: {
  pdf: OpenPdf;
  texts: readonly PageText[];
}) => {
  const count = texts.length;
  const scanned = useMemo(
    () =>
      new Set(
        texts.flatMap((text, page) => (countLetters(text) < FEW ? [page] : [])),
      ),
    [texts],
  );
  const isGarbled = useMemo(() => {
    const { garbled, legacyHindi } = checkText(
      texts.map((text, page) => ({ page, text })),
    );
    return garbled || legacyHindi;
  }, [texts]);
  const [way, setWay] = useState<Way>(
    isGarbled ? "redo" : scanned.size ? "scans" : "all",
  );
  const [language, setLanguage] = useState<Language>("english");
  const choice = usePageChoice(count, count > 1 ? `1-${count}` : "1");
  const input = useMemo(() => {
    const pages = choice.pages.filter(
      (page) => way !== "scans" || scanned.has(page),
    );
    return pages.length ? { pdf, texts, pages, way, language } : null;
  }, [choice.pages, way, scanned, pdf, texts, language]);

  return (
    <div className="space-y-4">
      <p className="text-sm">
        {scanned.size === count
          ? `${count === 1 ? "This page is" : `${count === 2 ? "Both" : `All ${count}`} pages are`} without text, as in a scan.`
          : scanned.size
            ? `${pluralize(scanned.size, "page")} of ${count} ${scanned.size === 1 ? "has" : "have"} no text: ${writeRanges([...scanned])}.`
            : isGarbled
              ? "This file has text, but parts of it come out as other letters when they are copied. Replace the text to repair that."
              : "Every page has text already. You can still read the words inside its pictures."}
      </p>
      <ChoiceCards
        label="Language of the pages"
        value={language}
        options={LANGUAGES}
        onChange={setLanguage}
      />
      <ChoiceCards
        label="What to read"
        value={way}
        options={WAYS}
        onChange={setWay}
      />
      <PagesField choice={choice} count={count} />
      <ResultPanel
        pdf={pdf}
        input={input}
        task={recognize}
        label="Recognize text"
        busyLabel="Reading the words"
        hint={
          input
            ? `${pluralize(input.pages.length, "page")} to read. The first time, your browser loads about 5 to 10 MB for this.`
            : way === "scans" && !choice.error
              ? "None of these pages is without text."
              : "Choose at least one page."
        }
      >
        {({ text, unsure }) =>
          text && (
            <div className="space-y-3">
              <Unsure words={unsure} />
              <TextOutput
                label="Text that was read"
                value={text}
                placeholder=""
                filename={`${stem(pdf.name)}.txt`}
                className="[&_textarea]:min-h-56"
              />
            </div>
          )
        }
      </ResultPanel>
    </div>
  );
};

/** Reads the text that is there already. */
const readFile: Task<{ pdf: OpenPdf }, PageText[]> = ({ pdf }, options) =>
  readPages(pdf, {}, options);

/** Looks which pages have text as soon as a file is open. */
const Reader = ({ pdf }: { pdf: OpenPdf }) => {
  const input = useMemo(() => ({ pdf }), [pdf]);
  return (
    <AutoTask task={readFile} input={input} label="Looking for text">
      {(texts) => <Recognizer pdf={pdf} texts={texts} />}
    </AutoTask>
  );
};

/** OCR PDF: makes scanned pages searchable and gives their text. */
const OcrPdf = () => (
  <SinglePdf title="Drop the scanned PDF" sample="words">
    {(pdf) => <Reader key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default OcrPdf;
