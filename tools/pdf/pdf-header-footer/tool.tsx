"use client";

import { useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { Input } from "@/components/ui/input";
import { todayIso } from "@/lib/dates";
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
import { EDGES, SIDES, type Spot } from "../_marks/slots";
import { StampLayout } from "../_marks/stamp-layout";
import { StampPreview } from "../_marks/stamp-preview";
import { useFaces } from "../_marks/use-faces";
import {
  DATE_STYLES,
  planHeaders,
  TOKENS,
  writeDate,
  type DateStyle,
} from "./plan";

const NAMES = { top: "Header", bottom: "Footer" } as const;

/** Six text boxes, a preview and the button that writes them onto the pages. */
const HeaderMaker = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const choice = usePageChoice(count, `1-${count}`);
  const [texts, setTexts] = useState<Readonly<Partial<Record<Spot, string>>>>({
    "top-left": "{file}",
    "top-right": "{date}",
    "bottom-center": "Page {page} of {pages}",
  });
  const [day, setDay] = useState(todayIso);
  const [dateStyle, setDateStyle] = useState<DateStyle>("long");
  const [start, setStart] = useState(1);
  const [look, setLook] = useState<Look>({
    font: "sans",
    size: 9,
    color: "#000000",
  });
  const [edge, setEdge] = useState(10);
  const [side, setSide] = useState(20);
  const [rule, setRule] = useState(false);
  const [mirrored, setMirrored] = useState(false);
  const [name, setName] = useState(`${stem(pdf.name)}-with-header`);
  const boxes = useRef<Partial<Record<Spot, HTMLInputElement | null>>>({});
  const latest = useRef<Spot>("top-left");
  const ready = useFaces([look]);

  const { pages } = choice;
  const file = stem(pdf.name);
  const marks = useMemo(
    () =>
      planHeaders(pdf.sizes, {
        pages,
        texts,
        start,
        date: writeDate(day, dateStyle),
        file,
        look,
        margin: { edge: edge * MM, side: side * MM },
        rule,
        mirrored,
      }),
    [
      pdf.sizes,
      pages,
      texts,
      start,
      day,
      dateStyle,
      file,
      look,
      edge,
      side,
      rule,
      mirrored,
    ],
  );
  const clashes = useClashes(pdf, marks);
  const input = useMemo(
    (): JobInput<"stamp"> | null =>
      marks.size
        ? {
            source: { file: pdf.file, password: pdf.password },
            stamps: [...marks].flatMap(([page, list]) => {
              const { height } = pdf.sizes[page];
              /** Whether a mark is in the lower half of the page. */
              const isLow = (mark: (typeof list)[number]) =>
                (mark.kind === "line"
                  ? mark.from[1]
                  : mark.kind === "text"
                    ? mark.y
                    : 0) >
                height / 2;
              return [
                {
                  page,
                  marks: list.filter((mark) => !isLow(mark)),
                  role: "Header" as const,
                },
                { page, marks: list.filter(isLow), role: "Footer" as const },
              ];
            }),
            name: pdfName(name, "with-header"),
          }
        : null,
    [pdf, marks, name],
  );

  /** Puts a word in braces into the box used last, where the cursor is. */
  const insert = (token: string) => {
    const spot = latest.current;
    const box = boxes.current[spot];
    const text = texts[spot] ?? "";
    const from = box?.selectionStart ?? text.length;
    const to = box?.selectionEnd ?? from;
    setTexts({
      ...texts,
      [spot]: text.slice(0, from) + token + text.slice(to),
    });
    box?.focus();
  };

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
        {EDGES.map((at) => (
          <fieldset key={at}>
            <legend className="mb-2 text-sm font-medium">{NAMES[at]}</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {SIDES.map((where) => {
                const spot: Spot = `${at}-${where}`;
                return (
                  <label key={spot} className="block text-xs text-muted">
                    <span className="capitalize">{where}</span>
                    <Input
                      ref={(box) => {
                        boxes.current[spot] = box;
                      }}
                      value={texts[spot] ?? ""}
                      aria-label={`${NAMES[at]}, ${where}`}
                      onFocus={() => {
                        latest.current = spot;
                      }}
                      onChange={(event) =>
                        setTexts({ ...texts, [spot]: event.target.value })
                      }
                      spellCheck={false}
                      autoComplete="off"
                      className="mt-1 text-sm text-foreground"
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Insert</span>
          {TOKENS.map(({ value, label }) => (
            <Button
              key={value}
              variant="secondary"
              size="sm"
              onClick={() => insert(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          <DateField label="Date to show" value={day} onChange={setDay} />
          <InlineSelect
            label="Written as"
            value={dateStyle}
            options={DATE_STYLES.map((style) => ({
              value: style,
              label: writeDate(day, style) || style,
            }))}
            onChange={setDateStyle}
          />
        </div>
        <PagesField choice={choice} count={count} />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <LookFields
            look={look}
            onChange={(change) => setLook({ ...look, ...change })}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <InlineNumber
            label="From top and bottom"
            value={edge}
            unit="mm"
            min={0}
            max={100}
            onChange={setEdge}
          />
          <InlineNumber
            label="From the sides"
            value={side}
            unit="mm"
            min={0}
            max={100}
            onChange={setSide}
          />
          <InlineNumber
            label="First page number"
            value={start}
            min={0}
            max={99999}
            onChange={(value) => setStart(Math.round(value))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Checkbox
            label="Thin line between text and page"
            checked={rule}
            onChange={(event) => setRule(event.target.checked)}
          />
          {count > 1 && (
            <Checkbox
              label="Swap left and right on every second page, for printing on both sides"
              checked={mirrored}
              onChange={(event) => setMirrored(event.target.checked)}
            />
          )}
        </div>
        <FileNameField value={name} onChange={setName} />
      </StampLayout>
      <ClashNote pages={clashes} />
      <RunBar
        job="stamp"
        input={input}
        label="Add header and footer"
        busyLabel="Writing on pages"
        error={choice.error}
        hint={
          marks.size
            ? `${pluralize(marks.size, "page")} will change.`
            : "Type something into one of the six boxes."
        }
      />
    </div>
  );
};

/** PDF Header and Footer: writes text, dates, file names and page numbers at the top and bottom of pages. */
const PdfHeaderFooter = () => (
  <SinglePdf title="Drop the PDF that needs a header or footer" sample="plain">
    {(pdf) => <HeaderMaker key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfHeaderFooter;
