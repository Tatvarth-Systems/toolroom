"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { writeCsv } from "@/tools/data/_table/csv";
import { createZip } from "@/tools/data/_table/zip";

import type { Place } from "./places";
import { loadPlaceFiles } from "./use-places";
import { writeGeoJson, writeGpx, writeKml, writeRows } from "./write-places";

export const FORMATS = [
  { value: "kml", label: "KML", type: "application/vnd.google-earth.kml+xml" },
  { value: "kmz", label: "KMZ", type: "application/vnd.google-earth.kmz" },
  { value: "gpx", label: "GPX", type: "application/gpx+xml" },
  { value: "geojson", label: "GeoJSON", type: "application/geo+json" },
  { value: "csv", label: "CSV", type: "text/csv" },
  {
    value: "xlsx",
    label: "Excel",
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
] as const;

export type Format = (typeof FORMATS)[number]["value"];

/** Makes the content of a file. `rows` takes the place of the usual list of corners in sheets. */
export const makeFile = async (
  places: readonly Place[],
  format: Format,
  title: string,
  rows: readonly (readonly string[])[] = writeRows(places),
): Promise<string | Uint8Array> => {
  if (format === "kml") return writeKml(places, title);
  if (format === "kmz")
    return createZip([{ name: "doc.kml", data: writeKml(places, title) }]);
  if (format === "gpx") return writeGpx(places);
  if (format === "geojson") return writeGeoJson(places);
  if (format === "csv")
    return writeCsv(rows, { bom: true, guardFormulas: true });
  return (await loadPlaceFiles()).writeWorkbook(writeCsv(rows));
};

/** Buttons that save places in one or more formats. */
export const SavePlaces = ({
  places,
  name,
  formats,
  rows,
}: {
  places: readonly Place[];
  /** File name without its ending. */
  name: string;
  formats: readonly Format[];
  rows?: readonly (readonly string[])[];
}) => {
  const [failed, setFailed] = useState(false);

  /** Makes a file and saves it. */
  const save = async (format: Format) => {
    setFailed(false);
    try {
      const content = await makeFile(places, format, name, rows);
      downloadBlob(
        new Blob([content as BlobPart], {
          type: FORMATS.find(({ value }) => value === format)!.type,
        }),
        `${name}.${format}`,
      );
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {FORMATS.filter(({ value }) => formats.includes(value)).map(
          ({ value, label }) => (
            <Button
              key={value}
              variant="secondary"
              size="sm"
              disabled={!places.length}
              onClick={() => void save(value)}
            >
              <Download aria-hidden="true" />
              {label}
            </Button>
          ),
        )}
      </div>
      {failed && (
        <p role="status" className="text-sm text-danger">
          The file couldn&apos;t be made. Reload the page and try again.
        </p>
      )}
    </div>
  );
};
