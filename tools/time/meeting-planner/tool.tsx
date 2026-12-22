"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { SelectField } from "@/components/ui/select-field";
import { cn } from "@/lib/utils";

import { formatLongDay, weekdayOf, WEEKDAYS } from "../_kit/calendar";
import { useDateFromToday } from "../_kit/use-today";
import {
  ClockStylePicker,
  useLocalZone,
  ZonePicker,
} from "../_kit/zone-picker";
import {
  clockText,
  placeName,
  shortPlace,
  type ClockStyle,
} from "../_kit/zones";
import { bestSlot, planDay, type Fit } from "./logic";

const MOST = 6;
const FIRST = ["Asia/Kolkata", "Europe/London", "America/New_York"];
const LENGTHS = [
  { value: "30", label: "30 minutes" },
  { value: "60", label: "1 hour" },
  { value: "90", label: "1 hour 30 minutes" },
];
const HOURS = Array.from({ length: 25 }, (_, hour) => hour);

const FITS: Readonly<Record<Fit, { label: string; cell: string }>> = {
  work: { label: "Working hours", cell: "bg-success/20 text-foreground" },
  edge: { label: "Early or late", cell: "bg-accent/15 text-foreground" },
  rest: { label: "Night or weekend", cell: "text-muted" },
};

/** Lays the hours of a day side by side for several places, and suggests when to meet. */
const MeetingPlanner = () => {
  const local = useLocalZone();
  const date = useDateFromToday();
  const [picked, setPicked] = useState<string[]>();
  const [length, setLength] = useState("60");
  const [start, setStart] = useState("9");
  const [end, setEnd] = useState("18");
  const [style, setStyle] = useState<ClockStyle>("12");
  const [selected, setSelected] = useState<number>();
  const zones =
    picked ?? [local, ...FIRST.filter((zone) => zone !== local)].slice(0, 3);

  const slots =
    date.day === undefined
      ? []
      : planDay(date.value, zones, {
          start: Number(start) * 60,
          end: Number(end) * 60,
          length: Number(length),
        });
  const best = bestSlot(slots);
  const weekend = date.day !== undefined && weekdayOf(date.day) % 6 === 0;
  const slot = slots.find(({ ms }) => ms === selected) ?? best;
  const suits = slot?.cells.filter(({ fit }) => fit === "work").length ?? 0;
  /** Writes the start and finish of the meeting on a local clock. */
  const span = ({ minutes }: { minutes: number }): string =>
    `${clockText(minutes, style)} to ${clockText((minutes + Number(length)) % 1440, style)}`;
  const hourOptions = HOURS.map((hour) => ({
    value: String(hour),
    label: hour === 24 ? "Midnight" : clockText(hour * 60, style),
  }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DateField
          label={`Date in ${shortPlace(zones[0])}`}
          value={date.value}
          onChange={date.setValue}
        />
        <SelectField
          label="Length"
          value={length}
          onChange={setLength}
          options={LENGTHS}
        />
        <SelectField
          label="Working day starts"
          value={start}
          onChange={setStart}
          options={hourOptions.slice(0, Number(end))}
        />
        <SelectField
          label="Working day ends"
          value={end}
          onChange={setEnd}
          options={hourOptions.slice(Number(start) + 1)}
        />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Places</p>
        <ul className="flex flex-wrap gap-2">
          {zones.map((zone, index) => (
            <li
              key={zone}
              className="flex items-center rounded-md border border-border bg-surface-muted pl-3 text-sm"
            >
              {shortPlace(zone)}
              {index === 0 && (
                <span className="ml-1.5 text-xs text-muted">sets the date</span>
              )}
              {zones.length > 1 ? (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${placeName(zone)}`}
                  onClick={() =>
                    setPicked(zones.filter((other) => other !== zone))
                  }
                >
                  <X aria-hidden="true" />
                </Button>
              ) : (
                <span className="h-9 w-3" />
              )}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="w-full sm:w-72">
            {zones.length < MOST && (
              <ZonePicker
                label="Add a place"
                value=""
                placeholder="Choose"
                onChange={(zone) => {
                  if (zone && !zones.includes(zone))
                    setPicked([...zones, zone]);
                }}
              />
            )}
          </div>
          <ClockStylePicker value={style} onChange={setStyle} />
        </div>
      </div>
      {slot ? (
        <>
          <section
            role="status"
            className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
          >
            <p className="text-sm text-muted">
              {slot === best
                ? suits === zones.length
                  ? "Suggested time, in working hours for everyone"
                  : weekend
                    ? "This date is a weekend, so this is only the nearest fit"
                    : "Best compromise. No time suits everyone"
                : `Your choice, in working hours for ${suits} of ${zones.length}`}
            </p>
            <dl className="space-y-1.5">
              {zones.map((zone, index) => (
                <div
                  key={zone}
                  className="flex flex-wrap items-baseline justify-between gap-x-4"
                >
                  <dt className="text-sm font-medium">{shortPlace(zone)}</dt>
                  <dd className="text-sm tabular-nums">
                    <span className="font-semibold">
                      {span(slot.cells[index])}
                    </span>
                    {`, ${WEEKDAYS[weekdayOf(slot.cells[index].day)]}`}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              <CopyButton
                value={zones
                  .map(
                    (zone, index) =>
                      `${shortPlace(zone)}: ${span(slot.cells[index])}, ${formatLongDay(slot.cells[index].day)}`,
                  )
                  .join("\n")}
                label="Copy for the invite"
              />
              {slot !== best && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelected(undefined)}
                >
                  Back to the suggestion
                </Button>
              )}
            </div>
          </section>
          <section
            aria-label="Hour by hour"
            className="rounded-card border border-border bg-surface"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-dashed border-border-strong px-4 py-2.5 text-xs text-muted">
              <span>Pick a row to see it above.</span>
              {Object.entries(FITS).map(([fit, { label, cell }]) => (
                <span key={fit} className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-3 rounded-sm border border-border",
                      cell,
                    )}
                  />
                  {label}
                </span>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-[13px] whitespace-nowrap tabular-nums">
                <thead className="text-xs text-muted">
                  <tr>
                    {zones.map((zone) => (
                      <th
                        key={zone}
                        scope="col"
                        className="px-3 py-2 font-medium"
                      >
                        {shortPlace(zone)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {slots.map((row) => (
                    <tr
                      key={row.ms}
                      onClick={() => setSelected(row.ms)}
                      className={cn(
                        "cursor-pointer",
                        row === slot &&
                          "outline-2 -outline-offset-2 outline-accent",
                      )}
                    >
                      {row.cells.map((cell, index) => (
                        <td
                          key={zones[index]}
                          className={cn(
                            "border-t border-border px-3 py-1.5",
                            FITS[cell.fit].cell,
                          )}
                        >
                          {index === 0 ? (
                            <button
                              type="button"
                              aria-pressed={row === slot}
                              className="cursor-pointer font-medium"
                            >
                              {clockText(cell.minutes, style)}
                            </button>
                          ) : (
                            clockText(cell.minutes, style)
                          )}
                          {cell.day !== row.cells[0].day && (
                            <span className="ml-1 text-xs text-muted">
                              {WEEKDAYS[weekdayOf(cell.day)].slice(0, 3)}
                            </span>
                          )}
                          {index > 0 && (
                            <span className="sr-only">
                              {`, ${FITS[cell.fit].label}`}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <ResultEmpty>Choose a date</ResultEmpty>
      )}
    </div>
  );
};

export default MeetingPlanner;
