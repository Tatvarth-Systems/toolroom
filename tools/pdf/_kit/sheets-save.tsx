"use client";

import { useMemo, useState } from "react";

import { OptionBar } from "@/tools/data/_table/controls";

import { stem } from "./file-name";
import { FileNameField, pdfName } from "./file-name-field";
import { RunBar } from "./run-bar";
import type { Sheet } from "./sheet-plan";
import type { Duplex, SheetsInput } from "./sheets";
import type { OpenPdf } from "./types";

/** File name and Save button of the tools that put pages on new sheets. */
export const SheetsSave = ({
  pdf,
  sheets,
  suffix,
  label,
  hint,
  error,
  duplex,
  splitSides = false,
}: {
  pdf: OpenPdf;
  /** The planned sheets; null turns the button off. Keep the same list while nothing changes. */
  sheets: readonly Sheet[] | null;
  /** Goes behind the name of the original, e.g. "booklet". */
  suffix: string;
  label: string;
  hint?: string;
  error?: string;
  duplex?: Duplex;
  /** Saves fronts and backs as two files, for printers that print one side. */
  splitSides?: boolean;
}) => {
  const [typed, setTyped] = useState<string>();
  const name = typed ?? `${stem(pdf.name)}-${suffix}`;
  const input = useMemo((): SheetsInput | null => {
    if (!sheets?.length) return null;
    const fileName = pdfName(name, suffix);
    const base = stem(fileName);
    return {
      source: { file: pdf.file, password: pdf.password },
      duplex,
      files: splitSides
        ? [
            {
              name: `${base}-1-fronts.pdf`,
              sheets: sheets.filter((_, index) => index % 2 === 0),
            },
            {
              name: `${base}-2-backs.pdf`,
              sheets: sheets.filter((_, index) => index % 2 === 1),
            },
          ]
        : [{ name: fileName, sheets }],
    };
  }, [pdf, sheets, name, suffix, duplex, splitSides]);
  return (
    <div className="space-y-4">
      <OptionBar>
        <FileNameField value={name} onChange={setTyped} />
      </OptionBar>
      <RunBar
        job="sheets"
        input={input}
        label={label}
        busyLabel="Laying out sheets"
        hint={hint}
        error={error}
        zipName={`${stem(pdfName(name, suffix))}.zip`}
      />
    </div>
  );
};
