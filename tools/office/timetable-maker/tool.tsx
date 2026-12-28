"use client";

import { useMemo, useState } from "react";
import { Eraser, Plus, WandSparkles, X } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { Pair, Section } from "@/tools/business/_documents/fields";
import { WEEKDAYS } from "@/tools/time/_kit/calendar";

import { CellInput } from "../_kit/cell";
import { colorOf } from "../_kit/draw";
import { SHEET_PAPER_OPTIONS, type SheetPaper } from "../_kit/sheet";
import { measureSheet, SheetOutput } from "../_kit/sheet-output";
import { useWork } from "../_kit/use-work";
import { freeId } from "../_kit/work";
import { WorkBar } from "../_kit/work-bar";
import {
  addPeriod,
  buildPeriods,
  cellKey,
  checkTimetable,
  countLessons,
  drawTimetable,
  exampleTimetable,
  fillTimetable,
  MOST_PERIODS,
  MOST_SUBJECTS,
  removeSubject,
  replacePeriods,
  restoreTimetable,
  type Period,
  type Subject,
} from "./logic";

/** Weekdays in the order of the week, Monday first. */
const DAYS = [1, 2, 3, 4, 5, 6, 0];

/** Offers whole numbers as options. */
const numbers = (from: number, to: number, step: number, unit = "") =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => ({
    value: String(from + index * step),
    label: `${from + index * step}${unit}`,
  }));

/** Builds the times of a day from a few answers. */
const TimesForm = ({ onBuild }: { onBuild: (periods: Period[]) => void }) => {
  const [start, setStart] = useState("08:00");
  const [count, setCount] = useState("6");
  const [length, setLength] = useState("40");
  const [after, setAfter] = useState("3");
  const [pause, setPause] = useState("20");
  return (
    <div className="space-y-3 rounded-lg bg-surface-muted/60 p-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="space-y-1.5 text-sm font-medium">
          <span className="block">Day starts at</span>
          <CellInput
            type="time"
            label="Day starts at"
            className="h-10 w-full font-normal"
            value={start}
            onText={setStart}
          />
        </label>
        <SelectField
          label="Lessons"
          value={count}
          onChange={setCount}
          options={numbers(1, 12, 1)}
        />
        <SelectField
          label="Length"
          value={length}
          onChange={setLength}
          options={numbers(20, 180, 5, " min")}
        />
        <SelectField
          label="Break after"
          value={after}
          onChange={setAfter}
          options={[
            { value: "0", label: "No break" },
            ...numbers(1, 11, 1).map(({ value }) => ({
              value,
              label: `Lesson ${value}`,
            })),
          ]}
        />
        <SelectField
          label="Break length"
          value={pause}
          onChange={setPause}
          options={numbers(5, 90, 5, " min")}
        />
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          onBuild(
            buildPeriods({
              start,
              count: Number(count),
              length: Number(length),
              breaks: [
                { after: Number(after), length: Number(pause), name: "Break" },
              ],
            }),
          )
        }
      >
        Work out the times
      </Button>
    </div>
  );
};

