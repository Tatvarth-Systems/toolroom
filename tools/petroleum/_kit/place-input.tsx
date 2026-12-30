"use client";

import { Eraser, Sparkles } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { countKinds } from "./places";
import { SAMPLE_PLACES } from "./sample-places";
import type { PlacesState } from "./use-places";

const ACCEPT =
  ".kml,.kmz,.gpx,.geojson,.json,.csv,.tsv,.txt,.xlsx,.xls,.ods,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz,application/gpx+xml,application/geo+json";

/** Opens map files and sheets, and says what was found in them. */
export const PlaceInput = ({ state }: { state: PlacesState }) => (
  <div className="space-y-3">
    <FileDrop
      accept={ACCEPT}
      multiple
      onFiles={(files) => void state.open(files)}
      title="Drop a KML, KMZ, GPX, GeoJSON, CSV or Excel file"
      hint="Read on your device, never uploaded. Follow your organisation's rules for restricted routes and sites."
      className={state.places.length ? "py-5" : "py-10"}
    />
    <div className="flex flex-wrap items-center justify-between gap-2">
      <StatusLine
        error={state.error}
        success={
          state.busy
            ? "Reading the file"
            : state.places.length
              ? `Found ${countKinds(state.places)}`
              : undefined
        }
      />
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => state.show(SAMPLE_PLACES, "sample")}
        >
          <Sparkles aria-hidden="true" />
          Sample
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={state.clear}
          disabled={!state.places.length && !state.error}
        >
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
    </div>
    <CheckList
      title="About this file"
      checks={state.notes.map((text) => ({ level: "advice", text }))}
    />
  </div>
);
