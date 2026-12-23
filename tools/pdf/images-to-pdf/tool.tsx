"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownAZ,
  MoveLeft,
  MoveRight,
  RotateCw,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { uniqueNames } from "@/tools/data/_table/zip";

import { safeName } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import { PageGrid } from "../_kit/page-grid";
import { PAPERS, readMm, type PaperName } from "../_kit/paper";
import { RunBar } from "../_kit/run-bar";
import { moveSheets } from "../reorder-pdf-pages/logic";
import { LayoutPreview } from "./layout-preview";
import type { BindInput } from "./logic";
import { planPages, type LayoutSettings } from "./plan";
import { makeSamplePictures } from "./sample";
import { usePictures } from "./use-pictures";

const ACCEPT = "image/*,.heic,.heif,.avif";

const PAPER_OPTIONS = [
  ...PAPERS.map(({ value, label }) => ({ value, label })),
  { value: "picture", label: "Same shape as picture" },
] as const satisfies readonly {
  value: PaperName | "picture";
  label: string;
}[];

const DIRECTIONS = [
  { value: "auto", label: "Suits the picture" },
  { value: "portrait", label: "Upright" },
  { value: "landscape", label: "Sideways" },
] as const;

const PER_PAGE = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "4", label: "4" },
] as const;

const FITS = [
  { value: "whole", label: "Show whole picture" },
  { value: "fill", label: "Fill the space" },
] as const;

const SIZES = [
  { value: "original", label: "Original" },
  { value: "small", label: "Smaller file" },
] as const;

/** Widest white edge in millimeters. */
const MOST_MARGIN = 50;

