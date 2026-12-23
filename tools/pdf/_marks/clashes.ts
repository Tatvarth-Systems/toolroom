"use client";

import { useMemo } from "react";

import { writeRanges } from "../_kit/page-ranges";
import type { OpenPdf } from "../_kit/types";
import type { Mark } from "./marks";
import { textBox } from "./measure";
import { isInked, usePageInk } from "./page-ink";

/** Lists the pages, such as "2, 5-7", where new text would lie on top of something that is already there. */
export const useClashes = (
  pdf: OpenPdf,
  marks: ReadonlyMap<number, readonly Mark[]>,
): string => {
  const ink = usePageInk(pdf);
  return useMemo(
    () =>
      ink
        ? writeRanges(
            [...marks].flatMap(([page, list]) => {
              const seen = ink[page];
              return seen &&
                list.some(
                  (mark) =>
                    mark.kind === "text" &&
                    isInked(seen, textBox(mark), pdf.sizes[page]),
                )
                ? [page]
                : [];
            }),
          )
        : "",
    [ink, marks, pdf.sizes],
  );
};
