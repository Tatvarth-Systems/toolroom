"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { cn, pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import type { JobInput } from "../_kit/jobs";
import { usePageChoice } from "../_kit/page-choice";
import { PagesField } from "../_kit/pages-field";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { isWritable } from "../_marks/letters";
import { LookFields } from "../_marks/look-fields";
import type { Look, Point } from "../_marks/marks";
import { measureLine } from "../_marks/measure";
import { PictureButton } from "../_marks/picture-button";
import { StampLayout } from "../_marks/stamp-layout";
import { StampPreview } from "../_marks/stamp-preview";
import { useFaces } from "../_marks/use-faces";
import { useMarkPictures, type MarkPicture } from "../_marks/use-mark-pictures";
import { planPages, type Layout, type Motif } from "./plan";

const KINDS = [
  { value: "text", label: "Text" },
  { value: "picture", label: "Logo or picture" },
] as const;

const LAYOUTS = [
  { value: "once", label: "Once" },
  { value: "tiles", label: "All over the page" },
] as const;

const WORDS = ["DRAFT", "CONFIDENTIAL", "COPY", "SAMPLE", "PAID"];

const PLACES = [0.15, 0.5, 0.85];
const PLACE_NAMES = [
  ["Top left", "Top", "Top right"],
  ["Left", "Middle", "Right"],
  ["Bottom left", "Bottom", "Bottom right"],
];

/** Nine places on a small page. */
const PlaceGrid = ({
  value,
  onChange,
}: {
  value: Point;
  onChange: (value: Point) => void;
}) => (
  <div role="group" aria-label="Place" className="flex items-center gap-3">
    <span aria-hidden="true" className="text-sm text-muted">
      Place
    </span>
    <div className="grid grid-cols-3 gap-0.5 rounded-md border border-border-strong bg-surface p-1">
      {PLACES.map((down, row) =>
        PLACES.map((across, column) => {
          const isOn = value[0] === across && value[1] === down;
          return (
            <button
              key={`${row}${column}`}
              type="button"
              aria-label={PLACE_NAMES[row][column]}
              title={PLACE_NAMES[row][column]}
              aria-pressed={isOn}
              onClick={() => onChange([across, down])}
              className={cn(
                "flex size-7 cursor-pointer items-center justify-center rounded",
                isOn ? "bg-accent-soft" : "hover:bg-surface-muted",
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  isOn ? "bg-accent" : "bg-border-strong",
                )}
              />
            </button>
          );
        }),
      )}
    </div>
  </div>
);

