"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { OptionBar } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { formatDecimal, formatNumber } from "../_kit/format";
import { ProseInput } from "../_kit/prose-input";
import { frequencyCsv, wordFrequency, type PhraseLength } from "./logic";

const LENGTHS = [
  { value: "1", label: "Words" },
  { value: "2", label: "2-word phrases" },
  { value: "3", label: "3-word phrases" },
] as const;

const SAMPLE = `Masala chai is a spiced tea from India. A good masala chai starts with strong black tea, milk and sugar, then adds ginger, cardamom and cloves.

Every family has its own masala chai recipe. Some add more ginger in winter; others like a milder tea with extra milk. Whatever the recipe, masala chai is best served hot.`;

/** Rows drawn in the table; the CSV has all of them. */
const SHOWN_ROWS = 200;

/** Word frequency counter: how often each word or phrase appears, with keyword density. */
const WordFrequencyCounter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [length, setLength] = useState<"1" | "2" | "3">("1");
  const [skipStopWords, setSkipStopWords] = useState(true);
  const [skipNumbers, setSkipNumbers] = useState(true);
  const [matchCase, setMatchCase] = useState(false);

  const result = useMemo(
    () =>
      wordFrequency(text, {
        phraseLength: Number(length) as PhraseLength,
        skipStopWords,
        skipNumbers,
        matchCase,
      }),
    [text, length, skipStopWords, skipNumbers, matchCase],
  );
  const top = result.rows[0]?.count ?? 0;

  return (
    <div className="space-y-5">
      <OptionBar>
        <SegmentedControl
          label="Count"
          options={LENGTHS}
          value={length}
          onChange={setLength}
        />
        <Checkbox
          label="Skip filler words"
          checked={skipStopWords}
          onChange={(event) => setSkipStopWords(event.target.checked)}
        />
        <Checkbox
          label="Skip numbers"
          checked={skipNumbers}
          onChange={(event) => setSkipNumbers(event.target.checked)}
        />
        <Checkbox
          label="Match capitals"
          checked={matchCase}
          onChange={(event) => setMatchCase(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProseInput
          source={source}
          label="Text to analyse"
          placeholder="Paste an article, a page or any text…"
          sample={SAMPLE}
        />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p role="status" className="text-sm text-muted">
              {formatNumber(result.totalWords)} words ·{" "}
              {formatNumber(result.distinct)} different{" "}
              {length === "1" ? "words" : "phrases"}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              disabled={!result.rows.length}
              onClick={() =>
                downloadText(
                  frequencyCsv(result.rows),
                  "word-frequency.csv",
                  "text/csv",
                )
              }
            >
              <Download aria-hidden="true" />
              Download CSV
            </Button>
          </div>
          <div className="max-h-[30rem] overflow-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                How often each word or phrase appears
              </caption>
              <thead className="sticky top-0 bg-surface-muted text-muted">
                <tr>
                  <th className="w-12 px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">
                    {length === "1" ? "Word" : "Phrase"}
                  </th>
                  <th className="w-20 px-3 py-2 text-right font-medium">
                    Count
                  </th>
                  <th className="w-24 px-3 py-2 text-right font-medium">
                    Density
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.rows.slice(0, SHOWN_ROWS).map((row, index) => (
                  <tr key={row.phrase}>
                    <td className="px-3 py-1.5 text-muted tabular-nums">
                      {index + 1}
                    </td>
                    <td className="px-3 py-1.5">
                      <span className="block">{row.phrase}</span>
                      <span
                        aria-hidden="true"
                        className="mt-1 block h-1 rounded-full bg-accent/60"
                        style={{ width: `${(row.count / top) * 100}%` }}
                      />
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {formatNumber(row.count)}
                    </td>
                    <td className="px-3 py-1.5 text-right text-muted tabular-nums">
                      {formatDecimal(row.density)}%
                    </td>
                  </tr>
                ))}
                {!result.rows.length && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-8 text-center text-muted"
                    >
                      {text.trim()
                        ? "Nothing repeats yet with these options."
                        : "Counts appear here as you type or paste."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {result.rows.length > SHOWN_ROWS && (
            <p className="text-xs text-muted">
              Showing the top {formatNumber(SHOWN_ROWS)}. The CSV has all{" "}
              {formatNumber(result.rows.length)}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WordFrequencyCounter;
