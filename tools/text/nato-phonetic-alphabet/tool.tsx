"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  LETTER_WORDS,
  looksSpelled,
  readBack,
  spell,
  spellInline,
  spellList,
  type Spelled,
  type SpellOptions,
} from "./logic";

type Direction = "detect" | "spell" | "read";

const DIRECTIONS = [
  { value: "detect", label: "Detect" },
  { value: "spell", label: "Spell out" },
  { value: "read", label: "Read back" },
] as const satisfies readonly { value: Direction; label: string }[];

const FORMATS = [
  { value: "inline", label: "Words in a line" },
  { value: "list", label: "One per line" },
];

/** Characters shown as large cards; longer text is still spelled in full in the result box. */
const MAX_CARDS = 120;

/** Groups spelled characters into words, so a word's cards wrap to the next row together. */
const cardWords = (spelled: readonly (Spelled | null)[]): Spelled[][] =>
  spelled
    .reduce<Spelled[][]>(
      (words, item) => {
        if (item) words[words.length - 1].push(item);
        else words.push([]);
        return words;
      },
      [[]],
    )
    .filter((word) => word.length);

/** Spell names, booking codes and email addresses with the NATO alphabet, or read code words back. */
const NatoPhoneticAlphabet = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [direction, setDirection] = useState<Direction>("detect");
  const [format, setFormat] = useState("inline");
  const [options, setOptions] = useState<SpellOptions>({
    radioNumbers: false,
    markCase: false,
  });

  const reading =
    direction === "read" || (direction === "detect" && looksSpelled(text));
  const spelled = useMemo(
    () => (reading ? [] : spell(text, options)),
    [reading, text, options],
  );
  const read = useMemo(
    () => (reading ? readBack(text) : null),
    [reading, text],
  );

  const output = read
    ? read.text
    : format === "list"
      ? spellList(spelled)
      : spellInline(spelled);
  const letters = spelled.filter(Boolean).length;
  const summary = read
    ? `Read back ${plural(read.text.replace(/\s/g, "").length, "character")}${
        read.unknown.length
          ? `. Not code words: ${read.unknown.slice(0, 8).join(", ")}`
          : ""
      }`
    : `${plural(letters, "character")} spelled`;

  return (
    <TextTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Direction"
            options={DIRECTIONS}
            value={direction}
            onChange={setDirection}
          />
          {!reading && (
            <>
              <InlineSelect
                label="Show"
                value={format}
                options={FORMATS}
                onChange={setFormat}
              />
              <Checkbox
                label="Say “capital” and “small”"
                checked={options.markCase}
                onChange={(event) =>
                  setOptions((current) => ({
                    ...current,
                    markCase: event.target.checked,
                  }))
                }
              />
              <Checkbox
                label="Radio numbers (Tree, Niner)"
                checked={options.radioNumbers}
                onChange={(event) =>
                  setOptions((current) => ({
                    ...current,
                    radioNumbers: event.target.checked,
                  }))
                }
              />
            </>
          )}
        </>
      }
      input={{
        label: reading ? "Code words" : "Text to spell",
        placeholder:
          "Type a name, booking code or email address, or paste code words such as Bravo Oscar Oscar Kilo…",
        sample: "PNR X7K2QB, rahul.iyer@example.in",
      }}
      output={{
        label: reading ? "Text" : "Spelled out",
        value: output,
        placeholder: "The spelling appears here",
        filename: "nato-spelling.txt",
      }}
      summary={summary}
    >
      {!reading && letters > 0 && (
        <section
          aria-label="Read-out cards"
          className="flex flex-wrap gap-x-6 gap-y-2"
        >
          {cardWords(spelled.slice(0, MAX_CARDS)).map((word, w) => (
            <div key={w} className="flex flex-wrap gap-2">
              {word.map((item, i) => (
                <div
                  key={i}
                  className="min-w-20 rounded-lg border border-border bg-surface px-3 py-2 text-center"
                >
                  <div className="font-mono text-2xl font-semibold">
                    {item.char}
                  </div>
                  <div className="text-sm text-muted">{item.words}</div>
                </div>
              ))}
            </div>
          ))}
        </section>
      )}

      <details className="rounded-lg border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium">
          NATO alphabet chart with pronunciation
        </summary>
        <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {LETTER_WORDS.map(({ letter, word, say }) => (
            <div
              key={letter}
              className="flex items-baseline gap-3 border-b border-border/60 py-1"
            >
              <dt className="w-5 font-mono font-semibold">{letter}</dt>
              <dd className="flex-1">
                {word} <span className="text-muted">({say})</span>
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </TextTool>
  );
};

export default NatoPhoneticAlphabet;
