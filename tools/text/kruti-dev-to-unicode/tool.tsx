"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { useDataSource } from "@/tools/data/_table/data-input";

import { plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  countUnshown,
  hasDevanagari,
  krutiToUnicode,
  unicodeToKruti,
} from "./logic";

type Direction = "detect" | "toUnicode" | "toKruti";

const DIRECTIONS = [
  { value: "detect", label: "Detect" },
  { value: "toUnicode", label: "Kruti Dev to Unicode" },
  { value: "toKruti", label: "Unicode to Kruti Dev" },
] as const satisfies readonly { value: Direction; label: string }[];

// "भारत एक विशाल देश है। यहाँ की संस्कृति, भाषाएँ और परम्पराएँ विविध हैं।" typed in Kruti Dev 010.
const SAMPLE =
  "Hkkjr ,d fo'kky ns'k gSA ;gk¡ dh laLd`fr] Hkk\"kk,¡ vkSj ijEijk,¡ fofo/k gSaA";

/** Convert Hindi typed in the Kruti Dev font to Unicode that works everywhere, and back. */
const KrutiDevToUnicode = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [direction, setDirection] = useState<Direction>("detect");

  const toKruti =
    direction === "toKruti" || (direction === "detect" && hasDevanagari(text));
  const output = useMemo(
    () => (toKruti ? unicodeToKruti(text) : krutiToUnicode(text)),
    [toKruti, text],
  );

  const unshown = toKruti ? countUnshown(text) : 0;
  const summary = toKruti
    ? `Converted to Kruti Dev codes. Paste them into Word or another app and choose the Kruti Dev 010 font to see Hindi${
        unshown
          ? `. ${plural(unshown, "English letter or sign", "English letters or signs")} can't be shown in Kruti Dev and will turn into Hindi in that font`
          : ""
      }`
    : `Converted to Unicode Hindi: ${plural(output.split(/\s+/).filter(Boolean).length, "word")}`;

  return (
    <TextTool
      source={source}
      options={
        <SegmentedControl
          label="Direction"
          options={DIRECTIONS}
          value={direction}
          onChange={setDirection}
        />
      }
      input={{
        label: toKruti ? "Unicode Hindi" : "Kruti Dev text",
        placeholder:
          "Paste text typed in Kruti Dev (it looks like Hkkjr when the font is missing), or Unicode Hindi to convert the other way…",
        sample: SAMPLE,
      }}
      output={{
        label: toKruti ? "Kruti Dev text" : "Unicode Hindi",
        value: output,
        placeholder: "The converted text appears here",
        filename: toKruti ? "kruti-dev.txt" : "unicode-hindi.txt",
        mono: toKruti,
      }}
      summary={summary}
    />
  );
};

export default KrutiDevToUnicode;
