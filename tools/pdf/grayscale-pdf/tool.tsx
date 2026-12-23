"use client";

import { useMemo, useState } from "react";

import { pluralize } from "@/lib/utils";

import { loadRaster, pagesAsPictures } from "../_kit/as-pictures";
import { ChoiceCards } from "../_kit/choice-cards";
import type { OutputFile } from "../_kit/document";
import { outputName } from "../_kit/file-name";
import { writeRanges } from "../_kit/page-ranges";
import { SinglePdf } from "../_kit/pdf-input";
import { colorShare } from "../_kit/pixels";
import { ResultPanel, type Outcome } from "../_kit/result-panel";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";

const WAYS = [
  {
    value: "keep",
    label: "Keep text as text",
    hint: "Changes the colors inside the file. Text stays sharp and searchable.",
  },
  {
    value: "pictures",
    label: "Pages as gray pictures",
    hint: "For files where some color stays. Text can't be selected afterwards.",
  },
] as const;

type Way = (typeof WAYS)[number]["value"];

/** Share of colored dots above which a page still counts as colored. */
const VISIBLE = 0.0005;

/** Looks at every page of the new file and lists those that still show color. */
const findColor = async (
  file: OutputFile,
  signal: AbortSignal,
): Promise<number[]> => {
  const { inspectPages, openForViewing } = await loadRaster();
  const opened = await openForViewing(new Blob([file.data]));
  if (opened.state !== "open") return [];
  const found: number[] = [];
  try {
    await inspectPages(
      opened.document,
      400,
      (page, pixels) => colorShare(pixels) > VISIBLE && found.push(page),
      signal,
    );
  } finally {
    void opened.document.loadingTask.destroy();
  }
  return found;
};

/** Turns the file gray and checks the result by looking at it. */
const makeGray: Task<{ pdf: OpenPdf; way: Way }, Outcome> = async (
  { pdf, way },
  options,
) => {
  const name = outputName(pdf.name, "gray");
  const file =
    way === "pictures"
      ? await pagesAsPictures(
          pdf,
          { dpi: 200, quality: 0.75, gray: true },
          name,
          options,
        )
      : (
          await runJob(
            "gray",
            { source: { file: pdf.file, password: pdf.password }, name },
            options,
          )
        )[0];
  const left = await findColor(file, options.signal);
  return {
    file,
    isGood: left.length === 0,
    headline: left.length
      ? `${pluralize(left.length, "page")} still ${left.length === 1 ? "shows" : "show"} color`
      : "No color left",
    notes: left.length
      ? [
          `Page ${writeRanges(left)} uses a kind of color that can't be changed in place. Pages as gray pictures turns everything gray.`,
        ]
      : [
          `${pluralize(pdf.sizes.length, "page")} checked. ${
            way === "keep"
              ? "Text can still be selected and searched."
              : "Every page is a picture now."
          }`,
        ],
  };
};

/** Choice and result for one opened file. */
const Grayer = ({ pdf }: { pdf: OpenPdf }) => {
  const [way, setWay] = useState<Way>("keep");
  const input = useMemo(() => ({ pdf, way }), [pdf, way]);
  return (
    <div className="space-y-4">
      <ChoiceCards
        label="How to turn it gray"
        value={way}
        options={WAYS}
        onChange={setWay}
      />
      <ResultPanel
        pdf={pdf}
        input={input}
        task={makeGray}
        label="Turn gray"
        busyLabel="Taking out color"
      />
    </div>
  );
};

/** Grayscale PDF: takes the color out of text, drawings and pictures. */
const GrayscalePdf = () => (
  <SinglePdf title="Drop the PDF to turn gray" sample="photos">
    {(pdf) => <Grayer key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default GrayscalePdf;
