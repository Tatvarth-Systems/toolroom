"use client";

import type { ReactNode } from "react";
import { Download, Eraser, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn, pluralize } from "@/lib/utils";
import { formatBytes } from "@/tools/data/_table/format";
import { uniqueNames } from "@/tools/data/_table/zip";
import { CHECKERBOARD } from "@/tools/design/_kit/css";

import { FORMAT_LABELS, stemOf } from "./formats";
import type { Made } from "./make";
import { savePictures, type PictureFile } from "./save-pictures";
import {
  bytesOf,
  isOpen,
  titleOf,
  type OpenPicture,
  type PicturesState,
} from "./use-pictures";
import type { Result } from "./use-results";

/** Says how much smaller or larger a file became, e.g. "−72%". */
export const changeText = (before: number, after: number): string => {
  const change = Math.round((after / before - 1) * 100);
  return change ? `${change > 0 ? "+" : "−"}${Math.abs(change)}%` : "same size";
};

/** Names the new files after the pictures they came from, without clashes. */
export const nameFiles = (
  results: readonly { picture: OpenPicture; made: Made }[],
  suffix: string,
): PictureFile[] => {
  const names = uniqueNames(
    results.map(
      ({ picture, made }) =>
        `${stemOf(picture.file.name)}${picture.look.pages > 1 ? `-page-${picture.page + 1}` : ""}${suffix && `-${suffix}`}.${made.format}`,
    ),
  );
  return results.map(({ made }, index) => ({
    name: names[index],
    data: made.data,
    format: made.format,
  }));
};

/** The small version of a picture, on squares that show where it is see-through. */
export const Thumb = ({
  picture,
  className,
}: {
  picture: OpenPicture;
  className?: string;
}) => (
  // eslint-disable-next-line @next/next/no-img-element -- a data: address made on the device
  <img
    src={picture.look.thumb}
    alt=""
    className={cn("size-14 shrink-0 rounded-md object-contain", className)}
    style={{ background: CHECKERBOARD }}
  />
);

/** Tells what became of one picture. */
const Outcome = ({
  picture,
  result,
  note,
}: {
  picture: OpenPicture;
  result?: Result;
  note?: (made: Made) => ReactNode;
}) => {
  const { width, height, animated } = picture.look;
  const { made, error } = result ?? {};
  const sizeChanged = made && (made.width !== width || made.height !== height);
  return (
    <div className="text-sm text-muted tabular-nums">
      <p>
        {width} × {height}
        {sizeChanged && (
          <span className="text-foreground">
            {" "}
            → {made.width} × {made.height}
          </span>
        )}
        {" · "}
        {formatBytes(bytesOf(picture))}
        {made && (
          <>
            <span className="font-medium text-foreground">
              {" "}
              → {formatBytes(made.data.length)}
            </span>{" "}
            {FORMAT_LABELS[made.format]}{" "}
            <span
              className={cn(
                made.data.length < bytesOf(picture) && "text-success",
              )}
            >
              ({changeText(bytesOf(picture), made.data.length)})
            </span>
          </>
        )}
      </p>
      {error && <p className="text-danger">{error}</p>}
      {animated && made && (
        <p className="text-warning">
          This is a moving picture. Only its first frame is saved.
        </p>
      )}
      {made && note?.(made)}
    </div>
  );
};

/** Pictures with what they became, a button to save each, and one to save all. */
export const PictureList = ({
  pictures,
  results,
  suffix,
  zipName,
  selected,
  onSelect,
  note,
  hint,
}: {
  pictures: PicturesState;
  results: ReadonlyMap<number, Result>;
  /** Goes behind the name of each file. */
  suffix: string;
  zipName: string;
  /** The picture shown large, when the tool does that. */
  selected?: number;
  onSelect?: (id: number) => void;
  /** Something to say about a finished picture. */
  note?: (made: Made) => ReactNode;
  /** What is missing while there is nothing to save. */
  hint?: string;
}) => {
  const open = pictures.entries.filter(isOpen);
  const finished = open.flatMap((picture) => {
    const made = results.get(picture.id)?.made;
    return made ? [{ picture, made }] : [];
  });
  const files = nameFiles(finished, suffix);
  const waiting =
    pictures.entries.filter((entry) => !entry.look && !entry.error).length +
    (hint ? 0 : open.filter(({ id }) => !results.has(id)).length);
  const before = finished.reduce(
    (sum, { picture }) => sum + bytesOf(picture),
    0,
  );
  const after = files.reduce((sum, { data }) => sum + data.length, 0);

  return (
    <div className="space-y-4">
      <ul className="max-h-112 divide-y divide-border overflow-y-auto rounded-lg border border-border">
        {pictures.entries.map((entry) => {
          const result = results.get(entry.id);
          const index = finished.findIndex(
            ({ picture }) => picture.id === entry.id,
          );
          const canSelect =
            isOpen(entry) && onSelect && pictures.entries.length > 1;
          return (
            <li
              key={entry.id}
              className={cn(
                "flex items-center gap-3 bg-surface p-2",
                canSelect && entry.id === selected && "bg-accent-soft",
              )}
            >
              {isOpen(entry) &&
                (canSelect ? (
                  <button
                    type="button"
                    aria-pressed={entry.id === selected}
                    aria-label={`Show ${titleOf(entry)}`}
                    onClick={() => onSelect(entry.id)}
                    className="shrink-0 cursor-pointer rounded-md"
                  >
                    <Thumb picture={entry} />
                  </button>
                ) : (
                  <Thumb picture={entry} />
                ))}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{titleOf(entry)}</p>
                {isOpen(entry) ? (
                  <Outcome picture={entry} result={result} note={note} />
                ) : (
                  <p
                    className={cn(
                      "text-sm",
                      entry.error ? "text-danger" : "text-muted",
                    )}
                  >
                    {entry.error ?? "Opening…"}
                  </p>
                )}
              </div>
              {!entry.error && !result && !hint && (
                <LoaderCircle
                  className="size-4 shrink-0 animate-spin text-accent"
                  aria-label="Working"
                />
              )}
              {index >= 0 && pictures.entries.length > 1 && (
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Download ${files[index].name}`}
                  onClick={() => savePictures([files[index]], zipName)}
                >
                  <Download aria-hidden="true" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${titleOf(entry)}`}
                onClick={() => pictures.remove(entry.id)}
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          size="lg"
          disabled={!files.length || waiting > 0}
          onClick={() => savePictures(files, zipName)}
        >
          <Download aria-hidden="true" />
          {files.length > 1 ? `Download ${files.length} as ZIP` : "Download"}
        </Button>
        <p role="status" className="text-sm text-muted tabular-nums">
          {hint ??
            (waiting
              ? `Working on ${pluralize(waiting, "picture")}…`
              : files.length > 0 &&
                `${formatBytes(before)} → ${formatBytes(after)} (${changeText(before, after)})`)}
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={pictures.clear}
        >
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
    </div>
  );
};
