"use client";

import { useState, type ReactNode } from "react";

import { PagePicture } from "../_kit/page-picture";
import { Pager } from "../_kit/pager";
import type { OpenPdf } from "../_kit/types";
import type { Mark } from "./marks";
import { MarksLayer, type PictureUrls } from "./marks-layer";

/** Shows one page at a time with the marks it will get. */
export const StampPreview = ({
  pdf,
  marksOf,
  pictures,
  under,
  caption,
}: {
  pdf: OpenPdf;
  /** Gives the marks of a page, none if it is left alone. */
  marksOf: (page: number) => readonly Mark[] | undefined;
  pictures?: PictureUrls;
  under?: boolean;
  /** Says more about the page shown. */
  caption?: (page: number) => ReactNode;
}) => {
  const [wanted, setPage] = useState(0);
  const page = Math.min(wanted, pdf.sizes.length - 1);
  const marks = marksOf(page);
  const note = caption?.(page) ?? (!marks && "This page stays as it is.");
  return (
    <div className="space-y-2">
      <div className="flex min-h-9 flex-wrap items-center gap-x-4">
        <Pager
          kind="Page"
          index={page}
          count={pdf.sizes.length}
          onChange={setPage}
        />
        {note && <span className="text-sm text-muted">{note}</span>}
      </div>
      <PagePicture
        document={pdf.document}
        page={page}
        label={`Preview of page ${page + 1}`}
        className="max-h-[65vh]"
      >
        <MarksLayer
          size={pdf.sizes[page]}
          marks={marks ?? []}
          pictures={pictures}
          under={under}
        />
      </PagePicture>
    </div>
  );
};
