"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn, pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { AutoTask } from "../_kit/auto-task";
import type { OutputFile } from "../_kit/document";
import { stem } from "../_kit/file-name";
import { writeRanges } from "../_kit/page-ranges";
import { SinglePdf } from "../_kit/pdf-input";
import { TaskBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import type { FoundPicture } from "./logic";
import { isTiny, type SaveAs } from "./names";
import type { Found, SaveInput } from "./pictures";

const FORMATS = [
  { value: "stored", label: "Best for each picture" },
  { value: "png", label: "All as PNG" },
  { value: "jpg", label: "All as JPG" },
] as const satisfies readonly { value: SaveAs; label: string }[];

/** Loads the code that draws and saves pictures in the browser only. */
const loadPictures = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("./pictures");

/** Finds the pictures of a file. */
const find: Task<{ pdf: OpenPdf }, Found> = async (input, options) =>
  (await loadPictures()).findPictures(input, options);

/** Writes the chosen pictures as files. */
const save: Task<SaveInput, OutputFile[]> = async (input, options) =>
  (await loadPictures()).savePictures(input, options);

/** Small view of a picture, made when it comes near the screen. */
const PictureThumb = ({
  found,
  picture,
}: {
  found: Found;
  picture: FoundPicture;
}) => {
  const frame = useRef<HTMLSpanElement>(null);
  const [url, setUrl] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!frame.current) return;
    const control = new AbortController();
    /** Makes the small view. */
    const draw = async () => {
      try {
        const { makeThumb } = await loadPictures();
        const made = await makeThumb(found, picture, control.signal);
        if (!control.signal.aborted) setUrl(made);
      } catch {
        if (!control.signal.aborted) setFailed(true);
      }
    };
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return;
        observer.disconnect();
        void draw();
      },
      { rootMargin: "300px" },
    );
    observer.observe(frame.current);
    return () => {
      observer.disconnect();
      control.abort();
    };
  }, [found, picture]);
  return (
    <span
      ref={frame}
      className="flex aspect-square w-full items-center justify-center rounded-sm bg-stone-400/60 p-1.5 text-xs text-foreground"
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- a data address drawn on this device
        <img
          src={url}
          alt=""
          draggable={false}
          className="max-h-full max-w-full"
        />
      ) : (
        failed && "No preview"
      )}
    </span>
  );
};

/** Pictures of one file to choose from. */
const Gallery = ({ pdf, found }: { pdf: OpenPdf; found: Found }) => {
  const { pictures } = found;
  const [showsTiny, setShowsTiny] = useState(false);
  const [left, setLeft] = useState<ReadonlySet<number>>(new Set());
  const [as, setAs] = useState<SaveAs>("stored");

  const tiny = pictures.filter(isTiny).length;
  const visible = useMemo(
    () =>
      pictures.flatMap((picture, index) =>
        showsTiny || tiny === pictures.length || !isTiny(picture) ? index : [],
      ),
    [pictures, showsTiny, tiny],
  );
  const chosen = useMemo(
    () => visible.filter((index) => !left.has(index)),
    [visible, left],
  );
  const input = useMemo(
    (): SaveInput | null =>
      chosen.length
        ? { found, chosen, as, base: stem(pdf.name), count: pdf.sizes.length }
        : null,
    [found, chosen, as, pdf],
  );

  /** Adds a picture to those to save, or takes it out. */
  const toggle = (index: number) =>
    setLeft((now) => {
      const next = new Set(now);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  return (
    <div className="space-y-4">
      <OptionBar>
        <span className="text-sm font-medium">
          {pluralize(visible.length, "picture")}
        </span>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setLeft(new Set())}>
            All
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLeft(new Set(visible))}
          >
            None
          </Button>
        </div>
        <InlineSelect
          label="Save as"
          value={as}
          options={FORMATS}
          onChange={setAs}
        />
        {tiny > 0 && tiny < pictures.length && (
          <Checkbox
            label={`Show ${tiny} tiny ${tiny === 1 ? "one" : "ones"}`}
            checked={showsTiny}
            onChange={(event) => setShowsTiny(event.target.checked)}
          />
        )}
      </OptionBar>
      <ul
        aria-label="Pictures in the file"
        className="grid max-h-[40rem] grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3 overflow-y-auto rounded-lg border border-border p-3"
      >
        {visible.map((index) => {
          const picture = pictures[index];
          const isChosen = !left.has(index);
          const pages = writeRanges(picture.pages);
          return (
            <li key={index}>
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => toggle(index)}
                className={cn(
                  "relative block w-full cursor-pointer rounded-md border p-1 text-center text-xs transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  isChosen
                    ? "border-accent bg-accent-soft"
                    : "border-border hover:border-border-strong",
                )}
              >
                <PictureThumb found={found} picture={picture} />
                <span className="mt-1 block font-medium tabular-nums">
                  {picture.width} × {picture.height}
                </span>
                <span className="block truncate text-muted">
                  {picture.kind === "jpeg"
                    ? `JPG, ${formatBytes(picture.bytes.length)}`
                    : "PNG"}
                  {pages &&
                    ` · ${picture.pages.length > 1 ? "pages" : "page"} ${pages}`}
                </span>
                {isChosen && (
                  <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <TaskBar
        task={save}
        input={input}
        label={
          chosen.length > 1 ? `Save ${chosen.length} pictures` : "Save picture"
        }
        busyLabel="Saving pictures"
        zipName={`${stem(pdf.name)}-pictures.zip`}
        hint={
          chosen.length
            ? chosen.length > 1 && "In one ZIP file."
            : "Choose at least one picture."
        }
      />
    </div>
  );
};

/** Looks for pictures as soon as a file is opened. */
const Extractor = ({ pdf }: { pdf: OpenPdf }) => {
  const input = useMemo(() => ({ pdf }), [pdf]);
  const sheets = useRef<Found["sheets"]>(undefined);
  useEffect(() => () => void sheets.current?.loadingTask.destroy(), []);
  /** Finds the pictures and keeps hold of the helper file, to close it at the end. */
  const search: typeof find = async (file, options) => {
    const found = await find(file, options);
    sheets.current = found.sheets;
    return found;
  };
  return (
    <AutoTask task={search} input={input} label="Looking for pictures">
      {(found) => <Gallery pdf={pdf} found={found} />}
    </AutoTask>
  );
};

/** Extract images from PDF: saves the pictures inside a file in their original quality. */
const ExtractImagesFromPdf = () => (
  <SinglePdf
    title="Drop the PDF to take pictures from"
    sample="album"
    warn={false}
  >
    {(pdf) => <Extractor key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default ExtractImagesFromPdf;
