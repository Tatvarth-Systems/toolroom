"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/download";
import { InlineSelect } from "@/tools/data/_table/controls";

import { CodeOutput } from "./code-output";
import {
  EXPORT_FORMATS,
  exportColors,
  NOTATIONS,
  swatchSvg,
  type ExportFormat,
  type NamedColor,
  type Notation,
} from "./export-colors";

/** Lets the visitor take a set of colors away as code or as an SVG for their design app. */
export const ColorExport = ({
  family,
  colors,
}: {
  family: string;
  colors: readonly NamedColor[];
}) => {
  const [format, setFormat] = useState<ExportFormat>("css");
  const [notation, setNotation] = useState<Notation>("hex");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-5 gap-y-3">
        <InlineSelect
          label="Export as"
          options={EXPORT_FORMATS}
          value={format}
          onChange={setFormat}
        />
        <InlineSelect
          label="Values in"
          options={NOTATIONS}
          value={notation}
          onChange={setNotation}
        />
      </div>
      <CodeOutput
        label="Code"
        code={exportColors(family, colors, format, notation)}
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            downloadText(
              swatchSvg(colors),
              `${family}-colors.svg`,
              "image/svg+xml",
            )
          }
        >
          <Download aria-hidden="true" />
          SVG swatches
        </Button>
      </CodeOutput>
    </div>
  );
};
