"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { pluralize } from "@/lib/utils";

import { stem } from "../_kit/file-name";
import { PageChoice, usePageChoice } from "../_kit/page-choice";
import { PagesSave } from "../_kit/pages-tool";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { extractSuffix, orderPages, singlePageName } from "./logic";

/** Page choice and saving for one opened file. */
const Extractor = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const choice = usePageChoice(count);
  const [asTyped, setAsTyped] = useState(false);
  const [apart, setApart] = useState(false);
  const pages = useMemo(
    () => orderPages(choice.pages, asTyped),
    [choice.pages, asTyped],
  );
  const picks = useMemo(
    () => pages.map((page) => ({ source: 0, page })),
    [pages],
  );
  const parts = useMemo(
    () =>
      pages.length
        ? {
            source: { file: pdf.file, password: pdf.password },
            original: pdf.name,
            parts: pages.map((page) => ({
              name: singlePageName(pdf.name, page, count),
              pages: [page],
            })),
          }
        : null,
    [pdf, pages, count],
  );
  const hint = pages.length
    ? `${pluralize(pages.length, "page")} of ${count} chosen`
    : "Choose the pages to keep.";
  const suffix = extractSuffix(pages);

  return (
    <div className="space-y-4">
      <PageChoice pdf={pdf} choice={choice} label="Pages to keep" tone="keep" />
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Checkbox
          label="Save each page as its own file"
          checked={apart}
          onChange={(event) => setApart(event.target.checked)}
        />
        <Checkbox
          label="Keep the order I typed"
          checked={asTyped}
          disabled={apart}
          onChange={(event) => setAsTyped(event.target.checked)}
        />
      </div>
      {apart ? (
        <RunBar
          job="split"
          input={parts}
          label="Extract pages"
          busyLabel="Extracting pages"
          zipName={`${stem(pdf.name)}-pages.zip`}
          hint={hint}
        />
      ) : (
        <PagesSave
          pdf={pdf}
          picks={picks}
          suffix={suffix}
          label="Extract pages"
          busyLabel="Extracting pages"
          hint={hint}
        />
      )}
    </div>
  );
};

/** Extract PDF pages: saves chosen pages as a new file, or each as a file of its own. */
const ExtractPdfPages = () => (
  <SinglePdf title="Drop the PDF to take pages from">
    {(pdf) => <Extractor key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default ExtractPdfPages;
