"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { pluralize } from "@/lib/utils";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";

import { PageStack } from "../_editor/page-stack";
import { useLeaveWarning } from "../_editor/use-leave-warning";
import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import type { JobInput } from "../_kit/jobs";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { isWritable } from "../_marks/letters";
import { measureLine } from "../_marks/measure";
import { useFaces } from "../_marks/use-faces";
import {
  answerOf,
  countFields,
  drawWidget,
  firstAnswers,
  toFields,
  type Answers,
} from "./answers";
import { FieldLayer } from "./field-layer";
import type { FormInfo, Widget } from "./read-fields";

/** Said when a file has nothing to fill in. */
const NoFields = ({ isXfa }: { isXfa: boolean }) => (
  <div
    role="status"
    className="space-y-3 rounded-lg border border-border bg-surface-muted/40 p-4 text-sm"
  >
    {isXfa ? (
      <p>
        This form is made in a format (XFA) that only Adobe Acrobat and Adobe
        Reader can show. Browsers can&apos;t open its fields. Ask the sender for
        a plain PDF, or fill it in with Adobe Reader on a computer.
      </p>
    ) : (
      <p>
        This PDF has no fields to fill in. It may be a scan or a form meant for
        printing. You can still write on it: the{" "}
        <Link
          href="/tools/pdf-editor"
          className="text-accent underline underline-offset-2"
        >
          PDF Editor
        </Link>{" "}
        puts text and ticks anywhere on a page.
      </p>
    )}
  </div>
);

/** The form with its pages, how far it is filled and the button that saves it. */
const Filler = ({ pdf, form }: { pdf: OpenPdf; form: FormInfo }) => {
  const { widgets } = form;
  const first = useMemo(() => firstAnswers(widgets), [widgets]);
  const [answers, setAnswers] = useState<Answers>(first);
  const [isLocked, setIsLocked] = useState(false);
  const [name, setName] = useState(`${stem(pdf.name)}-filled`);
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState(() => ({
    page: widgets.find(({ isReadOnly }) => !isReadOnly)?.page ?? 0,
  }));
  const isReady = useFaces(
    useMemo(
      () => [
        ...widgets.map(({ look }) => look),
        // Boxes for single letters are typed into with this one.
        { font: "mono" as const },
      ],
      [widgets],
    ),
  );
  const isChanged = answers !== first;
  useLeaveWarning(isChanged);

  const { all, filled, missing } = countFields(widgets, answers);
  const missingNames = new Set(missing.map((widget) => widget.name));
  const input = useMemo(
    (): JobInput<"fill"> | null =>
      isReady && (isChanged || isLocked)
        ? {
            source: { file: pdf.file, password: pdf.password },
            fields: toFields(widgets, answers, measureLine),
            isLocked,
            name: pdfName(name, "filled"),
          }
        : null,
    [pdf, widgets, answers, isReady, isChanged, isLocked, name],
  );

  /** Finds answers with something to say about them. */
  const findAnswers = (check: (widget: Widget) => boolean) =>
    isReady && widgets.some((widget) => !widget.isReadOnly && check(widget));
  const isTooLong = findAnswers(
    (widget) =>
      !drawWidget(widget, answerOf(answers, widget), measureLine).fits,
  );
  const isDrawn = findAnswers(
    (widget) =>
      widget.kind === "text" &&
      answerOf(answers, widget)
        .split("\n")
        .some((line) => !isWritable(line)),
  );

  /** Goes to the next required field without an answer, starting from the page in view. */
  const goToMissing = () => {
    const next = missing.find((widget) => widget.page >= page) ?? missing[0];
    setTarget({ page: next.page });
    // The page may only appear once it is scrolled to.
    setTimeout(
      () =>
        document
          .querySelector<HTMLElement>(`[data-field="${CSS.escape(next.name)}"]`)
          ?.focus(),
      150,
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <p role="status">
          <span className="font-medium tabular-nums">
            {filled} of {all}
          </span>{" "}
          fields filled in
        </p>
        {missing.length > 0 && (
          <Button variant="secondary" size="sm" onClick={goToMissing}>
            {pluralize(missing.length, "required field")} left
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
        {isChanged && (
          <Button variant="ghost" size="sm" onClick={() => setAnswers(first)}>
            <RotateCcw aria-hidden="true" />
            Start over
          </Button>
        )}
      </div>
      <PageStack pdf={pdf} target={target} onPageChange={setPage} withStorage>
        {(index, scale) => (
          <FieldLayer
            widgets={widgets}
            page={index}
            size={pdf.sizes[index]}
            scale={scale}
            answers={answers}
            onChange={setAnswers}
            showMissing={missingNames}
          />
        )}
      </PageStack>
      {form.hasScripts && (
        <p className="text-sm text-muted">
          This form has small programs inside, for sums or checks. They
          don&apos;t run here, so work out totals yourself.
        </p>
      )}
      {isTooLong && (
        <p className="text-sm text-warning">
          An answer is too long for its field and will be cut off. It has an
          orange frame.
        </p>
      )}
      {isDrawn && (
        <p className="text-sm text-muted">
          Some letters aren&apos;t in the fonts of this tool, so those answers
          are put in as sharp pictures.
        </p>
      )}
      {form.signatures > 0 && (
        <p className="text-sm text-muted">
          The form also has a place for a digital signature. Fill in the form
          and lock the answers first, then use{" "}
          <Link
            href="/tools/sign-pdf"
            className="text-accent underline underline-offset-2"
          >
            Sign PDF
          </Link>{" "}
          if a visible signature is enough.
        </p>
      )}
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
        <Checkbox
          label="Lock the answers"
          checked={isLocked}
          onChange={(event) => setIsLocked(event.target.checked)}
        />
      </OptionBar>
      <RunBar
        job="fill"
        input={input}
        label="Save filled PDF"
        busyLabel="Writing answers"
        hint={
          !input
            ? "Fill in a field first."
            : isLocked
              ? "The answers become part of the page and can't be changed any more."
              : "The fields can still be changed later."
        }
      />
    </div>
  );
};

/** Reads the fields of a file, then shows them. */
const FormOpener = ({ pdf }: { pdf: OpenPdf }) => {
  const [form, setForm] = useState<FormInfo>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (import.meta.env.SSR) return;
    let live = true;
    import("./read-fields")
      .then(({ readForm }) => readForm(pdf.document))
      .then(
        (info) => live && setForm(info),
        () =>
          live &&
          setError(
            "The fields of this form couldn't be read. It may be damaged.",
          ),
      );
    return () => {
      live = false;
    };
  }, [pdf]);
  if (error) return <StatusLine error={error} />;
  if (!form)
    return (
      <p role="status" className="flex items-center gap-2 text-sm">
        <LoaderCircle
          className="size-4 animate-spin text-accent"
          aria-hidden="true"
        />
        Looking for fields
      </p>
    );
  return form.widgets.some(({ isReadOnly }) => !isReadOnly) ? (
    <Filler pdf={pdf} form={form} />
  ) : (
    <NoFields isXfa={form.isXfa} />
  );
};

/** Fill PDF Form: types into the fields of a form and saves it, open for changes or locked. */
const FillPdfForm = () => (
  <SinglePdf title="Drop the PDF form to fill in" sample="form">
    {(pdf) => <FormOpener key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default FillPdfForm;
