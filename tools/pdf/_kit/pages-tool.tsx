"use client";

import { useMemo, useState } from "react";

import { OptionBar } from "@/tools/data/_table/controls";

import type { Pick } from "./assemble";
import { stem } from "./file-name";
import { FileNameField, pdfName } from "./file-name-field";
import { RunBar } from "./run-bar";
import type { OpenPdf } from "./types";

/** File name and Save button of the tools that build one PDF from pages of another. */
export const PagesSave = ({
  pdf,
  picks,
  suffix,
  label,
  busyLabel,
  hint,
}: {
  pdf: OpenPdf;
  /** Pages of the new file; null turns the button off. Keep the same list while nothing changes. */
  picks: readonly Pick[] | null;
  /** Goes behind the name of the original, e.g. "rotated". */
  suffix: string;
  label: string;
  busyLabel: string;
  hint?: string;
}) => {
  const [typed, setTyped] = useState<string>();
  const name = typed ?? `${stem(pdf.name)}-${suffix}`;
  const input = useMemo(
    () =>
      picks?.length
        ? {
            source: { file: pdf.file, password: pdf.password },
            picks,
            name: pdfName(name, suffix),
          }
        : null,
    [pdf, picks, name, suffix],
  );
  return (
    <div className="space-y-4">
      <OptionBar>
        <FileNameField value={name} onChange={setTyped} />
      </OptionBar>
      <RunBar
        job="pages"
        input={input}
        label={label}
        busyLabel={busyLabel}
        hint={hint}
      />
    </div>
  );
};
