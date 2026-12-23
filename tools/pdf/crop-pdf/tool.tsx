"use client";

import { useMemo, useState } from "react";
import { RotateCcw, ScanLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";

import { CropEditor } from "../_kit/crop-editor";
import type { CutInput } from "../_kit/cut-pages";
import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import { Pager } from "../_kit/pager";
import { MM, readMm } from "../_kit/paper";
import { SinglePdf } from "../_kit/pdf-input";
import { WHOLE, type View } from "../_kit/placement";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { usePrintedAreas } from "../_kit/use-printed-areas";
import {
  groupOf,
  planCrops,
  readEdges,
  trimEdges,
  type Crops,
  type Sharing,
} from "./plan";

const SHARING = [
  { value: "all", label: "All pages" },
  { value: "sides", label: "Odd and even" },
  { value: "each", label: "Each page" },
] as const;

/** What a change on the picture applies to. */
const HINTS: Record<Sharing, string> = {
  all: "What you mark applies to every page.",
  sides:
    "Odd and even pages each have a crop of their own. Go to the next page to set the other.",
  each: "What you mark applies to this page only.",
};

const EDGES = [
  { value: "top", label: "Top" },
  { value: "right", label: "Right" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
] as const;

type EdgeName = (typeof EDGES)[number]["value"];

const PARTS = [WHOLE];

/** Number box for one edge, which keeps what is typed until it is a new number. */
const EdgeField = ({
  label,
  value,
  most,
  onChange,
}: {
  label: string;
  /** Millimeters taken off. */
  value: number;
  most: number;
  onChange: (value: number) => void;
}) => {
  const [typed, setTyped] = useState<string>();
  const shown = String(Math.round(value * 10) / 10);
  const isCurrent =
    typed !== undefined &&
    Math.abs((readMm(typed, most) ?? value) - value) < 0.06;
  return (
    <NumberField
      label={label}
      suffix="mm"
      value={isCurrent ? typed : shown}
      onChange={(text) => {
        setTyped(text);
        const next = readMm(text, most);
        if (next !== undefined) onChange(next);
      }}
      className="w-24"
    />
  );
};

/** Editor and result for one opened file. */
const Cropper = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const [page, setPage] = useState(0);
  const [sharing, setSharing] = useState<Sharing>("all");
  const [crops, setCrops] = useState<Crops>({});
  const [margin, setMargin] = useState("5");
  const [name, setName] = useState(`${stem(pdf.name)}-cropped`);
  const { areas, done, failed } = usePrintedAreas(pdf, PARTS);

  const size = pdf.sizes[page];
  const group = groupOf(page, sharing);
  const view = crops[group] ?? WHOLE;
  const edges = readEdges(size, view);
  const room = readMm(margin, 100);
  const cuts = useMemo(
    () => planCrops(count, crops, sharing),
    [count, crops, sharing],
  );
  const changed = cuts.filter((cut) => cut.view).length;
  const input = useMemo(
    (): CutInput | null =>
      changed
        ? {
            source: { file: pdf.file, password: pdf.password },
            cuts,
            name: pdfName(name, "cropped"),
          }
        : null,
    [pdf, cuts, changed, name],
  );

  /** Sets the crop of the pages that go with the one shown. */
  const change = (next: View) =>
    setCrops((current) => ({ ...current, [group]: next }));

  /** Takes a number of millimeters off one edge. */
  const setEdge = (edge: EdgeName, value: number) => {
    const across = (value * MM) / size.width;
    const down = (value * MM) / size.height;
    change({
      ...view,
      ...{
        top: { top: Math.min(down, view.bottom - 0.02) },
        right: { right: Math.max(1 - across, view.left + 0.02) },
        bottom: { bottom: Math.max(1 - down, view.top + 0.02) },
        left: { left: Math.min(across, view.right - 0.02) },
      }[edge],
    });
  };

  return (
    <div className="space-y-4">
      {count > 1 && (
        <div className="space-y-2">
          <SegmentedControl
            label="Pages that share a crop"
            options={SHARING}
            value={sharing}
            onChange={setSharing}
          />
          <p className="text-sm text-muted">{HINTS[sharing]}</p>
        </div>
      )}
      <OptionBar>
        <Button
          variant="secondary"
          size="sm"
          disabled={!areas || room === undefined}
          onClick={() =>
            setCrops(
              trimEdges(
                pdf.sizes,
                areas!.map(([area]) => area),
                sharing,
                room!,
              ),
            )
          }
        >
          <ScanLine aria-hidden="true" />
          Trim white edges
        </Button>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">but leave</span>
          <input
            inputMode="decimal"
            value={margin}
            aria-invalid={room === undefined}
            onChange={(event) => setMargin(event.target.value)}
            className="h-8 w-14 rounded-md border border-border-strong bg-surface px-2 text-sm tabular-nums aria-invalid:border-danger"
          />
          <span className="text-muted">mm</span>
        </label>
        <Button
          variant="ghost"
          size="sm"
          disabled={!changed}
          onClick={() => setCrops({})}
        >
          <RotateCcw aria-hidden="true" />
          Start over
        </Button>
        {!areas && !failed && (
          <span role="status" className="text-sm text-muted">
            Looking for white edges, page {done + 1} of {count}
          </span>
        )}
      </OptionBar>
      {failed && (
        <StatusLine error="White edges couldn't be found in this file. Mark the area yourself." />
      )}
      <Pager kind="Page" index={page} count={count} onChange={setPage} />
      <CropEditor
        document={pdf.document}
        page={page}
        view={view}
        onChange={change}
      />
      <div className="flex flex-wrap items-end gap-3">
        {EDGES.map(({ value, label }) => (
          <EdgeField
            key={value}
            label={label}
            value={edges[value]}
            most={
              (value === "top" || value === "bottom"
                ? size.height
                : size.width) / MM
            }
            onChange={(next) => setEdge(value, next)}
          />
        ))}
        <p className="pb-2 text-sm text-muted tabular-nums">
          Leaves {Math.round((size.width / MM) * (view.right - view.left))} ×{" "}
          {Math.round((size.height / MM) * (view.bottom - view.top))} mm
        </p>
      </div>
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
      </OptionBar>
      <RunBar
        job="cut"
        input={input}
        label="Crop PDF"
        busyLabel="Cropping pages"
        hint={
          changed
            ? `${pluralize(changed, "page")} will be cropped.`
            : "Drag over the part to keep, or trim the white edges."
        }
      />
    </div>
  );
};

/** Crop PDF: cuts edges off pages by dragging, by number or by finding white margins. */
const CropPdf = () => (
  <SinglePdf title="Drop the PDF to crop" sample="article">
    {(pdf) => <Cropper key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default CropPdf;
