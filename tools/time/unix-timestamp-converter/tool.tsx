"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { useNow } from "@/tools/developer/_kit/use-now";
import { ValueList } from "@/tools/developer/_kit/value-list";

import {
  describeDistance,
  fromWallTime,
  readMoment,
  toIsoInZone,
  toMilliseconds,
  toTimestamp,
  UNITS,
  type Moment,
  type Unit,
} from "./logic";

const UNIT_OPTIONS = [
  { value: "auto", label: "Detect the unit" },
  { value: "s", label: "Seconds" },
  { value: "ms", label: "Milliseconds" },
  { value: "us", label: "Microseconds" },
  { value: "ns", label: "Nanoseconds" },
] as const satisfies readonly { value: Unit | "auto"; label: string }[];

const NOTES = {
  skipped:
    "Clocks were put forward over this time, so it never happened in this zone. The result is the moment just as far after the change.",
  twice:
    "Clocks were put back, so this time happened twice in this zone. The result is the first one.",
};

/** Native list of every time zone the browser knows. */
const ZoneSelect = ({
  id,
  zone,
  onChange,
}: {
  id: string;
  zone: string;
  onChange: (zone: string) => void;
}) => {
  const zones = useMemo(
    () => [...new Set(["UTC", zone, ...Intl.supportedValuesOf("timeZone")])],
    [zone],
  );
  return (
    <Field id={id} label="Time zone">
      <Select
        id={id}
        value={zone}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full"
      >
        {zones.map((name) => (
          <option key={name} value={name}>
            {name.replaceAll("_", " ")}
          </option>
        ))}
      </Select>
    </Field>
  );
};

/** Shows the current timestamp, ticking every second. */
const CurrentTime = ({ onUse }: { onUse: (value: string) => void }) => {
  const now = useNow();
  const value = String(now);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-muted/40 px-4 py-3">
      <p className="text-sm text-muted">Current Unix time</p>
      <p className="font-mono text-xl font-semibold tabular-nums">{value}</p>
      <div className="ml-auto flex gap-2">
        <CopyButton value={value} />
        <Button variant="secondary" size="sm" onClick={() => onUse(value)}>
          Use now
        </Button>
      </div>
    </div>
  );
};

/** Lists one moment in every useful form. */
const MomentDetails = ({ moment, zone }: { moment: Moment; zone: string }) => {
  const now = useNow();
  const ms = toMilliseconds(moment);
  const date = new Date(ms);
  return (
    <ValueList
      items={[
        {
          label: "Date and time",
          value: date.toLocaleString(undefined, {
            timeZone: zone,
            dateStyle: "full",
            timeStyle: "long",
          }),
        },
        { label: "From now", value: describeDistance(ms, now * 1000) },
        { label: "ISO 8601, UTC", value: toIsoInZone(ms, "UTC") },
        ...(zone === "UTC"
          ? []
          : [
              {
                label: "ISO 8601, this zone",
                value: toIsoInZone(ms, zone),
              },
            ]),
        { label: "HTTP date", value: date.toUTCString() },
        ...(["s", "ms", "us", "ns"] as const).map((unit) => ({
          label: `Unix ${UNITS[unit].name}`,
          value: toTimestamp(moment, unit),
        })),
      ]}
    />
  );
};

/** The converter itself, drawn once the visitor's time zone is known. */
const Converter = () => {
  const [zone, setZone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  );
  const [input, setInput] = useState("");
  const [unit, setUnit] = useState<Unit | "auto">("auto");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("00:00");

  const result = useMemo(
    () => Boolean(input.trim()) && readMoment(input, unit),
    [input, unit],
  );
  const wall = useMemo(
    () => fromWallTime(date, time, zone),
    [date, time, zone],
  );

  return (
    <div className="space-y-6">
      <CurrentTime onUse={setInput} />

      <section className="space-y-4" aria-labelledby="to-date">
        <h3 id="to-date" className="font-display text-lg font-semibold">
          Timestamp to date
        </h3>
        <div className="grid items-start gap-4 sm:grid-cols-[2fr_1fr_1fr]">
          <TextField
            label="Timestamp or date"
            value={input}
            onChange={setInput}
            placeholder="1700000000 or 2026-01-31T10:30:00Z"
            spellCheck={false}
            autoCapitalize="off"
            error={result && !result.ok ? result.error : undefined}
            hint={
              result &&
              result.ok &&
              result.value.unit &&
              `Read as ${UNITS[result.value.unit].name}.`
            }
          />
          <Field id="unit" label="Unit">
            <Select
              id="unit"
              value={unit}
              onChange={(event) => setUnit(event.target.value as Unit | "auto")}
              className="h-10 w-full"
            >
              {UNIT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <ZoneSelect id="zone-to" zone={zone} onChange={setZone} />
        </div>
        {result && result.ok && (
          <MomentDetails moment={result.value} zone={zone} />
        )}
      </section>

      <section
        className="space-y-4 border-t border-border pt-5"
        aria-labelledby="to-timestamp"
      >
        <h3 id="to-timestamp" className="font-display text-lg font-semibold">
          Date to timestamp
        </h3>
        <div className="grid items-start gap-4 sm:grid-cols-3">
          <DateField label="Date" value={date} onChange={setDate} />
          <Field id="time" label="Time">
            <Input
              id="time"
              type="time"
              step={1}
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="tabular-nums"
            />
          </Field>
          <ZoneSelect id="zone-from" zone={zone} onChange={setZone} />
        </div>
        {wall && (
          <>
            {wall.note && (
              <p className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
                {NOTES[wall.note]}
              </p>
            )}
            <ValueList
              items={[
                { label: "Unix seconds", value: String(wall.ms / 1000) },
                { label: "Unix milliseconds", value: String(wall.ms) },
                { label: "ISO 8601, UTC", value: toIsoInZone(wall.ms, "UTC") },
              ]}
            />
          </>
        )}
      </section>
    </div>
  );
};

/** Unix timestamp converter in both directions, with any unit and time zone. */
const UnixTimestampConverter = () => {
  const hydrated = useHydrated();
  // Times depend on the visitor's zone, so the server only holds the space.
  return hydrated ? <Converter /> : <div className="min-h-120" />;
};

export default UnixTimestampConverter;
