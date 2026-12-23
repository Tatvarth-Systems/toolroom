"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import {
  MM,
  PAPERS,
  paperSize,
  readMm,
  toPoints,
  type PaperName,
} from "../_kit/paper";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import { SheetPreview } from "../_kit/sheet-preview";
import type { OpenPdf } from "../_kit/types";
import type { ResizeInput } from "./logic";
import { addEdges, changePaper, toSheet, type PaperOptions } from "./plan";

const MODES = [
  { value: "paper", label: "Change paper size" },
  { value: "edges", label: "Add margins" },
] as const;

const PAPER_OPTIONS = [...PAPERS, { value: "own", label: "Own size" }] as const;

const FITS = [
  { value: "whole", label: "Fit the whole page" },
  { value: "fill", label: "Fill the paper, cut the overhang" },
  { value: "keep", label: "Keep the content at its size" },
] as const;

/** Largest paper side in millimeters, about 5 m, which is what PDF allows. */
const LONGEST = 5000;

const SIDES = [
  { value: "top", label: "Top" },
  { value: "right", label: "Right" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
] as const;

/** Names the sizes in a file, for people who don't know what they have. */
const describeSizes = (sizes: OpenPdf["sizes"]): string => {
  const names = new Set(
    sizes.map(({ width, height }) => {
      const [short, long] = [width, height]
        .map((side) => side / MM)
        .sort((a, b) => a - b);
      const known = PAPERS.find(
        (paper) =>
          Math.abs(paper.width - short) < 2 &&
          Math.abs(paper.height - long) < 2,
      );
      return (
        known?.label ??
        `${Math.round(width / MM)} × ${Math.round(height / MM)} mm`
      );
    }),
  );
  const [first, second, ...more] = names;
  return more.length
    ? `${names.size} different sizes`
    : second
      ? `${first} and ${second}`
      : first;
};

/** Settings, preview and result for one opened file. */
const Resizer = ({ pdf }: { pdf: OpenPdf }) => {
  const [mode, setMode] = useState<"paper" | "edges">("paper");
  const [paper, setPaper] = useState<PaperName | "own">("a4");
  const [own, setOwn] = useState({ width: "210", height: "297" });
  const [fit, setFit] = useState<PaperOptions["fit"]>("whole");
  const [matchPage, setMatchPage] = useState(true);
  const [margin, setMargin] = useState("0");
  const [edges, setEdges] = useState({
    top: "0",
    right: "0",
    bottom: "0",
    left: "20",
  });
  const [mirror, setMirror] = useState(false);
  const [keepPaper, setKeepPaper] = useState(false);
  const [name, setName] = useState(`${stem(pdf.name)}-resized`);

  const pages = useMemo(() => {
    if (mode === "edges") {
      const [top, right, bottom, left] = SIDES.map(({ value }) =>
        readMm(edges[value], 200),
      );
      if (
        top === undefined ||
        right === undefined ||
        bottom === undefined ||
        left === undefined
      )
        return null;
      const smallest = Math.min(
        ...pdf.sizes.map(({ width, height }) =>
          Math.min(width / MM - left - right, height / MM - top - bottom),
        ),
      );
      if (keepPaper && smallest < 20) return null;
      return pdf.sizes.map((size, page) => {
        const swap = mirror && page % 2 === 1;
        return addEdges(
          size,
          {
            top: top * MM,
            bottom: bottom * MM,
            left: (swap ? right : left) * MM,
            right: (swap ? left : right) * MM,
          },
          keepPaper,
        );
      });
    }
    const [width, height] = [own.width, own.height].map((text) =>
      readMm(text, LONGEST),
    );
    const edge = readMm(margin, 100);
    if (edge === undefined) return null;
    const target =
      paper !== "own"
        ? paperSize(paper)
        : width && height && width >= 10 && height >= 10
          ? toPoints({ width, height })
          : undefined;
    if (!target || Math.min(target.width, target.height) <= (2 * edge + 5) * MM)
      return null;
    return pdf.sizes.map((size) =>
      changePaper(size, { paper: target, matchPage, fit, margin: edge * MM }),
    );
  }, [
    pdf.sizes,
    mode,
    paper,
    own,
    fit,
    matchPage,
    margin,
    edges,
    mirror,
    keepPaper,
  ]);
  const sheets = useMemo(
    () => pages?.map((change, page) => toSheet(pdf.sizes[page], page, change)),
    [pages, pdf.sizes],
  );
  const input = useMemo(
    (): ResizeInput | null =>
      pages && {
        source: { file: pdf.file, password: pdf.password },
        pages,
        name: pdfName(name, "resized"),
      },
    [pdf, pages, name],
  );
  const percent = pages && Math.round(pages[0].scale * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <SegmentedControl
          label="What to do"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        <p className="text-sm text-muted">Now: {describeSizes(pdf.sizes)}</p>
      </div>
      {mode === "paper" ? (
        <>
          <OptionBar>
            <InlineSelect
              label="New size"
              value={paper}
              options={PAPER_OPTIONS}
              onChange={setPaper}
            />
            <InlineSelect
              label="Content"
              value={fit}
              options={FITS}
              onChange={setFit}
            />
          </OptionBar>
          <div className="flex flex-wrap items-end gap-3">
            {paper === "own" &&
              (["width", "height"] as const).map((side) => (
                <NumberField
                  key={side}
                  label={side === "width" ? "Width" : "Height"}
                  suffix="mm"
                  value={own[side]}
                  onChange={(value) => setOwn({ ...own, [side]: value })}
                  className="w-28"
                />
              ))}
            {fit !== "keep" && (
              <NumberField
                label="Empty edge"
                suffix="mm"
                value={margin}
                onChange={setMargin}
                className="w-28"
              />
            )}
            <div className="pb-2">
              <Checkbox
                label="Turn the paper to suit each page"
                checked={matchPage}
                onChange={(event) => setMatchPage(event.target.checked)}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            {SIDES.map(({ value, label }) => (
              <NumberField
                key={value}
                label={label}
                suffix="mm"
                value={edges[value]}
                onChange={(text) => setEdges({ ...edges, [value]: text })}
                className="w-24"
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Checkbox
              label="Keep the paper size and make the content smaller"
              checked={keepPaper}
              onChange={(event) => setKeepPaper(event.target.checked)}
            />
            <Checkbox
              label="Swap left and right on even pages, for binding"
              checked={mirror}
              onChange={(event) => setMirror(event.target.checked)}
            />
          </div>
        </>
      )}
      {sheets && (
        <SheetPreview
          document={pdf.document}
          sheets={sheets}
          kind="Page"
          caption={(page) =>
            `${Math.round(sheets[page].width / MM)} × ${Math.round(sheets[page].height / MM)} mm`
          }
        />
      )}
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
      </OptionBar>
      <RunBar
        job="resize"
        input={input}
        label={mode === "paper" ? "Resize pages" : "Add margins"}
        busyLabel="Changing pages"
        hint={
          pages
            ? `${pluralize(pages.length, "page")}${percent !== 100 ? `, content at ${percent}%` : ", content at its old size"}.`
            : "Check the numbers above. Some room has to be left for the content."
        }
      />
    </div>
  );
};

/** Resize PDF pages: changes the paper size or adds margins, and keeps links and form fields. */
const ResizePdfPages = () => (
  <SinglePdf title="Drop the PDF to resize" sample="report">
    {(pdf) => <Resizer key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default ResizePdfPages;
