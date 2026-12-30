"use client";

import { useMemo, useState } from "react";
import {
  CalendarPlus,
  CopyPlus,
  Download,
  Eraser,
  Plus,
  WandSparkles,
  X,
} from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import { hoursText } from "@/tools/calculators/timesheet-calculator/logic";
import { writeCsv } from "@/tools/data/_table/csv";

import { CellInput } from "../_kit/cell";
import { colorOf } from "../_kit/draw";
import { DrawingOutput, measureText } from "../_kit/drawing-output";
import { useWork } from "../_kit/use-work";
import { freeId } from "../_kit/work";
import { WorkBar } from "../_kit/work-bar";
import {
  cellOf,
  checkRota,
  clearShifts,
  dayName,
  drawRota,
  exampleRota,
  fillRota,
  LEAVE,
  messageFor,
  minutesOf,
  MOST_PEOPLE,
  MOST_SHIFTS,
  MOST_WEEKS,
  nameOf,
  nextRota,
  removePerson,
  removeShift,
  repeatWeek,
  restoreRota,
  rotaRows,
  setCell,
  timesOf,
  weekLoad,
  type Person,
  type Shift,
} from "./logic";

const WEEK_OPTIONS = Array.from({ length: MOST_WEEKS }, (_, index) => ({
  value: String(index + 1),
  label: index ? `${index + 1} weeks` : "1 week",
}));
const SHOWN_PROBLEMS = 8;

/** Reads a whole number typed into a small field, kept within limits; blank counts as 0. */
const readWhole = (typed: string, most: number): number =>
  Math.min(most, Number(typed.replace(/\D/g, "")) || 0);

