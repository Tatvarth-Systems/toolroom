"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { ChoiceCards } from "../_kit/choice-cards";
import { MM, PAPERS, paperSize, readMm, type PaperName } from "../_kit/paper";
import { SinglePdf } from "../_kit/pdf-input";
import { SheetPreview } from "../_kit/sheet-preview";
import { SheetsSave } from "../_kit/sheets-save";
import type { OpenPdf } from "../_kit/types";
import { fillUp, planBooklet } from "./logic";

/** What the paper becomes once it is folded. */
const FOLDED: Record<PaperName, string> = {
  a4: "A4, folds to A5",
  letter: "US Letter, folds in half",
  a3: "A3, folds to A4",
  a5: "A5, folds to A6",
  a6: "A6, folds to A7",
  legal: "US Legal, folds to 7 × 8.5 in",
  tabloid: "US Tabloid, folds to US Letter",
};

const PAPER_OPTIONS = PAPERS.map(({ value }) => ({
  value,
  label: FOLDED[value],
}));

const WAYS = [
  {
    value: "short",
    label: "Two-sided, flip on short edge",
    hint: "The usual way. Choose the same in the print window.",
  },
  {
    value: "long",
    label: "Two-sided, flip on long edge",
    hint: "For printers that offer nothing else. Backs are turned for you.",
  },
  {
    value: "single",
    label: "My printer prints one side",
    hint: "Gives two files: print the fronts, put the paper back in, print the backs.",
  },
] as const;

const SECTIONS = [
  { value: "0", label: "All sheets in one" },
  { value: "4", label: "4 sheets, 16 pages" },
  { value: "5", label: "5 sheets, 20 pages" },
  { value: "8", label: "8 sheets, 32 pages" },
] as const;

/** Sheets that a desk stapler and a hand can still fold well. */
const EASY_TO_FOLD = 15;

/** Settings, preview and result for one opened file. */
const Binder = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const [paper, setPaper] = useState<PaperName>("a4");
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("short");
  const [section, setSection] =
    useState<(typeof SECTIONS)[number]["value"]>("0");
  const [margin, setMargin] = useState("5");
  const [fold, setFold] = useState("5");
  const [rightToLeft, setRightToLeft] = useState(false);
  const [keepBackCover, setKeepBackCover] = useState(true);

  const edge = readMm(margin, 30);
  const inner = readMm(fold, 30);
  const sheets = useMemo(
    () =>
      edge === undefined || inner === undefined
        ? null
        : planBooklet(pdf.sizes, {
            paper: paperSize(paper),
            margin: edge * MM,
            fold: inner * MM,
            rightToLeft,
            keepBackCover,
            sectionSheets: Number(section),
            flipLongEdge: way === "long",
          }),
    [pdf.sizes, paper, edge, inner, rightToLeft, keepBackCover, section, way],
  );
  const papers = fillUp(count).length / 4;
  const empty = papers * 4 - count;

  return (
    <div className="space-y-4">
      <ChoiceCards
        label="How you print"
        value={way}
        options={WAYS}
        onChange={setWay}
      />
      <OptionBar>
        <InlineSelect
          label="Paper"
          value={paper}
          options={PAPER_OPTIONS}
          onChange={setPaper}
        />
        <InlineSelect
          label="Fold together"
          value={section}
          options={SECTIONS}
          onChange={setSection}
        />
      </OptionBar>
      <div className="flex flex-wrap items-start gap-3">
        <NumberField
          label="Empty edge"
          suffix="mm"
          value={margin}
          onChange={setMargin}
          error={edge === undefined ? "0 to 30" : undefined}
          className="w-32"
        />
        <NumberField
          label="Room at the fold"
          suffix="mm"
          value={fold}
          onChange={setFold}
          error={inner === undefined ? "0 to 30" : undefined}
          className="w-36"
        />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Checkbox
          label="Keep the last page as back cover"
          checked={keepBackCover}
          onChange={(event) => setKeepBackCover(event.target.checked)}
        />
        <Checkbox
          label="Read from right to left"
          checked={rightToLeft}
          onChange={(event) => setRightToLeft(event.target.checked)}
        />
      </div>
      {section === "0" && papers > EASY_TO_FOLD && (
        <p className="text-sm text-warning">
          {papers} sheets are thick to fold at once. Choose 4 or 5 sheets under
          Fold together, then stack the sections.
        </p>
      )}
      {sheets && (
        <SheetPreview
          document={pdf.document}
          sheets={sheets}
          kind="Side"
          foldLine
          caption={(side) =>
            `Paper ${Math.floor(side / 2) + 1}, ${side % 2 ? "back" : "front"}`
          }
        />
      )}
      <SheetsSave
        pdf={pdf}
        sheets={sheets}
        suffix="booklet"
        label={way === "single" ? "Save fronts and backs" : "Save booklet"}
        duplex={
          way === "single"
            ? undefined
            : way === "long"
              ? "DuplexFlipLongEdge"
              : "DuplexFlipShortEdge"
        }
        splitSides={way === "single"}
        hint={
          sheets
            ? `${pluralize(papers, "sheet")} of paper${empty ? `, with ${pluralize(empty, "empty page")} added` : ""}.`
            : "Check the numbers above."
        }
      />
    </div>
  );
};

/** PDF booklet maker: orders pages so that folded sheets become a booklet. */
const PdfBookletMaker = () => (
  <SinglePdf title="Drop the PDF to print as a booklet" sample="report">
    {(pdf) => <Binder key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfBookletMaker;
