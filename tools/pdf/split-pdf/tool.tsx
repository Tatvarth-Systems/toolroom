"use client";

import { useEffect, useMemo, useState } from "react";

import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { pluralize } from "@/lib/utils";

import { stem } from "../_kit/file-name";
import { PageGrid } from "../_kit/page-grid";
import { readRangeGroups, writeRanges } from "../_kit/page-ranges";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import type { SplitInput } from "./logic";
import {
  partsFromBookmarks,
  partsFromGroups,
  partsOfLength,
  type Part,
} from "./parts";

const MODES = [
  { value: "length", label: "Every few pages" },
  { value: "ranges", label: "Page ranges" },
  { value: "bookmarks", label: "Bookmarks" },
  { value: "size", label: "File size" },
] as const;

type Mode = (typeof MODES)[number]["value"];

/** Loads the viewer in the browser only. */
const loadViewer = () =>
  import.meta.env.SSR ? null : import("../_kit/viewer");

/** Reads a positive number that people type, with a point or a comma. */
const readPositive = (text: string): number | undefined => {
  const value = Number(text.trim().replace(",", "."));
  return value > 0 && Number.isFinite(value) ? value : undefined;
};

/** Settings and preview for one opened file. */
const Splitter = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const [mode, setMode] = useState<Mode>("length");
  const [length, setLength] = useState("1");
  const [ranges, setRanges] = useState("");
  const [size, setSize] = useState("5");
  const [bookmarks, setBookmarks] =
    useState<{ title: string; page: number }[]>();

  useEffect(() => {
    let live = true;
    void loadViewer()
      ?.then((viewer) => viewer.readOutline(pdf.document))
      .then((outline) => live && setBookmarks(outline));
    return () => {
      live = false;
    };
  }, [pdf.document]);

  const plan = useMemo((): {
    parts: Part[];
    limit?: number;
    problem?: string;
    hint?: string;
  } => {
    if (mode === "length") {
      const pages = readPositive(length);
      return pages && Number.isInteger(pages)
        ? { parts: partsOfLength(count, pages, pdf.name) }
        : { parts: [], problem: "Type a whole number of pages, such as 2." };
    }
    if (mode === "ranges") {
      const groups = readRangeGroups(ranges, count);
      return groups.ok
        ? {
            parts: partsFromGroups(groups.value, pdf.name),
            hint: "Type the pages first. Each part between commas becomes a file.",
          }
        : { parts: [], problem: groups.error };
    }
    if (mode === "bookmarks") {
      const parts = partsFromBookmarks(bookmarks ?? [], count, pdf.name);
      return {
        parts,
        hint: bookmarks
          ? "This file has no bookmarks that lead to a page. Use another way to split it."
          : "Reading the bookmarks",
      };
    }
    const megabytes = readPositive(size);
    // A thousand thousands, the stricter way to count, so a part passes either way.
    return megabytes
      ? { parts: [], limit: Math.floor(megabytes * 1_000_000) }
      : { parts: [], problem: "Type a size in MB, such as 5 or 0.5." };
  }, [mode, length, ranges, size, bookmarks, count, pdf.name]);

  const input = useMemo((): SplitInput | null => {
    const base = {
      source: { file: pdf.file, password: pdf.password },
      original: pdf.name,
    };
    if (plan.limit) return { ...base, limit: plan.limit };
    return plan.parts.length ? { ...base, parts: plan.parts } : null;
  }, [plan, pdf]);

  const items = useMemo(
    () => pdf.sizes.map((_, page) => ({ key: String(page), page })),
    [pdf.sizes],
  );
  /** The numbers of the new files that each page goes to. */
  const homes = useMemo(() => {
    const found = new Map<number, number[]>();
    plan.parts.forEach(({ pages }, part) =>
      pages.forEach((page) =>
        found.set(page, [...(found.get(page) ?? []), part + 1]),
      ),
    );
    return found;
  }, [plan.parts]);
  const chosen = useMemo(() => new Set([...homes.keys()].map(String)), [homes]);

  return (
    <div className="space-y-4">
      <SegmentedControl
        label="Split by"
        options={MODES}
        value={mode}
        onChange={setMode}
        className="max-w-full flex-wrap"
      />
      {mode === "length" && (
        <NumberField
          label="Pages in each file"
          value={length}
          onChange={setLength}
          error={plan.problem}
          hint="1 saves every page as its own file."
          className="max-w-xs"
        />
      )}
      {mode === "ranges" && (
        <TextField
          label="Pages for each file, separated by commas"
          value={ranges}
          onChange={setRanges}
          error={plan.problem}
          placeholder="1-3, 4-6, 7-"
          hint="Each part between commas becomes one file. Click a page to add it as a file of its own."
          spellCheck={false}
          className="max-w-xl"
        />
      )}
      {mode === "size" && (
        <NumberField
          label="Largest size of each file"
          suffix="MB"
          value={size}
          onChange={setSize}
          error={plan.problem}
          hint="As many pages as fit go into each file. A single page above the limit still gets its own file."
          className="max-w-xs"
        />
      )}
      {mode !== "size" && (
        <PageGrid
          document={pdf.document}
          items={items}
          selected={chosen}
          onSelect={(next) => {
            if (mode !== "ranges") return;
            const added = [...next].filter((key) => !chosen.has(key));
            if (added.length)
              setRanges(
                [
                  ranges.trim().replace(/,$/, ""),
                  writeRanges(added.map(Number)),
                ]
                  .filter(Boolean)
                  .join(", "),
              );
          }}
          tone={(_, index) => (homes.has(index) ? "keep" : "plain")}
          mark={(_, index) => homes.get(index)?.join(", ")}
          label="Pages, marked with the number of the file they go to"
        />
      )}
      <RunBar
        key={mode}
        job="split"
        input={input}
        label="Split PDF"
        busyLabel="Splitting"
        zipName={`${stem(pdf.name)}-split.zip`}
        hint={
          plan.parts.length
            ? `Makes ${pluralize(plan.parts.length, "file")}${plan.parts.length > 1 ? ", saved together as a ZIP" : ""}.`
            : plan.hint
        }
      />
    </div>
  );
};

/** Split PDF: cuts a file by length, ranges, bookmarks or size. */
const SplitPdf = () => (
  <SinglePdf title="Drop the PDF to split">
    {(pdf) => <Splitter key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default SplitPdf;
