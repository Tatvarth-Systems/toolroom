"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataGrid } from "@/tools/data/_table/data-grid";

import { PlaceInput } from "../_kit/place-input";
import { joinPoints } from "../_kit/read-places";
import { FORMATS, makeFile, type Format } from "../_kit/save-places";
import { ShapeDrawing, type DrawnShape } from "../_kit/shape-drawing";
import { usePlaces } from "../_kit/use-places";
import { writeRows } from "../_kit/write-places";
import { lossNote } from "./logic";

/** KML converter: opens KML, KMZ, GPX, GeoJSON, CSV and Excel files and saves them as any of the others. */
const KmlConverter = () => {
  const state = usePlaces();
  const [format, setFormat] = useState<Format>("xlsx");
  const [join, setJoin] = useState(false);
  const [error, setError] = useState("");
  const { places: opened, name } = state;
  const points = opened.filter(({ kind }) => kind === "point").length;
  const isJoined = join && points > 1;
  const places = useMemo(
    () => (isJoined ? joinPoints(opened) : opened),
    [opened, isJoined],
  );
  const rows = useMemo(() => writeRows(places), [places]);
  const shapes = useMemo(
    (): DrawnShape[] =>
      places.map(({ kind, parts, name: label }) => ({
        kind,
        parts,
        label,
        strong: true,
      })),
    [places],
  );
  const { label, type } = FORMATS.find(({ value }) => value === format)!;

  /** Makes the file and saves it. */
  const save = async () => {
    setError("");
    try {
      const title = name || "places";
      downloadBlob(
        new Blob([(await makeFile(places, format, title)) as BlobPart], {
          type,
        }),
        `${title}.${format}`,
      );
    } catch {
      setError("The file couldn't be made. Reload the page and try again.");
    }
  };

  return (
    <div className="space-y-5">
      <PlaceInput state={state} />
      {places.length > 0 && (
        <>
          <OptionBar>
            <SegmentedControl
              label="Save as"
              options={FORMATS}
              value={format}
              onChange={setFormat}
              className="flex-wrap"
            />
            <Checkbox
              label="Join the points into one line"
              checked={isJoined}
              disabled={points < 2}
              onChange={(event) => setJoin(event.target.checked)}
            />
          </OptionBar>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => void save()}>
              <Download aria-hidden="true" />
              Download {label}
            </Button>
            <p className="min-w-0 flex-1 text-sm text-muted">
              {lossNote(places, format)}
            </p>
          </div>
          {error && <StatusLine error={error} />}
          <ShapeDrawing
            shapes={shapes}
            label={`Drawing of the ${places.length} places in the file`}
          />
          <DataGrid
            headers={rows[0]}
            rows={rows.slice(1)}
            height={320}
            caption="Coordinates in the file"
          />
        </>
      )}
    </div>
  );
};

export default KmlConverter;