/** Settings, a preview and the button that puts the watermark on the pages. */
const Watermarker = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const choice = usePageChoice(count, `1-${count}`);
  const pictures = useMarkPictures();
  const [kind, setKind] = useState<Motif["kind"]>("text");
  const [text, setText] = useState("CONFIDENTIAL");
  const [look, setLook] = useState<Look>({
    font: "sans",
    bold: true,
    size: 1,
    color: "#6b7280",
  });
  const [logo, setLogo] = useState<MarkPicture>();
  const [layout, setLayout] = useState<Layout>("once");
  const [spot, setSpot] = useState<Point>([0.5, 0.5]);
  const [percent, setPercent] = useState(70);
  const [angle, setAngle] = useState(45);
  const [strength, setStrength] = useState(20);
  const [under, setUnder] = useState(false);
  const [name, setName] = useState(`${stem(pdf.name)}-watermarked`);
  const ready = useFaces([look]);

  const motif = useMemo(
    (): Motif | undefined =>
      kind === "text"
        ? { kind, text, look }
        : logo && {
            kind,
            picture: logo.id,
            ratio: logo.height / logo.width,
          },
    [kind, text, look, logo],
  );
  const { pages } = choice;
  const plan = useMemo(
    () =>
      motif && ready
        ? planPages(
            pdf.sizes,
            pages,
            {
              motif,
              layout,
              share: percent / 100,
              angle,
              opacity: strength / 100,
              spot,
            },
            measureLine,
          )
        : undefined,
    [pdf.sizes, pages, motif, ready, layout, percent, angle, strength, spot],
  );
  const { filesOf } = pictures;
  const input = useMemo(
    (): JobInput<"stamp"> | null =>
      plan && [...plan.values()].some((marks) => marks.length)
        ? {
            source: { file: pdf.file, password: pdf.password },
            stamps: [...plan].map(([page, marks]) => ({
              page,
              marks,
              under,
              role: "Watermark",
            })),
            pictures: filesOf(new Set(logo && [logo.id])),
            name: pdfName(name, "watermarked"),
          }
        : null,
    [pdf, plan, under, logo, filesOf, name],
  );

  /** Changes between one mark and many, with a size that suits it. */
  const changeLayout = (next: Layout) => {
    setLayout(next);
    setPercent(next === "tiles" ? 25 : 70);
  };

  return (
    <div className="space-y-4">
      <StampLayout
        preview={
          <StampPreview
            pdf={pdf}
            marksOf={(page) => (plan ? plan.get(page) : [])}
            pictures={pictures.urls}
            under={under}
          />
        }
      >
        <SegmentedControl
          label="Kind of watermark"
          options={KINDS}
          value={kind}
          onChange={setKind}
        />
        {kind === "text" ? (
          <>
            <TextField
              label="Text"
              value={text}
              onChange={setText}
              rows={2}
              hint="Press Enter for a second line."
            />
            <div className="flex flex-wrap gap-1.5">
              {WORDS.map((word) => (
                <Button
                  key={word}
                  variant="secondary"
                  size="sm"
                  onClick={() => setText(word)}
                >
                  {word}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <LookFields
                look={look}
                withSize={false}
                onChange={(change) => setLook({ ...look, ...change })}
              />
            </div>
            {!isWritable(text) && (
              <p className="text-sm text-muted">
                Some of these letters aren&apos;t in the fonts of this tool, so
                they are put in as a sharp picture.
              </p>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element -- a data address made on this device
              <img
                src={logo.url}
                alt=""
                className="h-14 max-w-32 rounded border border-border bg-white object-contain p-1"
              />
            )}
            <PictureButton
              onFile={(file) =>
                void pictures
                  .open(file)
                  .then((picture) => picture && setLogo(picture))
              }
            >
              {logo ? "Another picture" : "Choose a picture"}
            </PictureButton>
            <span className="text-sm text-muted">
              PNG, SVG, JPG or WebP. A PNG with a clear background looks best.
            </span>
          </div>
        )}
        {pictures.error && <StatusLine error={pictures.error} />}
        <SegmentedControl
          label="How often"
          options={LAYOUTS}
          value={layout}
          onChange={changeLayout}
        />
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
          <Slider
            label="Size"
            value={percent}
            min={5}
            max={100}
            unit="%"
            onChange={setPercent}
          />
          <Slider
            label="Angle"
            value={angle}
            min={-90}
            max={90}
            step={5}
            unit="°"
            onChange={setAngle}
          />
          <Slider
            label="Strength"
            value={strength}
            min={5}
            max={100}
            step={5}
            unit="%"
            onChange={setStrength}
          />
        </div>
        {layout === "once" && <PlaceGrid value={spot} onChange={setSpot} />}
        <PagesField choice={choice} count={count} />
        <Checkbox
          label="Put it behind the text"
          checked={under}
          onChange={(event) => setUnder(event.target.checked)}
        />
        {under && (
          <p className="text-sm text-muted">
            Scans and pages with a filled background hide what is behind them.
            Look at the saved file, or leave this off.
          </p>
        )}
        <FileNameField value={name} onChange={setName} />
      </StampLayout>
      <RunBar
        job="stamp"
        input={input}
        label="Add watermark"
        busyLabel="Marking pages"
        error={choice.error}
        hint={
          !motif
            ? "Choose a picture first."
            : input
              ? `${pluralize(pages.length, "page")} will get it.`
              : pages.length
                ? "Type the text first."
                : "Say which pages get the watermark."
        }
      />
    </div>
  );
};

/** Add Watermark to PDF: puts words or a logo across pages, once or as a pattern. */
const AddWatermark = () => (
  <SinglePdf title="Drop the PDF to put a watermark on" sample="plain">
    {(pdf) => <Watermarker key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default AddWatermark;
