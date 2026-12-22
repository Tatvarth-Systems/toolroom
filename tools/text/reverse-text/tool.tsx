"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useDataSource } from "@/tools/data/_table/data-input";

import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_REVERSE_OPTIONS,
  isPalindrome,
  reverseText,
  type ReverseMode,
  type ReverseOptions,
} from "./logic";

const MODES = [
  { value: "characters", label: "Characters" },
  { value: "words", label: "Word order" },
  { value: "lines", label: "Line order" },
  { value: "letters", label: "Letters in each word" },
] as const satisfies readonly { value: ReverseMode; label: string }[];

const DONE: Record<ReverseMode, string> = {
  characters: "Characters reversed",
  words: "Word order reversed on each line",
  lines: "Line order reversed: the last line is now first",
  letters: "Letters reversed inside each word",
};

const SAMPLE = `Never odd or even.
Was it a car or a cat I saw?
Hello from Malayalam 👋🏽`;

/** Reverse text by characters, words or lines, and check for palindromes. */
const ReverseText = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<ReverseOptions>(
    DEFAULT_REVERSE_OPTIONS,
  );
  const result = useMemo(() => reverseText(text, options), [text, options]);
  const palindrome = useMemo(
    () => (text.length <= 10_000 ? isPalindrome(text) : undefined),
    [text],
  );

  return (
    <TextTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Reverse"
            options={MODES}
            value={options.mode}
            onChange={(mode) => setOptions((current) => ({ ...current, mode }))}
          />
          {options.mode === "characters" && (
            <Checkbox
              label="Keep line order"
              checked={options.perLine}
              onChange={(event) => {
                const { checked } = event.target;
                setOptions((current) => ({ ...current, perLine: checked }));
              }}
            />
          )}
        </>
      }
      input={{
        label: "Your text",
        placeholder: "Type or paste text to reverse…",
        sample: SAMPLE,
      }}
      output={{
        label: "Reversed text",
        value: result,
        placeholder: "The reversed text appears here",
        filename: "reversed.txt",
      }}
      summary={
        palindrome
          ? `${DONE[options.mode]}. The whole text is a palindrome: its letters read the same backwards.`
          : DONE[options.mode]
      }
    />
  );
};

export default ReverseText;
