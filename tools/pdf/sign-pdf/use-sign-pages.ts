"use client";

import { useEffect, useState } from "react";

import type { OpenPdf } from "../_kit/types";
import { findSignLines } from "./sign-lines";

/** Most pages that are read; long files are signed at the end, so those come first. */
const MOST = 60;

/** Finds the pages that ask for a signature, in the background. */
export const useSignPages = (pdf: OpenPdf): readonly number[] => {
  const [pages, setPages] = useState<readonly number[]>([]);
  useEffect(() => {
    let live = true;
    /** Reads one page after the other from the end. */
    const look = async () => {
      if (import.meta.env.SSR) return;
      const [{ readPageText }, { linesOf }] = await Promise.all([
        import("../_kit/read-text"),
        import("../_editor/page-lines"),
      ]);
      const found: number[] = [];
      const last = pdf.sizes.length - 1;
      for (let page = last; live && page > last - MOST && page >= 0; page -= 1)
        if (
          findSignLines(
            linesOf(await readPageText(pdf.document, page)).map(
              ({ text }) => text,
            ),
          )
        )
          found.unshift(page);
      if (live) setPages(found);
    };
    look().catch(() => undefined);
    return () => {
      live = false;
    };
  }, [pdf]);
  return pages;
};
