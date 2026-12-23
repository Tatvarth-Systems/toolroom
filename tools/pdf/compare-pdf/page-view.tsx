"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

import { PagePicture } from "../_kit/page-picture";
import { Pager } from "../_kit/pager";
import type { OpenPdf } from "../_kit/types";
import type { Box } from "../_marks/marks";

/** An area to point out on a page. */
export type Highlight = {
  box: Box;
  tone: "added" | "removed" | "changed";
  isCurrent?: boolean;
};

const TONES: Record<Highlight["tone"], string> = {
  added: "fill-emerald-500/30 stroke-emerald-600",
  removed: "fill-red-500/30 stroke-red-600",
  changed: "fill-amber-400/35 stroke-amber-600",
};

const SIDES = [
  { value: "before", label: "Old" },
  { value: "after", label: "New" },
] as const;

type Side = (typeof SIDES)[number]["value"];

/** One page with its highlights, or a note that the other file has no such page. */
const Page = ({
  pdf,
  page,
  highlights,
  label,
}: {
  pdf: OpenPdf;
  page?: number;
  highlights: readonly Highlight[];
  label: string;
}) => {
  if (page === undefined)
    return (
      <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted">
        This page is only in the other file.
      </div>
    );
  const { width, height } = pdf.sizes[page];
  return (
    <PagePicture
      document={pdf.document}
      page={page}
      label={`${label}, page ${page + 1}`}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        data-testid="highlights"
        className="pointer-events-none absolute inset-0 size-full"
      >
        {highlights.map(({ box, tone, isCurrent }, index) => (
          <rect
            key={index}
            {...box}
            rx={1.5}
            strokeWidth={isCurrent ? 2 : 0}
            className={TONES[tone]}
          />
        ))}
      </svg>
    </PagePicture>
  );
};

/** A page of the old file next to one of the new file. On phones, one at a time. */
export const PageView = ({
  before,
  after,
  pages,
  onPages,
  marks,
}: {
  before: OpenPdf;
  after: OpenPdf;
  pages: { before?: number; after?: number };
  onPages: (pages: { before?: number; after?: number }) => void;
  marks: Record<Side, readonly Highlight[]>;
}) => {
  const [side, setSide] = useState<Side>("after");
  const files = { before, after };
  return (
    <div className="space-y-2">
      <SegmentedControl
        label="File to look at"
        options={SIDES}
        value={side}
        onChange={setSide}
        className="md:hidden"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {SIDES.map(({ value, label }) => {
          const page = pages[value];
          return (
            <div
              key={value}
              className={cn(
                "min-w-0 space-y-2",
                side !== value && "hidden md:block",
              )}
            >
              <div className="flex min-h-9 flex-wrap items-center gap-x-3">
                <p className="min-w-0 flex-1 truncate text-sm">
                  <span className="font-medium">{label}:</span>{" "}
                  <span className="text-muted">{files[value].name}</span>
                </p>
                <Pager
                  kind="Page"
                  index={page ?? 0}
                  count={files[value].sizes.length}
                  onChange={(next) => onPages({ ...pages, [value]: next })}
                />
              </div>
              <Page
                pdf={files[value]}
                page={page}
                highlights={marks[value]}
                label={label}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
