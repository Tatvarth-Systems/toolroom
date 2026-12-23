"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";

import type { OpenPdf } from "../_kit/types";
import type { PagePair } from "./logic";
import { PageView } from "./page-view";
import type { LookPair } from "./run";

/** Smallest move of a page that is worth a word, in points. */
const NOTABLE = 3;

/** Whether two pages don't look the same. */
const isDifferent = ({ pair, before }: LookPair): boolean =>
  before.length > 0 || pair.before === undefined || pair.after === undefined;

/** Names a pair of pages. */
const nameOf = ({ before, after }: PagePair): string => {
  if (before === undefined) return `New page ${after! + 1}`;
  if (after === undefined) return `Old page ${before + 1}`;
  return before === after
    ? `Page ${before + 1}`
    : `Page ${before + 1} and ${after + 1}`;
};

/** Shows where pages look different. */
export const LookView = ({
  before,
  after,
  found,
}: {
  before: OpenPdf;
  after: OpenPdf;
  found: readonly LookPair[];
}) => {
  const different = found.filter(isDifferent);
  const [pages, setPages] = useState<PagePair>(
    (different[0] ?? found[0])?.pair ?? {},
  );
  const current = found.find(
    ({ pair }) => pair.before === pages.before && pair.after === pages.after,
  );
  const isMoved = found.some(({ moved }) => moved > NOTABLE);
  return (
    <div className="space-y-4">
      <div role="status" className="text-sm">
        <p className="text-lg font-semibold">
          {different.length
            ? `${pluralize(different.length, "page looks", "pages look")} different`
            : "No visible difference"}
        </p>
        <p className="text-muted">
          {pluralize(found.length, "pair")} of pages compared.{" "}
          {isMoved &&
            "Some pages lie a little differently, as scans do. They were lined up first."}
        </p>
      </div>
      {different.length > 0 && (
        <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto p-1">
          {different.map((item) => (
            <Button
              key={nameOf(item.pair)}
              variant="secondary"
              size="sm"
              aria-pressed={item === current}
              className={item === current ? "border-accent bg-accent-soft" : ""}
              onClick={() => setPages(item.pair)}
            >
              {nameOf(item.pair)}
              {item.before.length > 0 && (
                <span className="text-muted tabular-nums">
                  {pluralize(item.before.length, "place")}
                </span>
              )}
            </Button>
          ))}
        </div>
      )}
      <PageView
        before={before}
        after={after}
        pages={pages}
        onPages={setPages}
        marks={{
          before: (current?.before ?? []).map((box) => ({
            box,
            tone: "changed",
            isCurrent: true,
          })),
          after: (current?.after ?? []).map((box) => ({
            box,
            tone: "changed",
            isCurrent: true,
          })),
        }}
      />
    </div>
  );
};
