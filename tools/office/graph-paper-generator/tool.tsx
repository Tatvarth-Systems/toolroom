"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { Pair } from "@/tools/business/_documents/fields";

import { SHEET_PAPER_OPTIONS, type SheetPaper } from "../_kit/sheet";
import { SheetOutput } from "../_kit/sheet-output";
import {
  COLORS,
  drawPaper,
  EXAMPLE,
  KINDS,
  limitSize,
  WEIGHTS,
  type Kind,
} from "./logic";

const KIND_OPTIONS = Object.entries(KINDS).map(([value, { label }]) => ({
  value,
  label,
}));
const DIRECTIONS = [
  { value: "tall", label: "Portrait" },
  { value: "wide", label: "Landscape" },
] as const;
const MARGINS = [
  { value: "5", label: "5 mm" },
  { value: "10", label: "10 mm" },
  { value: "15", label: "15 mm" },
  { value: "20", label: "20 mm" },
];

/** Makes graph, dot, lined and other special paper in exact sizes. */
const GraphPaperGenerator = () => {
  const [graph, setGraph] = useState(EXAMPLE);
  const [typed, setTyped] = useState(String(EXAMPLE.size));
  const [hasRuler, setHasRuler] = useState(true);
  const { least, most, unit } = KINDS[graph.kind];
  const size = Number(typed);
  const isWrong = !typed.trim() || !(size >= least && size <= most);
  const sheet = useMemo(() => drawPaper(graph, hasRuler), [graph, hasRuler]);

  /** Changes some settings. */
  const change = (patch: Partial<typeof graph>) =>
    setGraph({ ...graph, ...patch });
  /** Changes the kind and takes its usual size. */
  const choose = (kind: Kind) => {
    setTyped(String(KINDS[kind].size));
    change({ kind, size: KINDS[kind].size });
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <Pair>
          <SelectField
            label="Kind of paper"
            value={graph.kind}
            onChange={(kind) => choose(kind as Kind)}
            options={KIND_OPTIONS}
          />
          <NumberField
            label={unit}
            suffix="mm"
            value={typed}
            error={isWrong ? `From ${least} to ${most} mm` : undefined}
            onChange={(next) => {
              setTyped(next);
              const value = Number(next);
              if (next.trim() && Number.isFinite(value))
                change({ size: limitSize(graph.kind, value) });
            }}
          />
          <SelectField
            label="Paper"
            value={graph.paper}
            onChange={(paper) => change({ paper: paper as SheetPaper })}
            options={SHEET_PAPER_OPTIONS}
          />
          <SelectField
            label="Margin"
            value={String(graph.margin)}
            onChange={(margin) => change({ margin: Number(margin) })}
            options={MARGINS}
          />
          <SelectField
            label="Color"
            value={graph.color}
            onChange={(color) => change({ color })}
            options={COLORS}
          />
          <SelectField
            label="Lines"
            value={String(graph.weight)}
            onChange={(weight) => change({ weight: Number(weight) })}
            options={WEIGHTS}
          />
        </Pair>
        <SegmentedControl
          label="Direction"
          options={DIRECTIONS}
          value={graph.isWide ? "wide" : "tall"}
          onChange={(way) => change({ isWide: way === "wide" })}
        />
        <Checkbox
          label="Add a 5 cm line at the foot to check the print"
          checked={hasRuler}
          onChange={(event) => setHasRuler(event.target.checked)}
        />
      </div>
      <SheetOutput
        sheets={[sheet]}
        names={[""]}
        alt={`${KINDS[graph.kind].label} paper`}
        filename={`${graph.kind}-paper`}
      />
    </div>
  );
};

export default GraphPaperGenerator;
