"use client";

import { useMemo, useRef, useState } from "react";
import { Download, Eraser, X } from "lucide-react";

import { CheckList, type Check } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { formatNumber } from "@/lib/money";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataGrid } from "@/tools/data/_table/data-grid";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { createZip, type ZipEntry } from "@/tools/data/_table/zip";
import { readPhotoExif } from "@/tools/files/_kit/photo-date";

import { SavePlaces } from "../_kit/save-places";
import { ShapeDrawing, type DrawnShape } from "../_kit/shape-drawing";
import { writeKml } from "../_kit/write-places";
import {
  photoInfo,
  photoPlaces,
  photoRows,
  sortPhotos,
  type PhotoInfo,
  type SortBy,
} from "./logic";
import { shrinkPhoto } from "./pictures";

type OpenPhoto = PhotoInfo & { file: File };

const ORDERS = [
  { value: "time", label: "Time taken" },
  { value: "name", label: "File name" },
] as const;

/** Reads where photos were taken and makes a location sheet, a KML and a KMZ with the pictures inside. */
const GeotaggedPhotosToKml = () => {
  const [photos, setPhotos] = useState<OpenPhoto[]>([]);
  const [order, setOrder] = useState<SortBy>("time");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const round = useRef(0);

  /** Reads the details of photos and adds them to the list. */
  const open = async (files: readonly File[]) => {
    const current = ++round.current;
    setError("");
    const read: OpenPhoto[] = [];
    for (const [index, file] of files.entries()) {
      if (index % 10 === 0)
        setBusy(
          `Reading photo ${formatNumber(index + 1)} of ${formatNumber(files.length)}`,
        );
      read.push({ file, ...photoInfo(file.name, await readPhotoExif(file)) });
      if (current !== round.current) return;
    }
    setBusy("");
    setPhotos((before) => {
      /** Tells the same file apart from another with its name. */
      const key = ({ name, size, lastModified }: File) =>
        `${name}/${size}/${lastModified}`;
      const known = new Set(before.map(({ file }) => key(file)));
      return [...before, ...read.filter(({ file }) => !known.has(key(file)))];
    });
  };

  /** Stops the current work and keeps what is there. */
  const stop = () => {
    round.current += 1;
    setBusy("");
  };

  /** Forgets all photos. */
  const clear = () => {
    stop();
    setPhotos([]);
    setError("");
  };

  const sorted = useMemo(() => sortPhotos(photos, order), [photos, order]);
  const places = useMemo(() => photoPlaces(sorted), [sorted]);
  const rows = useMemo(() => photoRows(sorted), [sorted]);
  const shapes = useMemo(
    (): DrawnShape[] =>
      places.map(({ kind, parts, name }) => ({
        kind,
        parts,
        label: name,
        strong: true,
      })),
    [places],
  );
  const missing = sorted.filter(({ position }) => !position);
  const checks: Check[] = missing.length
    ? [
        {
          level: "advice",
          text: `${formatNumber(missing.length)} of ${formatNumber(sorted.length)} photos have no location: ${missing
            .slice(0, 3)
            .map(({ name }) => name)
            .join(
              ", ",
            )}${missing.length > 3 ? " and others" : ""}. They stay in the sheet with empty columns.`,
        },
        {
          level: "advice",
          text: "WhatsApp and most messengers remove the location. Copy the originals from the phone, or send them as documents.",
        },
      ]
    : [];

  /** Makes a KMZ that holds a small copy of each photo. */
  const saveKmz = async () => {
    const current = ++round.current;
    setError("");
    const found = sorted.filter(({ position }) => position);
    const entries: ZipEntry[] = [];
    const paths: (string | undefined)[] = [];
    for (const [index, { file }] of found.entries()) {
      setBusy(
        `Adding photo ${formatNumber(index + 1)} of ${formatNumber(found.length)}`,
      );
      const data = await shrinkPhoto(file);
      if (current !== round.current) return;
      const path = `files/${index + 1}.jpg`;
      if (data) entries.push({ name: path, data });
      paths.push(data && path);
    }
    setBusy("");
    const failed = paths.filter((path) => !path).length;
    if (failed)
      setError(
        `${formatNumber(failed)} ${failed === 1 ? "photo" : "photos"} couldn't be opened as a picture. The KMZ has the point without it.`,
      );
    const zip = createZip([
      { name: "doc.kml", data: writeKml(places, "Site photos", paths) },
      ...entries,
    ]);
    downloadBlob(
      new Blob([zip as BlobPart], { type: "application/vnd.google-earth.kmz" }),
      "site-photos.kmz",
    );
  };

  return (
    <div className="space-y-5">
      <FileDrop
        accept="image/*,.heic,.heif,.dng"
        multiple
        onFiles={(files) => void open(files)}
        title="Drop photos from your site visit"
        hint="JPG, HEIC, PNG, WebP or AVIF. Read on your device, never uploaded. Follow your site's rules on photography."
        className={photos.length ? "py-5" : "py-10"}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusLine
          error={error || undefined}
          success={
            busy ||
            (photos.length
              ? `${formatNumber(places.length)} of ${formatNumber(photos.length)} photos have a location`
              : undefined)
          }
        />
        <div className="flex gap-1">
          {busy && (
            <Button variant="ghost" size="sm" onClick={stop}>
              <X aria-hidden="true" />
              Stop
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            disabled={!photos.length && !busy}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      {photos.length > 0 && (
        <>
          <OptionBar>
            <SegmentedControl
              label="Order"
              options={ORDERS}
              value={order}
              onChange={setOrder}
            />
          </OptionBar>
          <CheckList title="Photos without a location" checks={checks} />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => void saveKmz()}
              disabled={!places.length || Boolean(busy)}
            >
              <Download aria-hidden="true" />
              KMZ with photos
            </Button>
            <SavePlaces
              places={places}
              rows={rows}
              name="site-photos"
              formats={["kml", "csv", "xlsx"]}
            />
          </div>
          {shapes.length > 0 && (
            <ShapeDrawing
              shapes={shapes}
              label={`Drawing of ${shapes.length} photo locations`}
            />
          )}
          <DataGrid
            headers={rows[0]}
            rows={rows.slice(1)}
            height={360}
            caption="Photo locations"
          />
        </>
      )}
    </div>
  );
};

export default GeotaggedPhotosToKml;