/** Makes class timetables and study plans that print on one page. */
const TimetableMaker = () => {
  const work = useWork("timetable-maker", exampleTimetable, restoreTimetable);
  const { work: table, change, replace } = work;
  const [picked, setPicked] = useState("1");
  // Falls back to the eraser when the chosen subject was removed.
  const brush = table.subjects.some(({ id }) => id === picked) ? picked : "";
  const drawing = useMemo(
    () => (work.ready ? drawTimetable(table, measureSheet) : undefined),
    [work.ready, table],
  );
  const checks = useMemo(() => checkTimetable(table), [table]);
  const counts = useMemo(() => countLessons(table), [table]);

  /** Changes one period. */
  const changePeriod = (id: string, patch: Partial<Period>) =>
    change({
      periods: table.periods.map((period) =>
        period.id === id ? { ...period, ...patch } : period,
      ),
    });
  /** Changes one subject. */
  const changeSubject = (id: string, patch: Partial<Subject>) =>
    change({
      subjects: table.subjects.map((subject) =>
        subject.id === id ? { ...subject, ...patch } : subject,
      ),
    });
  /** Puts the chosen subject into a lesson, or clears it if it is there already. */
  const paint = (key: string) => {
    const cells = { ...table.cells };
    if (!brush || cells[key] === brush) delete cells[key];
    else cells[key] = brush;
    change({ cells });
  };

  return (
    <div className="space-y-6">
      <WorkBar work={work} />
      <Pair>
        <TextField
          label="Title"
          value={table.title}
          maxLength={200}
          onChange={(title) => change({ title })}
        />
        <TextField
          label="Year or term"
          hint="Stands at the top right"
          value={table.note}
          maxLength={200}
          onChange={(note) => change({ note })}
        />
      </Pair>

      <Section title="Subjects" open>
        <ul className="space-y-2">
          {table.subjects.map((subject) => (
            <li
              key={subject.id}
              className="grid grid-cols-[1fr_4rem_auto] items-center gap-2 border-b border-border pb-2 sm:grid-cols-[1fr_1fr_4rem_auto] sm:border-0 sm:pb-0"
            >
              <CellInput
                label="Subject"
                placeholder="Subject"
                value={subject.name}
                maxLength={80}
                onText={(name) => changeSubject(subject.id, { name })}
              />
              <CellInput
                label={`Teacher or room for ${subject.name}`}
                className="order-last col-span-3 sm:order-none sm:col-span-1"
                placeholder="Teacher or room"
                value={subject.note}
                maxLength={80}
                onText={(note) => changeSubject(subject.id, { note })}
              />
              <CellInput
                label={`Lessons a week for ${subject.name}`}
                placeholder="A week"
                inputMode="numeric"
                value={subject.need || ""}
                onText={(need) =>
                  changeSubject(subject.id, {
                    need: Math.min(99, Number(need.replace(/\D/g, ""))),
                  })
                }
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${subject.name || "subject"}`}
                onClick={() => replace(removeSubject(table, subject.id))}
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">
          The number is how many lessons a week a subject needs. Leave it empty
          if it doesn’t matter.
        </p>
        <Button
          variant="secondary"
          size="sm"
          disabled={table.subjects.length >= MOST_SUBJECTS}
          onClick={() => {
            const id = freeId(table.subjects);
            change({
              subjects: [
                ...table.subjects,
                {
                  id,
                  name: "",
                  note: "",
                  need: 0,
                  color: table.subjects.length,
                },
              ],
            });
            setPicked(id);
          }}
        >
          <Plus aria-hidden="true" />
          Add subject
        </Button>
      </Section>

      <Section title="Days and times">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {DAYS.map((day) => (
            <Checkbox
              key={day}
              label={WEEKDAYS[day]}
              checked={table.days.includes(day)}
              // One day has to stay.
              disabled={table.days.length === 1 && table.days.includes(day)}
              onChange={(event) =>
                change({
                  days: DAYS.filter((one) =>
                    one === day
                      ? event.target.checked
                      : table.days.includes(one),
                  ),
                })
              }
            />
          ))}
        </div>
        <TimesForm
          onBuild={(periods) => replace(replacePeriods(table, periods))}
        />
        <ul className="space-y-2">
          {table.periods.map((period) => (
            <li
              key={period.id}
              className="flex flex-wrap items-center gap-2 border-b border-border pb-2 last:border-0"
            >
              <CellInput
                label="Name of the lesson or break"
                className="w-24 flex-1"
                value={period.name}
                maxLength={40}
                onText={(name) => changePeriod(period.id, { name })}
              />
              <CellInput
                type="time"
                label={`Start of ${period.name}`}
                className="w-28"
                value={period.start}
                onText={(start) => changePeriod(period.id, { start })}
              />
              <CellInput
                type="time"
                label={`End of ${period.name}`}
                className="w-28"
                value={period.end}
                onText={(end) => changePeriod(period.id, { end })}
              />
              <Checkbox
                label="Break"
                checked={period.isBreak}
                onChange={(event) =>
                  changePeriod(period.id, { isBreak: event.target.checked })
                }
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${period.name || "this entry"}`}
                onClick={() =>
                  change({
                    periods: table.periods.filter(({ id }) => id !== period.id),
                  })
                }
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {[false, true].map((isBreak) => (
            <Button
              key={String(isBreak)}
              variant="secondary"
              size="sm"
              disabled={table.periods.length >= MOST_PERIODS}
              onClick={() => replace(addPeriod(table, isBreak))}
            >
              <Plus aria-hidden="true" />
              {isBreak ? "Add break" : "Add lesson"}
            </Button>
          ))}
        </div>
      </Section>

      <section aria-label="Lessons" className="space-y-3">
        <p className="text-sm text-muted">
          Choose a subject, then click the lessons where it belongs.
        </p>
        <div
          role="group"
          aria-label="Subject to place"
          className="flex flex-wrap gap-2"
        >
          {table.subjects.map(({ id, name, need, color }) => (
            <button
              key={id}
              type="button"
              aria-pressed={brush === id}
              onClick={() => setPicked(id)}
              style={{
                backgroundColor: colorOf(color).fill,
                color: colorOf(color).ink,
              }}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-sm font-medium",
                brush === id &&
                  "ring-2 ring-ring ring-offset-2 ring-offset-background",
              )}
            >
              {name || "No name"}{" "}
              <span className="font-normal tabular-nums">
                {counts.get(id) ?? 0}
                {need > 0 && `/${need}`}
              </span>
            </button>
          ))}
          <Button
            variant="secondary"
            size="sm"
            aria-pressed={!brush}
            className={cn(!brush && "ring-2 ring-ring")}
            onClick={() => setPicked("")}
          >
            <Eraser aria-hidden="true" />
            Eraser
          </Button>
        </div>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[40rem] table-fixed border-collapse text-sm">
            <thead>
              <tr className="bg-surface-muted">
                <th
                  scope="col"
                  className="w-24 px-2 py-2 text-left font-medium"
                >
                  Time
                </th>
                {table.days.map((day) => (
                  <th key={day} scope="col" className="px-1 py-2 font-medium">
                    {WEEKDAYS[day].slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.periods.map((period) => (
                <tr key={period.id} className="border-t border-border">
                  <th
                    scope="row"
                    className="px-2 py-1.5 text-left align-middle font-medium"
                  >
                    {!period.isBreak && period.name}
                    <span className="block text-xs font-normal text-muted tabular-nums">
                      {period.start}
                    </span>
                  </th>
                  {period.isBreak ? (
                    <td
                      colSpan={table.days.length}
                      className="bg-surface-muted/60 text-center text-xs text-muted"
                    >
                      {period.name || "Break"}
                    </td>
                  ) : (
                    table.days.map((day) => {
                      const key = cellKey(day, period.id);
                      const subject = table.subjects.find(
                        ({ id }) => id === table.cells[key],
                      );
                      return (
                        <td key={day} className="p-0.5">
                          <button
                            type="button"
                            onClick={() => paint(key)}
                            aria-label={`${WEEKDAYS[day]}, lesson ${period.name}: ${subject?.name ?? "free"}`}
                            style={
                              subject && {
                                backgroundColor: colorOf(subject.color).fill,
                                color: colorOf(subject.color).ink,
                              }
                            }
                            className={cn(
                              "h-11 w-full truncate rounded px-1 text-xs font-medium",
                              !subject &&
                                "border border-dashed border-border-strong hover:bg-surface-muted",
                            )}
                          >
                            {subject?.name}
                          </button>
                        </td>
                      );
                    })
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => replace(fillTimetable(table))}
          >
            <WandSparkles aria-hidden="true" />
            Fill the free lessons
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => change({ cells: {} })}
          >
            <Eraser aria-hidden="true" />
            Clear all lessons
          </Button>
        </div>
      </section>

      <CheckList checks={checks} />
      <SelectField
        label="Paper"
        value={table.paper}
        onChange={(paper) => change({ paper: paper as SheetPaper })}
        options={SHEET_PAPER_OPTIONS}
        className="w-40"
      />
      {drawing && (
        <SheetOutput
          sheets={[drawing]}
          names={[""]}
          alt={`Timetable ${table.title}`.trim()}
          filename="timetable"
        />
      )}
    </div>
  );
};

export default TimetableMaker;
