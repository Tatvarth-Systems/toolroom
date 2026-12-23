"use client";

import { useEffect, useState } from "react";
import { Download, Eraser, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { StatusLine } from "@/tools/data/_table/controls";
import type { Bytes } from "@/tools/developer/_kit/bytes";

import { stemOf } from "../_kit/formats";
import { PictureDrop } from "../_kit/picture-drop";
import { Thumb } from "../_kit/picture-list";
import { savePictures, type PictureFile } from "../_kit/save-pictures";
import {
  isOpen,
  usePictures,
  type Entry,
  type OpenPicture,
} from "../_kit/use-pictures";
import { readWhole } from "../_kit/whole-number";
import { isSupported, printSize, readDpi, writeDpi } from "./logic";

const COMMON = [72, 96, 150, 200, 300, 600];

type Source = { bytes: Bytes; dpi?: number; error?: string };

/** Reads the bytes of a file and the density it states. */
const readSource = async (file: File): Promise<Source> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isSupported(bytes))
    return {
      bytes,
      error:
        "Only JPG and PNG files can be changed here. Convert this one to JPG first.",
    };
  try {
    return { bytes, dpi: readDpi(bytes) };
  } catch {
    return { bytes, error: "This file is damaged and can't be changed." };
  }
};

/** Keeps the bytes of every opened picture. */
const useSources = (entries: readonly Entry[]) => {
  const [sources, setSources] = useState<ReadonlyMap<number, Source>>(
    new Map(),
  );
  const next = entries.find(({ id }) => !sources.has(id));
  useEffect(() => {
    if (!next) return;
    let live = true;
    /** Reads one file after another. */
    const read = async () => {
      const source = await readSource(next.file).catch((): Source => ({
        bytes: new Uint8Array(),
        error: "This file couldn't be read.",
      }));
      if (live) setSources((current) => new Map(current).set(next.id, source));
    };
    void read();
    return () => {
      live = false;
    };
  }, [next]);
  return sources;
};

/** One picture with its old and new density. */
const Row = ({
  picture,
  source,
  dpi,
  onSave,
  onRemove,
}: {
  picture: OpenPicture;
  source?: Source;
  dpi?: number;
  onSave: () => void;
  onRemove: () => void;
}) => (
  <li className="flex flex-wrap items-center gap-3 p-3">
    <Thumb picture={picture} />
    <div className="min-w-0 flex-1 text-sm tabular-nums">
      <p className="truncate font-medium">{picture.file.name}</p>
      {source?.error ? (
        <StatusLine error={source.error} />
      ) : (
        <p className="text-muted">
          {picture.look.width} × {picture.look.height} pixels ·{" "}
          {source?.dpi ? `${source.dpi} DPI` : "no DPI stated"}
          {dpi && (
            <span className="text-foreground">
              {" "}
              → {dpi} DPI, prints at {printSize(picture.look, dpi)}
            </span>
          )}
        </p>
      )}
    </div>
    <Button
      variant="secondary"
      size="sm"
      disabled={!dpi || !source || Boolean(source.error)}
      aria-label={`Download ${picture.file.name}`}
      onClick={onSave}
    >
      <Download aria-hidden="true" />
      Download
    </Button>
    <Button
      variant="ghost"
      size="sm"
      aria-label={`Remove ${picture.file.name}`}
      onClick={onRemove}
    >
      <X aria-hidden="true" />
    </Button>
  </li>
);

/** Image DPI Changer: writes new dots per inch into JPG and PNG files and leaves the picture alone. */
const ImageDpiChanger = () => {
  const pictures = usePictures();
  const [text, setText] = useState("300");
  const sources = useSources(pictures.entries);
  const { value: dpi, error } = readWhole(text, 1, 2400);

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop JPG or PNG pictures"
        hint="JPG and PNG. Pasting works too."
        accept="image/jpeg,image/png"
      />
    );

  const ready = pictures.entries.filter(isOpen).flatMap((picture) => {
    const source = sources.get(picture.id);
    return source && !source.error ? [{ picture, source }] : [];
  });
  /** Writes the new files and saves them. */
  const save = (chosen: typeof ready) => {
    if (!dpi) return;
    savePictures(
      chosen.map(({ picture, source }, index): PictureFile => {
        const format = picture.look.format === "PNG" ? "png" : "jpg";
        const twin = chosen
          .slice(0, index)
          .filter((one) => one.picture.file.name === picture.file.name).length;
        return {
          name: `${stemOf(picture.file.name)}-${dpi}dpi${twin ? `-${twin + 1}` : ""}.${format}`,
          data: writeDpi(source.bytes, dpi),
          format,
        };
      }),
      `pictures-${dpi}dpi.zip`,
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <NumberField
          label="New resolution"
          suffix="DPI"
          value={text}
          error={error}
          onChange={setText}
          className="w-40"
        />
        <div
          role="group"
          aria-label="Common resolutions"
          className="flex flex-wrap gap-2 pb-1"
        >
          {COMMON.map((option) => (
            <Button
              key={option}
              variant="secondary"
              size="sm"
              aria-pressed={dpi === option}
              className="aria-pressed:border-accent aria-pressed:bg-accent-soft"
              onClick={() => setText(String(option))}
            >
              {option}
            </Button>
          ))}
        </div>
      </div>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {pictures.entries.map((entry) =>
          isOpen(entry) ? (
            <Row
              key={entry.id}
              picture={entry}
              source={sources.get(entry.id)}
              dpi={dpi}
              onSave={() =>
                save(ready.filter(({ picture }) => picture.id === entry.id))
              }
              onRemove={() => pictures.remove(entry.id)}
            />
          ) : (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-3 p-3 text-sm"
            >
              {entry.error ? (
                <StatusLine error={`${entry.file.name}: ${entry.error}`} />
              ) : (
                `Opening ${entry.file.name}…`
              )}
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove ${entry.file.name}`}
                onClick={() => pictures.remove(entry.id)}
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          ),
        )}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="lg"
          disabled={!dpi || !ready.length}
          onClick={() => save(ready)}
        >
          <Download aria-hidden="true" />
          {ready.length > 1 ? `Download all ${ready.length}` : "Download"}
        </Button>
        <Button variant="ghost" onClick={pictures.clear}>
          <Eraser aria-hidden="true" />
          Start over
        </Button>
      </div>
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default ImageDpiChanger;
