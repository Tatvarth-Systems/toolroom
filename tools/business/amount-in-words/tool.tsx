"use client";

import { useId, useMemo, useState } from "react";
import { Eraser } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { CURRENCY_WORDS } from "@/lib/amount-in-words";
import { formatNumber } from "@/lib/money";

import {
  convertList,
  MAX_ROWS,
  type Language,
  type LetterCase,
  type WordsRow,
} from "./logic";

const LANGUAGES = [
  { value: "english", label: "English" },
  { value: "hindi", label: "हिन्दी" },
] as const;

const CASES = [
  { value: "title", label: "Capitalised" },
  { value: "upper", label: "ALL CAPITALS" },
] as const;

const CURRENCIES = Object.entries(CURRENCY_WORDS).map(([value, names]) => ({
  value,
  label: `${value} – ${names.main[1]}`,
}));

/** One amount in large type, ready to copy onto a cheque. */
const SingleResult = ({ row, lang }: { row: WordsRow; lang: string }) => (
  <div className="space-y-4">
    <div
      role="status"
      className="rounded-card border border-border-strong bg-surface-muted px-5 py-4"
    >
      <p className="text-sm text-muted tabular-nums">
        {row.figures ?? "Amount"}
      </p>
      <p
        lang={row.words && lang}
        className="mt-1.5 text-2xl leading-snug font-semibold wrap-break-word"
      >
        {row.words ?? `${row.error}.`}
      </p>
    </div>
    {row.words && <CopyButton value={row.words} label="Copy words" />}
  </div>
);

/** A list of amounts with their words; copying gives two columns that paste into a spreadsheet. */
const ListResult = ({
  rows,
  skipped,
  lang,
}: {
  rows: readonly WordsRow[];
  skipped: number;
  lang: string;
}) => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p role="status" className="text-sm font-medium">
        {formatNumber(rows.length)} amounts
      </p>
      <CopyButton
        value={rows
          .map((row) => `${row.source}\t${row.words ?? row.error}`)
          .join("\n")}
        label="Copy for Excel"
      />
    </div>
    <div
      className="max-h-112 overflow-auto rounded-card border border-border"
      tabIndex={0}
      role="region"
      aria-label="Amounts in words"
    >
      <dl className="divide-y divide-border text-sm">
        {rows.map((row, index) => (
          <div key={index} className="space-y-0.5 px-4 py-2.5">
            <dt className="text-muted tabular-nums">
              {row.figures ?? row.source}
            </dt>
            <dd
              lang={row.words && lang}
              className={row.words ? "wrap-break-word" : "text-danger"}
            >
              {row.words ?? row.error}
            </dd>
          </div>
        ))}
      </dl>
    </div>
    {skipped > 0 && (
      <p className="text-sm text-danger">
        Only the first {formatNumber(MAX_ROWS)} were converted.{" "}
        {formatNumber(skipped)} more were left out.
      </p>
    )}
  </div>
);

/** Amount in words UI: one amount or a pasted list, in English or Hindi. */
const AmountInWords = () => {
  const id = useId();
  const [text, setText] = useState("1,25,750.50");
  const [currency, setCurrency] = useState("INR");
  const [language, setLanguage] = useState<Language>("english");
  const [letterCase, setLetterCase] = useState<LetterCase>("title");

  // Hindi wording is for rupees only, so other currencies always use English.
  const shown: Language = currency === "INR" ? language : "english";
  const { rows, skipped } = useMemo(
    () => convertList(text, currency, shown, letterCase),
    [text, currency, shown, letterCase],
  );
  const lang = shown === "hindi" ? "hi" : "en";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor={id} className="block text-sm font-medium">
            Amount, or a list with one on each line
          </label>
          <Textarea
            id={id}
            value={text}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            placeholder="1,25,750.50"
            className="min-h-28 text-lg tabular-nums"
          />
        </div>
        <SelectField
          label="Currency"
          value={currency}
          onChange={setCurrency}
          options={CURRENCIES}
        />
        <div className="flex flex-wrap gap-3">
          {currency === "INR" && (
            <SegmentedControl
              label="Language"
              options={LANGUAGES}
              value={language}
              onChange={setLanguage}
            />
          )}
          {shown === "english" && (
            <SegmentedControl
              label="Letters"
              options={CASES}
              value={letterCase}
              onChange={setLetterCase}
            />
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={() => setText("")}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
      <div className="min-w-0">
        {rows.length === 0 && (
          <ResultEmpty>Enter an amount to see it in words</ResultEmpty>
        )}
        {rows.length === 1 && <SingleResult row={rows[0]} lang={lang} />}
        {rows.length > 1 && (
          <ListResult rows={rows} skipped={skipped} lang={lang} />
        )}
      </div>
    </div>
  );
};

export default AmountInWords;
