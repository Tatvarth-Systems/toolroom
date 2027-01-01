"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import {
  describeDistance,
  toIsoInZone,
  upToDateZone,
} from "@/tools/time/unix-timestamp-converter/logic";

import { NoteList } from "../_kit/note-list";
import { useNow } from "../_kit/use-now";
import { WholeNumberInput } from "../_kit/whole-number-input";
import { ZoneSelect } from "../_kit/zone-select";
import { describeCron, describeField, WEEKDAYS } from "./describe";
import { FIELDS, parseCron, type Cron, type FieldName } from "./parse";
import { nextRuns } from "./schedule";

const EXAMPLES = [
  ["*/5 * * * *", "Every 5 minutes"],
  ["0 * * * *", "Every hour"],
  ["0 9 * * 1-5", "Weekdays at 9:00"],
  ["0 0 * * 0", "Sundays at midnight"],
  ["0 0 1 * *", "Monthly, on the 1st"],
] as const;

const REPEATS = [
  { value: "minutes", label: "Every few minutes" },
  { value: "hours", label: "Every few hours" },
  { value: "days", label: "Every day" },
  { value: "weeks", label: "On weekdays you choose" },
  { value: "months", label: "Once a month" },
] as const;
type Repeat = (typeof REPEATS)[number]["value"];

/** Steps that divide an hour or a day evenly, so the gaps are all the same. */
const MINUTE_STEPS = ["1", "2", "3", "5", "10", "15", "20", "30"].map(
  (value) => ({ value, label: value }),
);
const HOUR_STEPS = ["1", "2", "3", "4", "6", "8", "12"].map((value) => ({
  value,
  label: value,
}));
/** Monday first; cron counts from Sunday. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** Form that writes a cron expression from ordinary choices. */
const Builder = ({ onBuild }: { onBuild: (expression: string) => void }) => {
  const [repeat, setRepeat] = useState<Repeat>("days");
  const [minutes, setMinutes] = useState("15");
  const [hours, setHours] = useState("6");
  const [time, setTime] = useState("09:00");
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [day, setDay] = useState(1);

  /** Writes the expression for a set of choices. */
  const build = () => {
    const [hour, minute] = time.split(":").map(Number);
    const at = `${minute} ${hour}`;
    if (repeat === "minutes")
      return minutes === "1" ? "* * * * *" : `*/${minutes} * * * *`;
    if (repeat === "hours")
      return hours === "1" ? "0 * * * *" : `0 */${hours} * * *`;
    if (repeat === "days") return `${at} * * *`;
    if (repeat === "months") return `${at} ${day} * *`;
    const chosen = [...weekdays].sort((a, b) => a - b).join(",");
    return `${at} * * ${chosen === "1,2,3,4,5" ? "1-5" : chosen}`;
  };
  const ready =
    (repeat !== "weeks" || weekdays.length > 0) &&
    (["minutes", "hours"].includes(repeat) || Boolean(time));

  return (
    <div className="space-y-3">
      <h3 className="font-display text-lg font-semibold">Build a schedule</h3>
      <OptionBar>
        <InlineSelect
          label="Run"
          value={repeat}
          options={REPEATS}
          onChange={setRepeat}
        />
        {repeat === "minutes" && (
          <InlineSelect
            label="Minutes"
            value={minutes}
            options={MINUTE_STEPS}
            onChange={setMinutes}
          />
        )}
        {repeat === "hours" && (
          <InlineSelect
            label="Hours"
            value={hours}
            options={HOUR_STEPS}
            onChange={setHours}
          />
        )}
        {repeat === "months" && (
          <WholeNumberInput
            label="Day"
            value={day}
            min={1}
            max={31}
            onChange={setDay}
          />
        )}
        {repeat === "weeks" && (
          <div
            role="group"
            aria-label="Weekdays"
            className="flex flex-wrap gap-1"
          >
            {WEEK.map((value) => (
              <Button
                key={value}
                size="sm"
                variant={weekdays.includes(value) ? "primary" : "secondary"}
                aria-pressed={weekdays.includes(value)}
                aria-label={WEEKDAYS[value]}
                onClick={() =>
                  setWeekdays((current) =>
                    current.includes(value)
                      ? current.filter((item) => item !== value)
                      : [...current, value],
                  )
                }
              >
                {WEEKDAYS[value].slice(0, 2)}
              </Button>
            ))}
          </div>
        )}
        {!["minutes", "hours"].includes(repeat) && (
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">At</span>
            <Input
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="h-9 w-32 tabular-nums"
            />
          </label>
        )}
        <Button
          size="sm"
          className="ml-auto"
          disabled={!ready}
          onClick={() => onBuild(build())}
        >
          Use this schedule
        </Button>
      </OptionBar>
      {repeat === "months" && day > 28 && (
        <p className="text-sm text-muted">
          Months without a day {day} are skipped.
        </p>
      )}
    </div>
  );
};