/** Plans who works which shift, checks hours and rest, and makes a sheet to print or send. */
const StaffRotaMaker = () => {
  const work = useWork("staff-rota-maker", exampleRota, restoreRota);
  const { work: rota, change, replace } = work;
  const [shownWeek, setShownWeek] = useState(0);
  const [asked, setAsked] = useState("");

  const week = Math.min(shownWeek, rota.weeks - 1);
  const days = Array.from({ length: 7 }, (_, index) => week * 7 + index);
  const problems = useMemo(() => checkRota(rota), [rota]);
  const marked = useMemo(
    () => new Set(problems.flatMap(({ cells }) => cells)),
    [problems],
  );
  const drawing = useMemo(
    () => (work.ready ? drawRota(rota, measureText) : undefined),
    [work.ready, rota],
  );
  const load = weekLoad(rota);
  const person =
    rota.people.find(({ id }) => id === asked) ?? rota.people.at(0);

  /** Changes one shift. */
  const changeShift = (id: string, patch: Partial<Shift>) =>
    change({
      shifts: rota.shifts.map((shift) =>
        shift.id === id ? { ...shift, ...patch } : shift,
      ),
    });
  /** Changes one person. */
  const changePerson = (id: string, patch: Partial<Person>) =>
    change({
      people: rota.people.map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry,
      ),
    });

  return (
    <div className="space-y-8">
      <WorkBar work={work} />

      <section aria-label="Period" className="grid gap-4 sm:grid-cols-3">
        <TextField
          label="Title"
          value={rota.title}
          maxLength={120}
          onChange={(title) => change({ title })}
        />
        <DateField
          label="First day"
          value={rota.start}
          onChange={(start) => change({ start })}
        />
        <SelectField
          label="Length"
          value={String(rota.weeks)}
          options={WEEK_OPTIONS}
          onChange={(weeks) => change({ weeks: Number(weeks) })}
        />
      </section>

      <section aria-label="Shifts" className="space-y-3">
        <h2 className="font-sans text-base font-semibold tracking-normal">
          Shifts
        </h2>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="pr-2 pb-1 font-medium">Name</th>
                <th className="pr-2 pb-1 font-medium">Starts</th>
                <th className="pr-2 pb-1 font-medium">Ends</th>
                <th className="pr-2 pb-1 font-medium">Break, minutes</th>
                <th className="pr-2 pb-1 font-medium">People per day</th>
                <th>
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rota.shifts.map((shift, index) => {
                const name = shift.name || `Shift ${index + 1}`;
                return (
                  <tr key={shift.id}>
                    <td className="py-1 pr-2">
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="size-4 shrink-0 rounded border"
                          style={{
                            background: colorOf(shift.color).fill,
                            borderColor: colorOf(shift.color).line,
                          }}
                        />
                        <CellInput
                          label={`Name of shift ${index + 1}`}
                          value={shift.name}
                          maxLength={40}
                          onText={(value) =>
                            changeShift(shift.id, { name: value })
                          }
                        />
                      </span>
                    </td>
                    <td className="py-1 pr-2">
                      <CellInput
                        label={`${name} starts`}
                        type="time"
                        value={shift.start}
                        onText={(start) => changeShift(shift.id, { start })}
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <CellInput
                        label={`${name} ends`}
                        type="time"
                        value={shift.finish}
                        onText={(finish) => changeShift(shift.id, { finish })}
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <CellInput
                        label={`${name}: break in minutes`}
                        inputMode="numeric"
                        value={shift.rest || ""}
                        placeholder="0"
                        onText={(value) =>
                          changeShift(shift.id, { rest: readWhole(value, 600) })
                        }
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <CellInput
                        label={`${name}: people needed per day`}
                        inputMode="numeric"
                        value={shift.need || ""}
                        placeholder="Any"
                        onText={(value) =>
                          changeShift(shift.id, { need: readWhole(value, 99) })
                        }
                      />
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${name}`}
                        disabled={rota.shifts.length === 1}
                        onClick={() => replace(removeShift(rota, shift.id))}
                      >
                        <X aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={rota.shifts.length >= MOST_SHIFTS}
          onClick={() => {
            const id = freeId(rota.shifts);
            const taken = new Set(rota.shifts.map(({ color }) => color));
            const free = [0, 1, 2, 3, 4, 5, 6, 7].find(
              (color) => !taken.has(color),
            );
            change({
              shifts: [
                ...rota.shifts,
                {
                  id,
                  name: "",
                  start: "09:00",
                  finish: "17:30",
                  rest: 30,
                  need: 1,
                  color: free ?? 7,
                },
              ],
            });
          }}
        >
          <Plus aria-hidden="true" />
          Add a shift
        </Button>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField
            label="Most hours a week"
            inputMode="numeric"
            value={String(rota.weekHours || "")}
            onChange={(value) => change({ weekHours: readWhole(value, 168) })}
            hint="For everyone without a limit of their own"
          />
          <TextField
            label="Least hours between shifts"
            inputMode="numeric"
            value={String(rota.gapHours || "")}
            onChange={(value) => change({ gapHours: readWhole(value, 24) })}
          />
          <TextField
            label="Most working days in a row"
            inputMode="numeric"
            value={String(rota.rowDays || "")}
            onChange={(value) => change({ rowDays: readWhole(value, 31) })}
          />
        </div>
      </section>

      <section aria-label="Rota" className="space-y-3">
        <h2 className="font-sans text-base font-semibold tracking-normal">
          Who works when
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => replace(fillRota(rota))}>
            <WandSparkles aria-hidden="true" />
            Fill the gaps
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => replace(clearShifts(rota))}
          >
            <Eraser aria-hidden="true" />
            Empty the rota
          </Button>
          {rota.weeks > 1 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => replace(repeatWeek(rota))}
            >
              <CopyPlus aria-hidden="true" />
              Repeat week 1
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              replace(nextRota(rota));
              setShownWeek(0);
            }}
          >
            <CalendarPlus aria-hidden="true" />
            Next period
          </Button>
        </div>
        {rota.weeks > 1 && (
          <SegmentedControl
            label="Week"
            options={WEEK_OPTIONS.slice(0, rota.weeks).map(({ value }) => ({
              value,
              label: `Week ${value}`,
            }))}
            value={String(week + 1)}
            onChange={(value) => setShownWeek(Number(value) - 1)}
          />
        )}
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[55rem] border-separate border-spacing-y-1 text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="pr-2 font-medium">Name</th>
                <th className="pr-2 font-medium">Role</th>
                {days.map((day) => (
                  <th key={day} className="pr-1 font-medium whitespace-nowrap">
                    {dayName(rota, day)}
                  </th>
                ))}
                <th className="pr-2 font-medium">Hours</th>
                <th className="pr-2 font-medium">Limit</th>
                <th>
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rota.people.map((entry, index) => {
                const name = nameOf(rota, entry.id);
                return (
                  <tr key={entry.id}>
                    <td className="w-28 pr-1">
                      <CellInput
                        label={`Name of person ${index + 1}`}
                        value={entry.name}
                        maxLength={80}
                        onText={(value) =>
                          changePerson(entry.id, { name: value })
                        }
                      />
                    </td>
                    <td className="w-24 pr-1">
                      <CellInput
                        label={`Role of ${name}`}
                        value={entry.role}
                        maxLength={80}
                        onText={(role) => changePerson(entry.id, { role })}
                      />
                    </td>
                    {days.map((day) => {
                      const value = cellOf(rota, entry.id, day);
                      const shift = rota.shifts.find(({ id }) => id === value);
                      const colors = shift && colorOf(shift.color);
                      return (
                        <td key={day} className="pr-1">
                          <select
                            aria-label={`${name}, ${dayName(rota, day)}`}
                            title={shift && timesOf(shift)}
                            value={value}
                            onChange={(event) =>
                              replace(
                                setCell(
                                  rota,
                                  entry.id,
                                  day,
                                  event.target.value,
                                ),
                              )
                            }
                            className={cn(
                              "h-9 w-full min-w-19 rounded-md border border-border bg-surface px-0.5 text-xs focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none",
                              !value && "text-muted",
                              marked.has(`${entry.id}:${day}`) &&
                                "border-danger ring-1 ring-danger",
                            )}
                            style={
                              colors && {
                                background: colors.fill,
                                color: colors.ink,
                              }
                            }
                          >
                            <option value="">Off</option>
                            {rota.shifts.map((option, position) => (
                              <option key={option.id} value={option.id}>
                                {option.name || `Shift ${position + 1}`}
                              </option>
                            ))}
                            <option value={LEAVE}>Leave</option>
                          </select>
                        </td>
                      );
                    })}
                    <td className="pr-2 whitespace-nowrap tabular-nums">
                      {hoursText(minutesOf(rota, entry.id, week))}
                    </td>
                    <td className="w-14 pr-1">
                      <CellInput
                        label={`Most hours a week for ${name}`}
                        inputMode="numeric"
                        value={entry.most || ""}
                        placeholder={String(rota.weekHours)}
                        onText={(value) =>
                          changePerson(entry.id, {
                            most: readWhole(value, 168),
                          })
                        }
                      />
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${name}`}
                        onClick={() => replace(removePerson(rota, entry.id))}
                      >
                        <X aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={rota.people.length >= MOST_PEOPLE}
          onClick={() =>
            change({
              people: [
                ...rota.people,
                { id: freeId(rota.people), name: "", role: "", most: 0 },
              ],
            })
          }
        >
          <Plus aria-hidden="true" />
          Add a person
        </Button>
        {load.needed > load.possible && (
          <p className="text-sm text-danger">
            These shifts need {hoursText(load.needed)} a week, but your people
            can work {hoursText(load.possible)} at most. Add someone or need
            fewer people.
          </p>
        )}
        <CheckList
          title="Checks"
          checks={
            problems.length
              ? problems
                  .slice(0, SHOWN_PROBLEMS)
                  .map(({ text }) => ({ level: "advice", text }))
              : [
                  {
                    level: "good",
                    text: "Every shift is covered, and hours, rest and days off are within your limits.",
                  },
                ]
          }
        />
        {problems.length > SHOWN_PROBLEMS && (
          <p className="text-sm text-muted">
            And {problems.length - SHOWN_PROBLEMS} more.
          </p>
        )}
      </section>

      {person && (
        <section
          aria-label="Send to one person"
          className="flex flex-wrap items-end gap-3"
        >
          <SelectField
            label="Send someone their shifts"
            value={person.id}
            onChange={setAsked}
            options={rota.people.map(({ id }) => ({
              value: id,
              label: nameOf(rota, id),
            }))}
            className="w-56"
          />
          <CopyButton
            value={messageFor(rota, person.id)}
            label="Copy message"
          />
          <Button
            variant="secondary"
            onClick={() =>
              downloadText(
                writeCsv(rotaRows(rota), { bom: true, guardFormulas: true }),
                "staff-rota.csv",
                "text/csv",
              )
            }
          >
            <Download aria-hidden="true" />
            Whole rota as CSV
          </Button>
        </section>
      )}

      {drawing && (
        <DrawingOutput
          drawing={drawing}
          alt={`${rota.title || "Staff rota"} with ${rota.people.length} people and ${rota.weeks} ${rota.weeks === 1 ? "week" : "weeks"}`}
          filename="staff-rota"
        />
      )}
    </div>
  );
};

export default StaffRotaMaker;
