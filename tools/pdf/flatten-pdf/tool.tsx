"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { pluralize } from "@/lib/utils";

import { pagesAsPictures } from "../_kit/as-pictures";
import { AutoTask } from "../_kit/auto-task";
import { ChoiceCards } from "../_kit/choice-cards";
import { outputName } from "../_kit/file-name";
import { SinglePdf } from "../_kit/pdf-input";
import { ResultPanel, type Outcome } from "../_kit/result-panel";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { installFace } from "../_marks/fonts";
import { measureLine } from "../_marks/measure";
import { firstAnswers, toFields } from "../fill-pdf-form/answers";
import type { Survey } from "./logic";

const WAYS = [
  {
    value: "keep",
    label: "Keep text as text",
    hint: "Fields and comments become part of the page. Text can still be selected, and links work.",
  },
  {
    value: "pictures",
    label: "Pages as pictures",
    hint: "Everything on a page becomes one picture. Nothing can be selected or taken apart.",
  },
] as const;

type Way = (typeof WAYS)[number]["value"];

type Settings = {
  pdf: OpenPdf;
  survey: Survey;
  way: Way;
  withFields: boolean;
  withComments: boolean;
};

/** Counts what lies on the pages. */
const survey: Task<OpenPdf, Survey> = (pdf, options) =>
  runJob(
    "survey",
    { source: { file: pdf.file, password: pdf.password } },
    options,
  );

/** Prepares pictures of the answers, for fields that hold only their value. */
const readAnswers = async (pdf: OpenPdf) => {
  if (import.meta.env.SSR) return [];
  const { readForm } = await import("../fill-pdf-form/read-fields");
  const { widgets } = await readForm(pdf.document);
  // Without its font, a text is measured with the one the browser falls back to.
  await Promise.allSettled(widgets.map(({ look }) => installFace(look)));
  return toFields(widgets, firstAnswers(widgets), measureLine);
};

/** Flattens a file, then counts again to see that nothing was missed. */
const flatten: Task<Settings, Outcome> = async (
  { pdf, survey: before, way, withFields, withComments },
  options,
) => {
  const name = outputName(pdf.name, "flattened");
  if (way === "pictures")
    return {
      file: await pagesAsPictures(
        pdf,
        { dpi: 200, quality: 0.82 },
        name,
        options,
      ),
      isGood: true,
      headline: `${pluralize(pdf.sizes.length, "page")} turned into pictures`,
      notes: [
        "Text can't be selected or searched any more, and links are gone.",
      ],
    };
  const source = { file: pdf.file, password: pdf.password };
  const [file] = await runJob(
    "flatten",
    {
      source,
      fields: withFields ? await readAnswers(pdf) : undefined,
      withComments,
      name,
    },
    options,
  );
  const after = await runJob(
    "survey",
    { source: { file: new Blob([file.data]) } },
    { signal: options.signal },
  );
  const done = [
    withFields && before.fields && pluralize(before.fields, "field"),
    withComments &&
      before.comments > after.comments &&
      pluralize(before.comments - after.comments, "comment"),
  ].filter(Boolean);
  const isMissed = withComments && after.comments > 0;
  return {
    file,
    isGood: !isMissed && !(withFields && after.fields),
    headline: isMissed
      ? `${pluralize(after.comments, "comment")} couldn't be drawn`
      : `${done.join(" and ")} now part of the page`,
    notes: [
      ...(isMissed
        ? [
            "They hold no picture of themselves, so they were left as they are. Pages as pictures includes them if your browser shows them.",
          ]
        : []),
      "Text can still be selected and searched, and links work.",
    ],
  };
};

/** Says what was found on the pages. */
const Found = ({ found }: { found: Survey }) => {
  const { fields, comments, signatures } = found;
  return fields || comments ? (
    <p className="text-sm">
      Found{" "}
      <strong>
        {[
          fields && pluralize(fields, "form field"),
          comments &&
            pluralize(comments, "comment or drawing", "comments and drawings"),
        ]
          .filter(Boolean)
          .join(" and ")}
      </strong>
      {signatures > 0 &&
        `, among them ${pluralize(signatures, "place for a signature", "places for signatures")}`}
      .
    </p>
  ) : (
    <p className="text-sm text-muted">
      This file has no fields and no comments, so it is flat already. You can
      still turn its pages into pictures.
    </p>
  );
};

/** Choices and result for one opened file. */
const Flattener = ({ pdf, found }: { pdf: OpenPdf; found: Survey }) => {
  const isFlat = !found.fields && !found.comments;
  const [way, setWay] = useState<Way>(isFlat ? "pictures" : "keep");
  const [withFields, setWithFields] = useState(found.fields > 0);
  const [withComments, setWithComments] = useState(found.comments > 0);
  const canRun = way === "pictures" || withFields || withComments;
  const input = useMemo(
    () =>
      canRun ? { pdf, survey: found, way, withFields, withComments } : null,
    [canRun, pdf, found, way, withFields, withComments],
  );
  return (
    <div className="space-y-4">
      <Found found={found} />
      <ChoiceCards
        label="How to flatten it"
        value={way}
        options={WAYS}
        onChange={setWay}
      />
      {way === "keep" && (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Checkbox
            label="Form fields"
            checked={withFields}
            disabled={!found.fields}
            onChange={(event) => setWithFields(event.target.checked)}
          />
          <Checkbox
            label="Comments, highlights and drawings"
            checked={withComments}
            disabled={!found.comments}
            onChange={(event) => setWithComments(event.target.checked)}
          />
        </div>
      )}
      {found.notes > 0 && (way === "pictures" || withComments) && (
        <p className="text-sm text-warning">
          {found.notes === 1
            ? "1 comment has words that only show when it is opened. The words will be lost, and only the mark stays."
            : `${found.notes} comments have words that only show when they are opened. The words will be lost, and only the marks stay.`}
        </p>
      )}
      <ResultPanel
        pdf={pdf}
        input={input}
        task={flatten}
        label="Flatten PDF"
        busyLabel="Flattening"
        hint={
          !canRun &&
          (isFlat ? "Nothing to flatten." : "Choose at least one of the two.")
        }
      />
    </div>
  );
};

/** Flatten PDF: makes form fields, comments and drawings part of the page. */
const FlattenPdf = () => (
  <SinglePdf title="Drop the PDF to flatten" sample="draft">
    {(pdf) => (
      <AutoTask
        key={pdf.id}
        task={survey}
        input={pdf}
        label="Looking for fields and comments"
      >
        {(found) => <Flattener pdf={pdf} found={found} />}
      </AutoTask>
    )}
  </SinglePdf>
);

export default FlattenPdf;
