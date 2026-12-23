"use client";

import { useMemo } from "react";

import { pluralize } from "@/lib/utils";

import { PageChoice, usePageChoice } from "../_kit/page-choice";
import { PagesSave } from "../_kit/pages-tool";
import { SinglePdf } from "../_kit/pdf-input";
import type { OpenPdf } from "../_kit/types";
import { remainingPages } from "./logic";

/** Page choice and saving for one opened file. */
const Remover = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const choice = usePageChoice(count);
  const picks = useMemo(() => {
    const left = remainingPages(count, choice.pages);
    return choice.pages.length && left.length
      ? left.map((page) => ({ source: 0, page }))
      : null;
  }, [count, choice.pages]);

  return (
    <div className="space-y-4">
      <PageChoice
        pdf={pdf}
        choice={choice}
        label="Pages to delete"
        tone="drop"
      />
      <PagesSave
        pdf={pdf}
        picks={picks}
        suffix="edited"
        label="Delete pages"
        busyLabel="Deleting pages"
        hint={
          picks
            ? `${pluralize(count - picks.length, "page")} will be deleted, ${pluralize(picks.length, "page")} stay.`
            : choice.pages.length
              ? "At least one page has to stay."
              : "Choose the pages to delete."
        }
      />
    </div>
  );
};

/** Delete PDF pages: takes chosen pages out of a file. */
const DeletePdfPages = () => (
  <SinglePdf title="Drop the PDF to delete pages from">
    {(pdf) => <Remover key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default DeletePdfPages;
