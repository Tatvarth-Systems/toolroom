"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

import { PageGrid, type SheetTone } from "./page-grid";
import { readRanges, writeRanges } from "./page-ranges";
import type { OpenPdf } from "./types";

/** Quick choices, by whether a page index is part of them. */
const QUICK: { label: string; has: (page: number) => boolean }[] = [
  { label: "All", has: () => true },
  { label: "Odd", has: (page) => page % 2 === 0 },
  { label: "Even", has: (page) => page % 2 === 1 },
  { label: "None", has: () => false },
];

/** Holds a choice of pages that can be clicked in the grid or typed as ranges, each updating the other. */
export const usePageChoice = (count: number, start = "") => {
  const [text, setText] = useState(start);
  const result = useMemo(() => readRanges(text, count), [text, count]);
  return {
    text,
    setText,
    pages: result.ok ? result.value : [],
    error: result.ok ? undefined : result.error,
  };
};

export type PageChoiceState = ReturnType<typeof usePageChoice>;

/** Box for page ranges, quick choices and the grid of pages, kept in step. */
export const PageChoice = ({
  pdf,
  choice,
  label,
  tone,
}: {
  pdf: OpenPdf;
  choice: PageChoiceState;
  label: string;
  /** Look of the chosen pages. */
  tone: SheetTone;
}) => {
  const count = pdf.sizes.length;
  const items = useMemo(
    () => pdf.sizes.map((_, page) => ({ key: String(page), page })),
    [pdf.sizes],
  );
  const selected = useMemo(
    () => new Set(choice.pages.map(String)),
    [choice.pages],
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <TextField
          label={label}
          value={choice.text}
          onChange={choice.setText}
          error={choice.error}
          hint="Type pages such as 1-3, 7, 10- or click them below. Shift-click picks a run."
          placeholder="1-3, 7, 10-"
          spellCheck={false}
          className="min-w-60 flex-1"
        />
        <div className="flex gap-1 sm:pt-7">
          {QUICK.map(({ label: name, has }) => (
            <Button
              key={name}
              variant="ghost"
              size="sm"
              onClick={() =>
                choice.setText(
                  writeRanges(
                    Array.from({ length: count }, (_, page) => page).filter(
                      has,
                    ),
                  ),
                )
              }
            >
              {name}
            </Button>
          ))}
        </div>
      </div>
      <PageGrid
        document={pdf.document}
        items={items}
        selected={selected}
        onSelect={(next) => choice.setText(writeRanges([...next].map(Number)))}
        tone={({ key }) => (selected.has(key) ? tone : "plain")}
        label={label}
      />
    </div>
  );
};
