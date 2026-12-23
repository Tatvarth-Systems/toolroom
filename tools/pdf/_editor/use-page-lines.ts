"use client";

import { useEffect, useState } from "react";

import type { OpenPdf } from "../_kit/types";
import { linesOf, type PageLine } from "./page-lines";

/** Reads the lines of a page once they are needed. */
export const usePageLines = (
  pdf: OpenPdf,
  page: number,
  isWanted: boolean,
): readonly PageLine[] | undefined => {
  const [lines, setLines] = useState<readonly PageLine[]>();
  useEffect(() => {
    if (!isWanted || lines || import.meta.env.SSR) return;
    let live = true;
    import("../_kit/read-text")
      .then(({ readPageText }) =>
        readPageText(pdf.document, page, { looks: true, letters: true }),
      )
      .then(
        (text) => live && setLines(linesOf(text)),
        () => live && setLines([]),
      );
    return () => {
      live = false;
    };
  }, [pdf, page, isWanted, lines]);
  return lines;
};
