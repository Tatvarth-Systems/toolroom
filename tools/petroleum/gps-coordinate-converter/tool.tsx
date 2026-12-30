"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import { CheckList } from "@/components/tool/check-list";
import { FigureActions } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber } from "@/lib/money";
import { PickRow } from "@/tools/chemistry/_kit/pick-row";
import { DataGrid } from "@/tools/data/_table/data-grid";

import type { Order } from "../_kit/coordinates";
import { MapLink } from "../_kit/map-link";
import { SavePlaces } from "../_kit/save-places";
import { allForms, linePlaces, readLines, resultRows } from "./logic";

const ORDERS = [
  { value: "latitude", label: "Latitude first (usual)" },
  { value: "longitude", label: "Longitude first (KML, GeoJSON)" },
] as const;

const PICKS = [
  { label: "Decimal", value: "28.613900, 77.209000" },
  { label: "Degrees, minutes, seconds", value: "28°36'50.0\"N 77°12'32.4\"E" },
  { label: "UTM", value: "43R 715980 3167205" },
];

/** GPS coordinate converter: decimal degrees, minutes and seconds, and UTM, for one point or a list. */
const GpsCoordinateConverter = () => {
  const id = useId();
  const [typed, setTyped] = useState(PICKS[1].value);
  const [order, setOrder] = useState<Order>("latitude");
  const text = useDeferredValue(typed);
  const lines = useMemo(() => readLines(text, order), [text, order]);
  const rows = useMemo(() => resultRows(lines), [lines]);
  const places = useMemo(() => linePlaces(lines), [lines]);
  const single = lines.length === 1 ? lines[0] : undefined;
  const forms = single?.position && allForms(single.position);
  const failed = lines.filter(({ error }) => error);

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <Field
              id={id}
              label="Coordinates, or a Google Maps link"
              hint="One point on each line, in any form. The form is recognised for each line."
              error={single?.error}
            >
              <Textarea
                id={id}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                placeholder="28.613900, 77.209000"
                spellCheck={false}
                autoCapitalize="off"
                aria-invalid={Boolean(single?.error)}
                aria-describedby={`${id}-message`}
                className="font-mono text-[13px]"
              />
            </Field>
            <PickRow label="Try an example" picks={PICKS} onPick={setTyped} />
            <SelectField
              label="Numbers without N, S, E or W"
              value={order}
              onChange={(value) => setOrder(value as Order)}
              options={ORDERS}
              className="max-w-xs"
            />
            <FigureActions onClear={() => setTyped("")} />
          </>
        }
        results={
          single?.position && forms ? (
            <>
              <ResultHero
                label="Decimal degrees"
                value={forms.decimal}
                note={`Read as ${single.form === "UTM" ? "UTM" : single.form?.toLowerCase()}`}
              />
              <CopyButton value={forms.decimal} label="Copy decimal" />
              <dl className="divide-y divide-border text-sm">
                {[
                  ["Degrees, minutes, seconds", forms.dms],
                  ["Degrees, decimal minutes", forms.ddm],
                  ["UTM (zone, easting, northing)", forms.utm],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <div className="min-w-0">
                      <dt className="text-muted">{label}</dt>
                      <dd className="font-medium break-words tabular-nums">
                        {value || "Not used this close to a pole"}
                      </dd>
                    </div>
                    <CopyButton value={value} variant="ghost" />
                  </div>
                ))}
              </dl>
              {single.note && (
                <CheckList checks={[{ level: "advice", text: single.note }]} />
              )}
              <MapLink position={single.position} />
            </>
          ) : lines.length > 1 ? (
            <>
              <ResultHero
                label="Points converted"
                value={`${formatNumber(places.length)} of ${formatNumber(lines.length)}`}
                tone={failed.length ? "bad" : "default"}
              />
              <CheckList
                checks={failed.slice(0, 5).map(({ line, error }) => ({
                  level: "missing",
                  text: `Line ${line}: ${error}.`,
                }))}
              />
              <SavePlaces
                places={places}
                rows={rows}
                name="coordinates"
                formats={["csv", "xlsx", "kml", "gpx"]}
              />
            </>
          ) : (
            <ResultEmpty>
              {single ? "This can't be read yet" : "Enter coordinates"}
            </ResultEmpty>
          )
        }
      />
      {lines.length > 1 && (
        <DataGrid
          headers={rows[0]}
          rows={rows.slice(1)}
          height={360}
          caption="Converted coordinates"
        />
      )}
    </div>
  );
};

export default GpsCoordinateConverter;
