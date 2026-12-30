"use client";

import { useId, useState } from "react";

import { ResultEmpty } from "@/components/tool/calculator";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { TextField } from "@/components/ui/text-field";
import { numberLocale } from "@/lib/money";
import { useNow } from "@/tools/developer/_kit/use-now";

import { formatLongDay, yearOf } from "../_kit/calendar";
import { useHash } from "../_kit/use-hash";
import { useLocalZone, ZonePicker } from "../_kit/zone-picker";
import { clockText, placeName, wallAt } from "../_kit/zones";
import { fromWallTime } from "../unix-timestamp-converter/logic";
import {
  LONGEST_NAME,
  PREFIX,
  readEvent,
  splitSeconds,
  writeEvent,
  type EventPlan,
} from "./logic";

const UNITS = ["days", "hours", "minutes", "seconds"] as const;

/** Counts down to a date and time, with a link that carries the event. */
const EventCountdown = () => {
  const timeId = useId();
  const now = useNow();
  const local = useLocalZone();
  const hash = useHash(PREFIX);
  const [edited, setEdited] = useState<EventPlan>();
  const here = now ? wallAt(now * 1000, local) : undefined;

  // The next New Year stands in until there is an event.
  const plan: EventPlan = edited ??
    readEvent(hash) ?? {
      name: "New Year",
      date: here ? `${yearOf(here.day) + 1}-01-01` : "",
      time: "00:00",
      zone: local,
    };
  /** Changes part of the event. */
  const change = (patch: Partial<EventPlan>) =>
    setEdited({ ...plan, ...patch });

  const moment =
    now && plan.date && plan.time
      ? fromWallTime(plan.date, plan.time, plan.zone)
      : undefined;
  const seconds = moment ? Math.round(moment.ms / 1000) - now : 0;
  const parts = splitSeconds(Math.abs(seconds));
  const past = seconds < 0;
  const mine = moment && wallAt(moment.ms, local);
  const name = plan.name.trim() || "Your event";

  return (
    <div className="space-y-5">
      {moment && mine ? (
        <section className="space-y-5 rounded-card border border-border-strong bg-surface-muted px-4 py-8 text-center">
          <p className="font-sans text-xl font-semibold break-words">
            {seconds === 0
              ? `${name} is now!`
              : past
                ? `${name} was`
                : `${name} in`}
          </p>
          <div
            role="timer"
            className="mx-auto grid max-w-lg grid-cols-4 gap-2 sm:gap-4"
          >
            {UNITS.map((unit) => (
              <div key={unit}>
                <p className="font-mono text-3xl font-semibold tabular-nums sm:text-6xl">
                  {unit === "days"
                    ? parts.days.toLocaleString(numberLocale())
                    : String(parts[unit]).padStart(2, "0")}
                </p>
                <p className="mt-1 text-xs text-muted sm:text-sm">
                  {parts[unit] === 1 ? unit.slice(0, -1) : unit}
                </p>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted">
            {`${past ? "ago, on " : ""}${formatLongDay(mine.day)}, ${clockText(mine.minutes, "12")}${plan.zone === local ? "" : " your time"}`}
          </p>
        </section>
      ) : (
        <ResultEmpty>Choose a date and a time</ResultEmpty>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Event"
          value={plan.name}
          maxLength={LONGEST_NAME}
          onChange={(next) => change({ name: next })}
        />
        <ZonePicker
          label="Time zone of the event"
          value={plan.zone}
          onChange={(zone) => change({ zone })}
        />
        <DateField
          label="Date"
          value={plan.date}
          onChange={(date) => change({ date })}
        />
        <Field id={timeId} label="Time">
          <Input
            id={timeId}
            type="time"
            value={plan.time}
            onChange={(event) =>
              change({ time: event.target.value.slice(0, 5) })
            }
            className="tabular-nums"
          />
        </Field>
      </div>
      {moment && (
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton
            value={`${window.location.origin}${window.location.pathname}#${writeEvent(plan)}`}
            label="Copy a link to this countdown"
          />
          <p className="text-xs text-muted">
            {`The link holds the event${plan.zone === local ? "" : `, set for ${placeName(plan.zone)}`}. Nothing is saved on this page.`}
          </p>
        </div>
      )}
    </div>
  );
};

export default EventCountdown;
