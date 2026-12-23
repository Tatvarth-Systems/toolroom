"use client";

import { useEffect, useState } from "react";

import { loadRaster } from "../_kit/as-pictures";
import {
  CONTRAST,
  paperShade,
  readShades,
  type Drawn,
} from "../_kit/ink-bounds";
import type { Size } from "../_kit/paper";
import type { OpenPdf } from "../_kit/types";
import type { Box } from "./marks";

/** A page looked at from far away: for each cell, whether something is printed there. */
export type PageInk = {
  columns: number;
  rows: number;
  cells: Uint8Array;
};

/** Longest side at which pages are looked at, and the dots along a cell. */
const [SIDE, CELL] = [500, 4];

/** Notes which cells of a drawn page hold more than paper. */
export const readInk = (drawn: Drawn): PageInk => {
  const { width, height } = drawn;
  const shades = readShades(drawn);
  const paper = paperShade(shades);
  const [columns, rows] = [Math.ceil(width / CELL), Math.ceil(height / CELL)];
  const cells = new Uint8Array(columns * rows);
  shades.forEach((shade, at) => {
    if (Math.abs(shade - paper) <= CONTRAST) return;
    const [x, y] = [at % width, Math.floor(at / width)];
    cells[Math.floor(y / CELL) * columns + Math.floor(x / CELL)] = 1;
  });
  return { columns, rows, cells };
};

/** Whether something is printed in an area of the page. */
export const isInked = (
  { columns, rows, cells }: PageInk,
  box: Box,
  size: Size,
): boolean => {
  const x0 = Math.max(0, Math.floor((box.x / size.width) * columns));
  const x1 = Math.min(
    columns,
    Math.ceil(((box.x + box.width) / size.width) * columns),
  );
  const y0 = Math.max(0, Math.floor((box.y / size.height) * rows));
  const y1 = Math.min(
    rows,
    Math.ceil(((box.y + box.height) / size.height) * rows),
  );
  for (let y = y0; y < y1; y += 1)
    for (let x = x0; x < x1; x += 1) if (cells[y * columns + x]) return true;
  return false;
};

/** Looks at every page in the background, to warn when a mark would lie on top of something. */
export const usePageInk = (
  pdf: OpenPdf,
): readonly (PageInk | undefined)[] | undefined => {
  const [state, setState] = useState<{
    pdf: OpenPdf;
    pages: readonly PageInk[];
  }>();
  useEffect(() => {
    const control = new AbortController();
    const pages: PageInk[] = [];
    /** Goes through the pages and shares what is known from time to time. */
    const look = async () => {
      const { inspectPages } = await loadRaster();
      await inspectPages(
        pdf.document,
        SIDE,
        (page, pixels) => {
          pages[page] = readInk(pixels);
          if (page % 25 === 24) setState({ pdf, pages: [...pages] });
        },
        control.signal,
      );
      setState({ pdf, pages });
    };
    // Without it there is no warning, which harms nothing.
    look().catch(() => undefined);
    return () => control.abort();
  }, [pdf]);
  return state?.pdf === pdf ? state.pages : undefined;
};
