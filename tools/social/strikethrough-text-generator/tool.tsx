"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";

import type { FancyStyle } from "../_kit/fancy-styles";
import { applyLine, type LineStyle } from "../_kit/letter-styles";
import { StylePage } from "../_kit/style-page";

const LINES = [
  ["strike", "Strikethrough"],
  ["slash", "Slashed"],
  ["wave", "Wavy line through"],
  ["underline", "Underlined"],
  ["underline-double", "Double underlined"],
  ["overline", "Line above"],
] as const satisfies readonly (readonly [LineStyle, string])[];

/** Draws lines through, below or above text. */
const StrikethroughTextGenerator = () => {
  const [throughSpaces, setThroughSpaces] = useState(true);
  const styles = useMemo(
    (): FancyStyle[] => [
      ...LINES.map(([id, name]) => ({
        id,
        name,
        apply: (text: string) => applyLine(text, id, throughSpaces),
      })),
      {
        id: "both",
        name: "Struck through and underlined",
        apply: (text) =>
          applyLine(
            applyLine(text, "strike", throughSpaces),
            "underline",
            throughSpaces,
          ),
      },
    ],
    [throughSpaces],
  );
  return (
    <StylePage
      example="Old price ₹1,200"
      styles={styles}
      options={
        <Checkbox
          label="Carry the line through spaces"
          checked={throughSpaces}
          onChange={(event) => setThroughSpaces(event.target.checked)}
        />
      }
    />
  );
};

export default StrikethroughTextGenerator;
