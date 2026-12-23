"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { pluralize } from "@/lib/utils";
import { InlineSelect } from "@/tools/data/_table/controls";

import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import type { JobInput } from "../_kit/jobs";
import { usePageChoice } from "../_kit/page-choice";
import { PagesField } from "../_kit/pages-field";
import { MM } from "../_kit/paper";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { ClashNote } from "../_marks/clash-note";
import { useClashes } from "../_marks/clashes";
import { InlineNumber, LookFields } from "../_marks/look-fields";
import type { Look } from "../_marks/marks";
import type { Spot } from "../_marks/slots";
import { SpotPicker } from "../_marks/spot-picker";
import { StampLayout } from "../_marks/stamp-layout";
import { StampPreview } from "../_marks/stamp-preview";
import { useFaces } from "../_marks/use-faces";
import { planNumbers, STYLES, TEMPLATES, type NumberStyle } from "./plan";

const OWN = "own";

const TEMPLATE_OPTIONS = [
  ...TEMPLATES,
  { value: OWN, label: "Your own text" },
] as const;

/** Settings, a preview and the button that writes the numbers. */
const Numberer = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const choice = usePageChoice(count, `1-${count}`);
  const [template, setTemplate] = useState<string>(TEMPLATES[0].value);
  const [own, setOwn] = useState("Annex A, page {n}");
  const [style, setStyle] = useState<NumberStyle>("1");
  const [start, setStart] = useState(1);
  const [spot, setSpot] = useState<Spot>("bottom-center");
  const [mirrored, setMirrored] = useState(false);
  const [edge, setEdge] = useState(10);
  const [side, setSide] = useState(20);
  const [look, setLook] = useState<Look>({
    font: "sans",
    size: 11,
    color: "#000000",
  });
  const [hasLabels, setHasLabels] = useState(true);
  const [name, setName] = useState(`${stem(pdf.name)}-numbered`);
  const ready = useFaces([look]);

  const text = template === OWN ? own : template;
  const { pages } = choice;
  const marks = useMemo(
    () =>
      planNumbers(pdf.sizes, {
        pages,
        start,
        style,
        template: text,
        spot,
        mirrored,
        margin: { edge: edge * MM, side: side * MM },
        look,
      }),
    [pdf.sizes, pages, start, style, text, spot, mirrored, edge, side, look],
  );
  const clashes = useClashes(pdf, marks);
  const input = useMemo(
    (): JobInput<"number"> | null =>
      marks.size && text.trim()
        ? {
            source: { file: pdf.file, password: pdf.password },
            stamps: [...marks].map(([page, list]) => ({
              page,
              marks: list,
              role: spot.startsWith("top") ? "Header" : "Footer",
            })),
            labels: hasLabels
              ? { page: Math.min(...pages), start, style }
              : undefined,
            name: pdfName(name, "numbered"),
          }
        : null,
    [pdf, marks, text, spot, hasLabels, pages, start, style, name],
  );

  return (
    <div className="space-y-4">
      <StampLayout
        preview={
          <StampPreview
            pdf={pdf}
            marksOf={(page) => (ready ? marks.get(page) : [])}
          />
        }
      >
        <div className="flex flex-wrap gap-x-6 gap-y-4">
          <SpotPicker label="Place" value={spot} onChange={setSpot} />
          <div className="min-w-56 flex-1 space-y-3">
            <InlineSelect
              label="Write"
              value={template}
              options={TEMPLATE_OPTIONS}
              onChange={setTemplate}
            />
            {template === OWN && (
              <TextField
                label="Your own text"
                value={own}
                onChange={setOwn}
                hint="{n} becomes the page number and {total} the last one."
                error={
                  own.includes("{n}")
                    ? undefined
                    : "Write {n} where the number should go."
                }
              />
            )}
            <InlineSelect
              label="Numbers"
              value={style}
              options={STYLES}
              onChange={setStyle}
            />
            <InlineNumber
              label="Start with"
              value={start}
              min={0}
              max={99999}
              onChange={(value) => setStart(Math.round(value))}
            />
          </div>
        </div>
        <PagesField choice={choice} count={count} />
        {count > 1 && (
          <p className="text-sm text-muted">
            To skip a cover, write 2-. The first page you number gets the number
            to start with.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <LookFields
            look={look}
            onChange={(change) => setLook({ ...look, ...change })}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <InlineNumber
            label={spot.startsWith("top") ? "From the top" : "From the bottom"}
            value={edge}
            unit="mm"
            min={0}
            max={100}
            onChange={setEdge}
          />
          {!spot.endsWith("center") && (
            <InlineNumber
              label="From the side"
              value={side}
              unit="mm"
              min={0}
              max={100}
              onChange={setSide}
            />
          )}
        </div>
        {!spot.endsWith("center") && count > 1 && (
          <Checkbox
            label="Swap left and right on every second page, for printing on both sides"
            checked={mirrored}
            onChange={(event) => setMirrored(event.target.checked)}
          />
        )}
        <Checkbox
          label="Show the same numbers in the page box of PDF readers"
          checked={hasLabels}
          onChange={(event) => setHasLabels(event.target.checked)}
        />
        <FileNameField value={name} onChange={setName} />
      </StampLayout>
      <ClashNote pages={clashes} />
      <RunBar
        job="number"
        input={input}
        label="Add page numbers"
        busyLabel="Numbering pages"
        error={choice.error}
        hint={
          pages.length
            ? `${pluralize(pages.length, "page")} will get a number.`
            : "Say which pages get a number."
        }
      />
    </div>
  );
};

/** Add Page Numbers to PDF: numbers pages in any place and style, with a cover left out if wanted. */
const AddPageNumbers = () => (
  <SinglePdf title="Drop the PDF that needs page numbers" sample="plain">
    {(pdf) => <Numberer key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default AddPageNumbers;