/** Images to PDF: puts photos and screenshots on the pages of a PDF. */
const ImagesToPdf = () => {
  const { pictures, setPictures, problems, add } = usePictures();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [paper, setPaper] = useState<LayoutSettings["paper"]>("a4");
  const [direction, setDirection] =
    useState<LayoutSettings["direction"]>("auto");
  const [fit, setFit] = useState<LayoutSettings["fit"]>("whole");
  const [perPage, setPerPage] = useState<"1" | "2" | "4">("1");
  const [typedMargin, setTypedMargin] = useState("10");
  const [size, setSize] = useState<"original" | "small">("original");
  const [isSplit, setIsSplit] = useState(false);
  const [typedName, setTypedName] = useState<string>();

  // A screenshot can be pasted without saving it first.
  useEffect(() => {
    /** Adds pictures from the clipboard. */
    const paste = ({ clipboardData }: ClipboardEvent) => {
      const files = [...(clipboardData?.files ?? [])].filter(({ type }) =>
        type.startsWith("image/"),
      );
      if (files.length) add(files);
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  }, [add]);

  const margin = readMm(typedMargin, MOST_MARGIN);
  const layout = useMemo(
    (): LayoutSettings => ({
      paper,
      direction,
      fit,
      margin: margin ?? 0,
      perPage: Number(perPage) as LayoutSettings["perPage"],
    }),
    [paper, direction, fit, margin, perPage],
  );
  const isReady =
    pictures.length > 0 && pictures.every(({ width }) => width > 0);
  const pages = useMemo(
    () => (isReady ? planPages(pictures, layout) : []),
    [isReady, pictures, layout],
  );
  const firstName =
    safeName(pictures[0]?.file.name.replace(/\.[^.]+$/, "") ?? "") ||
    "pictures";
  const name = typedName ?? firstName;
  const input = useMemo(
    (): BindInput | null =>
      isReady && margin !== undefined
        ? {
            pictures: pictures.map(({ file, width, height, turn }) => ({
              file,
              name: file.name,
              width,
              height,
              turn: ((turn % 360) + 360) % 360,
            })),
            layout,
            isSmall: size === "small",
            names:
              isSplit && pages.length > 1
                ? uniqueNames(
                    pages.map(({ pictures: [{ index }] }) =>
                      pdfName(
                        pictures[index].file.name.replace(/\.[^.]+$/, ""),
                        "picture",
                      ),
                    ),
                  )
                : [pdfName(name, "pictures")],
          }
        : null,
    [isReady, margin, pictures, layout, size, isSplit, pages, name],
  );
  const items = useMemo(
    () =>
      pictures.map(({ key, thumb, turn, file }) => ({
        key,
        picture: thumb,
        turn,
        label: file.name,
      })),
    [pictures],
  );

  /** Moves the chosen pictures one place on, as a block. */
  const shift = (by: -1 | 1) => {
    const places = pictures.flatMap(({ key }, index) =>
      selected.has(key) ? index : [],
    );
    setPictures(
      moveSheets(
        pictures,
        selected,
        by < 0
          ? Math.max(0, places[0] - 1)
          : Math.min(pictures.length, places[places.length - 1] + 2),
      ),
    );
  };

  /** Adds pictures drawn on this device. */
  const addSample = async () => add(await makeSamplePictures());

  const drop = (
    <div className="space-y-3">
      <FileDrop
        accept={ACCEPT}
        multiple
        onFiles={add}
        title={
          pictures.length
            ? "Add more pictures"
            : "Drop photos or screenshots here"
        }
        hint={
          pictures.length
            ? "You can also paste a screenshot."
            : "JPG, PNG, WebP, GIF, BMP and AVIF, and HEIC in Safari. They stay on this device."
        }
        className={pictures.length ? "py-5" : "py-12"}
      />
      {!pictures.length && (
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={() => void addSample()}>
            <Sparkles aria-hidden="true" />
            Try it with samples
          </Button>
        </div>
      )}
      {problems.map((problem) => (
        <StatusLine key={problem} error={problem} />
      ))}
    </div>
  );
  if (!pictures.length) return drop;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => shift(-1)}
        >
          <MoveLeft aria-hidden="true" />
          Earlier
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => shift(1)}
        >
          <MoveRight aria-hidden="true" />
          Later
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() =>
            setPictures((current) =>
              current.map((picture) =>
                selected.has(picture.key)
                  ? { ...picture, turn: picture.turn + 90 }
                  : picture,
              ),
            )
          }
        >
          <RotateCw aria-hidden="true" />
          Rotate
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => {
            setPictures((current) =>
              current.filter(({ key }) => !selected.has(key)),
            );
            setSelected(new Set());
          }}
        >
          <Trash2 aria-hidden="true" />
          Remove
        </Button>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <Button
          variant="ghost"
          size="sm"
          disabled={pictures.length < 2}
          onClick={() =>
            setPictures((current) =>
              [...current].sort((a, b) =>
                a.file.name.localeCompare(b.file.name, undefined, {
                  numeric: true,
                }),
              ),
            )
          }
        >
          <ArrowDownAZ aria-hidden="true" />
          Sort by name
        </Button>
      </div>
      <p className="text-sm text-muted">
        Drag pictures into order, or click them and use the buttons above. On a
        keyboard, Alt and an arrow key move a picture.
      </p>
      <PageGrid
        items={items}
        selected={selected}
        onSelect={setSelected}
        onMove={(keys, before) =>
          setPictures(moveSheets(pictures, keys, before))
        }
        label="Pictures in their order"
      />
      {drop}

      <div className="grid gap-x-6 gap-y-4 lg:grid-cols-2">
        <div className="space-y-4">
          <OptionBar>
            <InlineSelect
              label="Paper"
              value={paper}
              options={PAPER_OPTIONS}
              onChange={setPaper}
            />
            {paper !== "picture" && (
              <InlineSelect
                label="Direction"
                value={direction}
                options={DIRECTIONS}
                onChange={setDirection}
              />
            )}
            {paper !== "picture" && (
              <InlineSelect
                label="Fit"
                value={fit}
                options={FITS}
                onChange={setFit}
              />
            )}
            {paper !== "picture" && (
              <span className="flex items-center gap-2 text-sm">
                <span className="text-muted">Pictures per page</span>
                <SegmentedControl
                  label="Pictures per page"
                  options={PER_PAGE}
                  value={perPage}
                  onChange={setPerPage}
                />
              </span>
            )}
          </OptionBar>
          <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
            <NumberField
              label="White edge"
              suffix="mm"
              value={typedMargin}
              onChange={setTypedMargin}
              error={
                margin === undefined ? `Enter 0 to ${MOST_MARGIN}.` : undefined
              }
              className="w-32"
            />
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Quality</p>
              <SegmentedControl
                label="Quality"
                options={SIZES}
                value={size}
                onChange={setSize}
              />
              <p className="text-xs text-muted">
                {size === "original"
                  ? "JPG photos go in unchanged."
                  : "Enough for screens and everyday printing."}
              </p>
            </div>
          </div>
          {pages.length > 1 && (
            <Checkbox
              label="Save every page as a PDF of its own"
              checked={isSplit}
              onChange={(event) => setIsSplit(event.target.checked)}
            />
          )}
          {!(isSplit && pages.length > 1) && (
            <FileNameField value={name} onChange={setTypedName} />
          )}
        </div>
        <LayoutPreview pages={pages} pictures={pictures} />
      </div>

      <RunBar
        job="bind"
        input={input}
        label={input && input.names.length > 1 ? "Save PDFs" : "Save PDF"}
        busyLabel="Adding pictures"
        zipName="pictures-as-pdf.zip"
        hint={
          isReady
            ? `${pluralize(pictures.length, "picture")} on ${pluralize(pages.length, "page")}`
            : "Opening the pictures"
        }
      />
    </div>
  );
};

export default ImagesToPdf;
