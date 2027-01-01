"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toIsoDate } from "@/lib/dates";
import { useNow } from "@/tools/developer/_kit/use-now";

import { formatLongDay } from "../_kit/calendar";
import {
  ClockStylePicker,
  useLocalZone,
  ZonePicker,
} from "../_kit/zone-picker";
import {
  clockText,
  dayShift,
  gapFrom,
  offsetText,
  placeName,
  wallAt,
  type ClockStyle,
} from "../_kit/zones";
import { convertTime } from "./logic";

const MOST = 8;
const FIRST = [
  "America/New_York",
  "Europe/London",
  "America/Los_Angeles",
  "Asia/Kolkata",
];

/** Converts a date and time between time zones. */
const TimeZoneConverter = () => {
  const id = useId();
  const local = useLocalZone();
  const now = useNow();
  const [chosen, setChosen] = useState<string>();
  const [picked, setPicked] = useState<string[]>();
  const [typed, setTyped] = useState<{ date: string; time: string }>();
  const [style, setStyle] = useState<ClockStyle>("12");
  const from = chosen ?? local;
  const targets = (picked ?? FIRST).filter((zone) => zone !== from);

  // Until a time is typed, the fields follow the clock in the first zone.
  const live = now ? wallAt(now * 1000, from) : undefined;
  const { date, time } = typed ?? {
    date: live ? toIsoDate(live.day) : "",
    time: live ? clockText(live.minutes, "24") : "",
  };
  const answer =
    date && time ? convertTime(date, time, from, targets) : undefined;
  /** Writes a clock reading with its date. */
  const reading = (wall: { day: number; minutes: number }): string =>
    `${clockText(wall.minutes, style)}, ${formatLongDay(wall.day)}`;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <ZonePicker label="From" value={from} onChange={setChosen} />
        <DateField
          label="Date"
          value={date}
          onChange={(next) => setTyped({ date: next, time })}
        />
        <Field id={id} label="Time">
          <Input
            id={id}
            type="time"
            value={time}
            onChange={(event) =>
              setTyped({ date, time: event.target.value.slice(0, 5) })
            }
            className="tabular-nums"
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ClockStylePicker value={style} onChange={setStyle} />
        <div className="flex flex-wrap gap-2">
          {targets.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // The time stays the same moment, now read in the other zone.
                if (answer) {
                  const [first] = answer.to;
                  setTyped({
                    date: toIsoDate(first.day),
                    time: clockText(first.minutes, "24"),
                  });
                }
                setPicked([from, ...targets.slice(1)]);
                setChosen(targets[0]);
              }}
            >
              Swap with first
            </Button>
          )}
          {typed && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTyped(undefined)}
            >
              Use the time now
            </Button>
          )}
        </div>
      </div>
      {answer?.note && (
        <p role="status" className="text-sm text-muted">
          {answer.note === "skipped"
            ? "Clocks jump forward over this time, so it doesn't exist on that day. It is read as the same number of minutes after the change."
            : "Clocks go back on this day, so this time happens twice. The first one is used."}
        </p>
      )}
      {answer ? (
        <ul className="divide-y divide-border rounded-card border border-border-strong bg-surface-muted">
          {targets.map((zone, index) => {
            const wall = answer.to[index];
            const shift = dayShift(wall.day, answer.from.day);
            return (
              <li
                key={zone}
                className="flex items-center justify-between gap-3 py-3 pr-2 pl-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{placeName(zone)}</p>
                  <p className="text-xs text-muted">
                    {`${offsetText(wall.offset)}, ${gapFrom(wall.offset, answer.from.offset)}`}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <div className="text-right">
                    <p className="text-xl font-semibold whitespace-nowrap tabular-nums">
                      {clockText(wall.minutes, style)}
                    </p>
                    <p className="text-xs text-muted">
                      {formatLongDay(wall.day)}
                      {shift && (
                        <span className="font-medium text-foreground">
                          {`, ${shift}`}
                        </span>
                      )}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${placeName(zone)}`}
                    onClick={() =>
                      setPicked(targets.filter((other) => other !== zone))
                    }
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
              </li>
            );
          })}
          {targets.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-muted">
              Add a place below
            </li>
          )}
        </ul>
      ) : (
        <ResultEmpty>Choose a date and a time</ResultEmpty>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full sm:w-72">
          {targets.length < MOST && (
            <ZonePicker
              label="Add a place"
              value=""
              placeholder="Choose"
              onChange={(zone) => {
                if (zone && zone !== from && !targets.includes(zone))
                  setPicked([...targets, zone]);
              }}
            />
          )}
        </div>
        {answer && targets.length > 0 && (
          <CopyButton
            value={[
              `${placeName(from)}: ${reading(answer.from)}`,
              ...targets.map(
                (zone, index) =>
                  `${placeName(zone)}: ${reading(answer.to[index])}`,
              ),
            ].join("\n")}
            label="Copy all times"
          />
        )}
      </div>
    </div>
  );
};

export default TimeZoneConverter;