/** Table with what each field of the expression allows. */
const FieldTable = ({ cron }: { cron: Cron }) => (
  <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-5">
    {(Object.keys(FIELDS) as FieldName[])
      .filter((name) => name !== "second" || cron.hasSeconds)
      .map((name) => (
        <div key={name} className="bg-surface p-3 text-sm">
          <dt className="text-muted">{FIELDS[name].label}</dt>
          <dd>
            <span className="block font-mono text-base font-semibold break-all">
              {cron[name].raw}
            </span>
            {describeField(name, cron[name])}
          </dd>
        </div>
      ))}
  </dl>
);

/** The next times a schedule runs, in the chosen zone. */
const RunList = ({ cron, zone }: { cron: Cron; zone: string }) => {
  const now = useNow();
  // Recalculated once a minute, or each second for schedules with seconds.
  const from = cron.hasSeconds ? now : Math.floor(now / 60) * 60;
  const runs = useMemo(
    () => nextRuns(cron, from * 1000, zone, 10),
    [cron, from, zone],
  );
  if (!runs.length)
    return (
      <p className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
        This never runs. The day and month it asks for don&apos;t exist
        together, such as 31 February.
      </p>
    );
  return (
    <ol className="divide-y divide-border rounded-lg border border-border text-sm">
      {runs.map(({ ms, skipped }) => (
        <li
          key={ms}
          className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2"
        >
          <span className="font-medium tabular-nums">
            {new Date(ms).toLocaleString(undefined, {
              timeZone: upToDateZone(ms, zone),
              weekday: "short",
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              second: cron.hasSeconds ? "2-digit" : undefined,
            })}
          </span>
          <span className="text-muted">{describeDistance(ms, now * 1000)}</span>
          {skipped && <Badge tone="warning">Clocks change</Badge>}
          <span className="ml-auto font-mono text-xs text-muted">
            {toIsoInZone(ms, "UTC")}
          </span>
        </li>
      ))}
    </ol>
  );
};

/** The explainer itself, drawn once the visitor's time zone is known. */
const Explainer = () => {
  const [text, setText] = useState("0 9 * * 1-5");
  const [zone, setZone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  );
  const result = useMemo(
    () => (text.trim() ? parseCron(text) : undefined),
    [text],
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="grid items-start gap-4 sm:grid-cols-[2fr_1fr]">
          <TextField
            label="Cron expression"
            value={text}
            onChange={setText}
            placeholder="*/15 9-17 * * 1-5"
            hint="Minute, hour, day of the month, month, day of the week"
            error={result && !result.ok ? result.error : undefined}
            spellCheck={false}
            autoCapitalize="off"
          />
          <ZoneSelect id="cron-zone" zone={zone} onChange={setZone} />
        </div>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map(([expression, label]) => (
            <Button
              key={expression}
              variant="secondary"
              size="sm"
              onClick={() => setText(expression)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {result?.ok && (
        <>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <p
              role="status"
              className="min-w-0 font-display text-xl font-semibold sm:flex-1"
            >
              {describeCron(result.value)}
            </p>
            <CopyButton value={text.trim()} label="Copy expression" />
          </div>
          <NoteList notes={result.value.notes} />
          <FieldTable cron={result.value} />
          <section className="space-y-3" aria-labelledby="next-runs">
            <h3 id="next-runs" className="font-display text-lg font-semibold">
              Next runs
            </h3>
            <RunList cron={result.value} zone={zone} />
          </section>
        </>
      )}

      <div className="border-t border-border pt-5">
        <Builder onBuild={setText} />
      </div>
    </div>
  );
};

/** Cron explainer with plain words, the next runs in any time zone and a schedule builder. */
const CronExpressionParser = () => {
  const hydrated = useHydrated();
  // Run times depend on the visitor's clock and zone, so the server only holds the space.
  return hydrated ? <Explainer /> : <div className="min-h-160" />;
};

export default CronExpressionParser;
