"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { round } from "@/lib/color";
import { readNumber } from "@/lib/money";
import { pluralize } from "@/lib/utils";
import { formatQuantity, readPlainNumber } from "@/tools/converters/_kit/units";

import { CodeOutput } from "../_kit/code-output";
import {
  BROWSER_ROOT,
  COMMON,
  convertCss,
  toPx,
  toRem,
  type Direction,
} from "./logic";

const DIRECTIONS = [
  { value: "px-to-rem", label: "px to rem" },
  { value: "rem-to-px", label: "rem to px" },
] as const satisfies readonly { value: Direction; label: string }[];

const SAMPLE = `.card {
  padding: 24px 32px;
  border: 1px solid #d6d3d1;
  border-radius: 12px;
}

.card h2 {
  margin-bottom: 8px;
  font-size: 22px;
}

@media (min-width: 768px) {
  .card {
    padding: 40px;
  }
}`;

/** Converts between px and rem, one value at a time or for a whole stylesheet. */
const PxToRemConverter = () => {
  const [typed, setTyped] = useState<{ unit: "px" | "rem"; text: string }>({
    unit: "px",
    text: "24",
  });
  const [rootText, setRootText] = useState(String(BROWSER_ROOT));
  const [css, setCss] = useState(SAMPLE);
  const [direction, setDirection] = useState<Direction>("px-to-rem");
  const [keepText, setKeepText] = useState("1");
  const [media, setMedia] = useState(false);

  const rootInput = readNumber(rootText, { min: 1, max: 100 });
  const root = rootInput.value ?? BROWSER_ROOT;
  const keepInput = readNumber(keepText, { max: 100 });
  const value = readPlainNumber(typed.text);
  const error =
    typed.text.trim() && value === undefined ? "Enter a number" : undefined;
  const converted =
    value === undefined
      ? ""
      : String(typed.unit === "px" ? toRem(value, root) : toPx(value, root));
  const pixels =
    value === undefined
      ? undefined
      : typed.unit === "px"
        ? value
        : toPx(value, root);
  const result = convertCss(css, {
    direction,
    root,
    keep: keepInput.value ?? 0,
    media,
  });

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-3">
          {(["px", "rem"] as const).map((unit) => (
            <NumberField
              key={unit}
              label={unit === "px" ? "Pixels" : "Rem"}
              suffix={unit}
              allowNegative
              value={typed.unit === unit ? typed.text : converted}
              onChange={(text) => setTyped({ unit, text })}
              error={typed.unit === unit ? error : undefined}
            />
          ))}
          <NumberField
            label="Root font size"
            suffix="px"
            value={rootText}
            onChange={setRootText}
            error={rootInput.error}
            hint="16px unless your page sets another one"
          />
        </div>
        <p role="status" className="text-sm text-muted">
          {pixels !== undefined && (
            <>
              <span className="font-medium text-foreground">
                {formatQuantity(pixels)}px = {toRem(pixels, root)}rem
              </span>
              {` = ${round((pixels / root) * 100, 2)}% of the root size = ${round(pixels * 0.75, 2)}pt in print`}
            </>
          )}
        </p>
        <div
          role="group"
          aria-label="Common sizes"
          className="grid grid-cols-3 gap-2 text-sm sm:grid-cols-6 lg:grid-cols-8"
        >
          {COMMON.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setTyped({ unit: "px", text: String(size) })}
              className="cursor-pointer rounded-lg border border-border px-2 py-1.5 text-left tabular-nums hover:border-border-strong"
            >
              <span className="block text-xs text-muted">{size}px</span>
              {toRem(size, root)}rem
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-5 border-t border-border pt-6">
        <h2 className="text-lg font-semibold">Convert a whole stylesheet</h2>
        <TextField
          label="Your CSS"
          rows={10}
          value={css}
          onChange={setCss}
          spellCheck={false}
          autoCapitalize="none"
        />
        <div className="flex flex-wrap items-end gap-5">
          <SegmentedControl
            label="Direction"
            options={DIRECTIONS}
            value={direction}
            onChange={setDirection}
          />
          {direction === "px-to-rem" && (
            <NumberField
              label="Leave alone up to"
              suffix="px"
              value={keepText}
              onChange={setKeepText}
              error={keepInput.error}
              className="w-40"
            />
          )}
          <Checkbox
            label="Media queries too"
            checked={media}
            onChange={(event) => setMedia(event.target.checked)}
            className="h-10"
          />
        </div>
        <CodeOutput label="Converted CSS" code={result.css} />
        <p role="status" className="text-sm text-muted">
          {result.count
            ? `${pluralize(result.count, "value")} converted.`
            : "Nothing to convert here."}
        </p>
      </div>
    </div>
  );
};

export default PxToRemConverter;
