"use client";

import { useDeferredValue, useMemo } from "react";

import { useDataSource } from "@/tools/data/_table/data-input";
import { NoteList } from "@/tools/developer/_kit/note-list";

import { formatDecimal, formatNumber } from "../_kit/format";
import { MarkedText } from "../_kit/marked-text";
import { ProseInput } from "../_kit/prose-input";
import { StatGrid } from "../_kit/stat-grid";
import {
  countText,
  easeBand,
  readabilityScores,
  type ReadabilityScores,
} from "./logic";
import {
  checkSentences,
  LONG_SENTENCE,
  sentenceParts,
  VERY_LONG_SENTENCE,
} from "./style";

const SAMPLE = `Your application has been received and will be reviewed by our team. We will contact you within five working days.

In the event that additional documentation is deemed necessary for the purposes of verification of the information that has been provided by the applicant, a request will be issued by the relevant department, and the applicant is required to submit the requested documents within the stipulated period of time.

To speed things up, keep your ID proof and your last three bank statements ready. Scans or clear phone photos are fine.

If you have questions, reply to this email or call us between 10 am and 6 pm on working days. We are happy to help.`;

const INDEXES: readonly {
  key: Exclude<keyof ReadabilityScores, "readingEase" | "averageGrade">;
  name: string;
  measures: string;
}[] = [
  {
    key: "fleschKincaid",
    name: "Flesch-Kincaid Grade",
    measures: "Sentence length and syllables per word",
  },
  {
    key: "gunningFog",
    name: "Gunning Fog Index",
    measures: "Sentence length and words of 3+ syllables",
  },
  {
    key: "smog",
    name: "SMOG Index",
    measures: "Words of 3+ syllables per 30 sentences",
  },
  {
    key: "colemanLiau",
    name: "Coleman-Liau Index",
    measures: "Letters per word and sentences per 100 words",
  },
  {
    key: "automated",
    name: "Automated Readability Index",
    measures: "Characters per word and words per sentence",
  },
];

/** Formats a grade score, never below zero. */
const grade = (value: number): string => formatDecimal(Math.max(0, value));

/** Readability checker: Flesch and grade-level scores, with long and passive sentences highlighted. */
const ReadabilityChecker = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const counts = useMemo(() => countText(text), [text]);
  const scores = useMemo(() => readabilityScores(counts), [counts]);
  const checks = useMemo(() => checkSentences(text), [text]);
  const parts = useMemo(() => sentenceParts(text, checks), [text, checks]);

  const long = checks.filter((check) => check.length === "long").length;
  const veryLong = checks.filter(
    (check) => check.length === "very-long",
  ).length;
  const passive = checks.filter((check) => check.passive).length;
  const band = scores && easeBand(scores.readingEase);

  const notes = [
    counts.words > 0 &&
      counts.words < 100 &&
      "Scores are rough on fewer than 100 words. Paste a longer passage for a steadier result.",
    counts.sentences > 0 &&
      counts.sentences < 30 &&
      counts.words >= 100 &&
      "SMOG was designed for 30 sentences or more, so treat it as an estimate here.",
  ].filter((note): note is string => Boolean(note));

  const tiles = [
    { label: "Words", value: formatNumber(counts.words) },
    { label: "Sentences", value: formatNumber(counts.sentences) },
    {
      label: "Words per sentence",
      value: counts.sentences
        ? formatDecimal(counts.words / counts.sentences)
        : "0",
    },
    {
      label: "Syllables per word",
      value: counts.words
        ? formatDecimal(counts.syllables / counts.words)
        : "0",
    },
    {
      label: "Complex words",
      value: counts.words
        ? `${formatDecimal((counts.complex / counts.words) * 100)}%`
        : "0%",
    },
    {
      label: "Passive sentences",
      value: formatNumber(passive),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <ProseInput
          source={source}
          label="Text to check"
          placeholder="Paste a few paragraphs of English text…"
          sample={SAMPLE}
        />
        <div className="space-y-3">
          <div
            role="status"
            className="rounded-lg border border-border px-4 py-3"
          >
            <p className="text-sm text-muted">Flesch Reading Ease</p>
            <p className="font-display text-4xl font-semibold tabular-nums">
              {scores ? formatDecimal(scores.readingEase) : "–"}
            </p>
            <p className="mt-1 text-sm">
              {band ? (
                <>
                  <span className="font-medium">{band.label}.</span>{" "}
                  <span className="text-muted">
                    Suits: {band.reader.toLowerCase()}.
                  </span>
                </>
              ) : (
                <span className="text-muted">
                  Higher scores are easier to read.
                </span>
              )}
            </p>
          </div>
          <div className="rounded-lg border border-border px-4 py-3">
            <p className="text-sm text-muted">Average grade level</p>
            <p className="font-display text-4xl font-semibold tabular-nums">
              {scores ? grade(scores.averageGrade) : "–"}
            </p>
            <p className="mt-1 text-sm text-muted">
              Years of school a reader needs, on the US scale.
            </p>
          </div>
        </div>
      </div>

      <NoteList notes={notes} />

      {scores && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Grade-level scores</caption>
              <thead className="bg-surface-muted text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Score</th>
                  <th className="px-3 py-2 font-medium">Based on</th>
                  <th className="w-20 px-3 py-2 text-right font-medium">
                    Grade
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {INDEXES.map((index) => (
                  <tr key={index.key}>
                    <td className="px-3 py-2 font-medium">{index.name}</td>
                    <td className="px-3 py-2 text-muted">{index.measures}</td>
                    <td className="px-3 py-2 text-right font-medium tabular-nums">
                      {grade(scores[index.key])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <StatGrid tiles={tiles} className="content-start" />
        </div>
      )}

      {checks.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-muted">
            Sentences to look at
          </h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <li className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 rounded-sm bg-danger/30"
              />
              {formatNumber(veryLong)} very long (over {VERY_LONG_SENTENCE}{" "}
              words)
            </li>
            <li className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 rounded-sm bg-warning/40"
              />
              {formatNumber(long)} long (over {LONG_SENTENCE} words)
            </li>
            <li className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 rounded-sm bg-accent/40"
              />
              {formatNumber(passive)} possible passive voice
            </li>
          </ul>
          <MarkedText
            label="Your text with long and passive sentences highlighted"
            parts={parts}
          />
        </div>
      )}
    </div>
  );
};

export default ReadabilityChecker;
