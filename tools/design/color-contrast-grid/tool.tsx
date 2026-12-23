"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatRatio } from "@/lib/color";
import { toCsv } from "@/lib/csv";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";

import {
  buildGrid,
  countPairs,
  MAX_COLORS,
  readColors,
  type Level,
} from "./logic";

const START = `Ink: #1c1917
Stone: #78716c
Paper: #fafaf9
Rust: #c2410c
Teal: #0f766e
Mustard: #facc15`;

const LEVEL_LABELS: Record<Level, string> = {
  AAA: "AAA",
  AA: "AA",
  Large: "Large only",
  Fail: "Fail",
};

const VIEWS = [
  { value: "all", label: "All pairs" },
  { value: "body", label: "Body text" },
  { value: "large", label: "Large text and icons" },
] as const;
type View = (typeof VIEWS)[number]["value"];

const MINIMUMS: Record<View, number> = { all: 0, body: 4.5, large: 3 };

/** Checks every text and background pair of a palette in one table. */
const ColorContrastGrid = () => {
  const [text, setText] = useState(START);
  const [view, setView] = useState<View>("all");
  const { colors: found, unread } = readColors(text);
  const colors = found.slice(0, MAX_COLORS);
  const grid = buildGrid(colors);
  const { passing, total } = countPairs(grid);

  /** Saves every pair with its ratio, for a brand guide or a spreadsheet. */
  const saveCsv = () =>
    downloadText(
      toCsv([
        ["Text", "Text HEX", "Background", "Background HEX", "Ratio", "Level"],
        ...colors.flatMap((row, y) =>
          colors.flatMap((column, x) =>
            x === y
              ? []
              : [
                  [
                    row.name,
                    row.hex,
                    column.name,
                    column.hex,
                    formatRatio(grid[y][x].ratio),
                    LEVEL_LABELS[grid[y][x].level],
                  ],
                ],
          ),
        ),
      ]),
      "color-contrast.csv",
      "text/csv",
    );

  return (
    <div className="space-y-5">
      <TextField
        label="Your colors, one per line"
        rows={7}
        value={text}
        onChange={setText}
        spellCheck={false}
        hint={`A name before the color is optional. Lines of CSS variables work too. Up to ${MAX_COLORS} colors.`}
        error={
          unread.length
            ? `Not a color: ${unread.slice(0, 3).join(", ")}${unread.length > 3 ? " and more" : ""}`
            : undefined
        }
      />
      {colors.length < 2 ? (
        <ResultEmpty>Enter at least two colors</ResultEmpty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <SegmentedControl
              label="Show pairs for"
              options={VIEWS}
              value={view}
              onChange={setView}
            />
            <p role="status" className="text-sm text-muted">
              {passing} of {total} pairs work for body text
              {found.length > MAX_COLORS &&
                `. Only the first ${MAX_COLORS} colors are shown`}
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="ml-auto"
              onClick={saveCsv}
            >
              <Download aria-hidden="true" />
              CSV
            </Button>
          </div>
          <div
            role="region"
            aria-label="Contrast of every pair"
            tabIndex={0}
            className="overflow-x-auto rounded-lg border border-border"
          >
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="p-3 text-left text-xs font-normal text-muted"
                  >
                    Text ↓ on background →
                  </th>
                  {colors.map(({ name, hex }, index) => (
                    <th
                      key={index}
                      scope="col"
                      className="min-w-24 p-3 text-left font-medium"
                    >
                      <span
                        className="mb-1.5 block h-3 rounded-sm border border-border"
                        style={{ backgroundColor: hex }}
                      />
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {colors.map((row, y) => (
                  <tr key={y} className="border-t border-border">
                    <th scope="row" className="p-3 text-left font-medium">
                      {row.name}
                    </th>
                    {grid[y].map(({ ratio, level }, x) => {
                      const hidden = x === y || ratio < MINIMUMS[view];
                      return (
                        <td key={x} className="h-20 p-1">
                          {hidden ? (
                            <span className="sr-only">
                              {x === y ? "Same color" : "Too low"}
                            </span>
                          ) : (
                            <div
                              className="flex h-full flex-col justify-center rounded-md border border-border px-3 py-2"
                              style={{
                                color: row.hex,
                                backgroundColor: colors[x].hex,
                              }}
                            >
                              <span className="text-lg font-semibold">Aa</span>
                              <span
                                className={cn(
                                  "mt-1 self-start rounded bg-surface px-1 text-xs whitespace-nowrap text-foreground tabular-nums",
                                  level === "Fail" && "text-danger",
                                )}
                              >
                                {formatRatio(ratio).replace(":1", "")} ·{" "}
                                {LEVEL_LABELS[level]}
                              </span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ColorContrastGrid;
