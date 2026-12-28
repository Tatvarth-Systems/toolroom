"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  Download,
  Heading,
  Plus,
  X,
} from "lucide-react";

import { CheckList, type Check } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatDay } from "@/lib/dates";
import { downloadText } from "@/lib/download";
import { writeCsv } from "@/tools/data/_table/csv";
import { WEEKDAYS } from "@/tools/time/_kit/calendar";

import { CellInput } from "../_kit/cell";
import { DrawingOutput, measureText } from "../_kit/drawing-output";
import { useWork } from "../_kit/use-work";
import { freeId } from "../_kit/work";
import { WorkBar } from "../_kit/work-bar";
import {
  arrange,
  drawPlan,
  examplePlan,
  MOST_DAYS,
  MOST_TASKS,
  newTask,
  planRows,
  readHolidays,
  readTasks,
  restorePlan,
  schedulePlan,
  type Scale,
  type Task,
} from "./logic";

const SCALES = [
  { value: "auto", label: "Fits the length" },
  { value: "days", label: "Days" },
  { value: "weeks", label: "Weeks" },
  { value: "months", label: "Months" },
];
/** Monday first, as weeks are planned. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** Reads a whole number typed into a small field, kept within a limit. */
const readWhole = (typed: string, most: number): number =>
  Math.min(most, Number(typed.replace(/\D/g, "")) || 0);

/** Plans tasks on working days and draws them as a Gantt chart. */
const GanttChartMaker = () => {
  const work = useWork("gantt-chart-maker", examplePlan, restorePlan);
  const { work: plan, change } = work;
  const [isPasting, setIsPasting] = useState(false);
  const [pasted, setPasted] = useState("");

  const schedule = useMemo(() => schedulePlan(plan), [plan]);
  const drawing = useMemo(
    () =>
      work.ready && schedule.bars.length
        ? drawPlan(plan, schedule, measureText)
        : undefined,
    [work.ready, plan, schedule],
  );
  const unknown = readHolidays(plan.holidays).unknown;
  const { tasks } = plan;

  /** Puts in a new list of tasks and keeps the links between them right. */
  const setTasks = (next: Task[]) => change({ tasks: arrange(tasks, next) });
  /** Changes one task. */
  const changeTask = (id: string, patch: Partial<Task>) =>
    change({
      tasks: tasks.map((task) =>
        task.id === id ? { ...task, ...patch } : task,
      ),
    });
  /** Swaps a task with the one above or below. */
  const move = (index: number, by: -1 | 1) => {
    const next = [...tasks];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setTasks(next);
  };
  /** Replaces the tasks with pasted ones. */
  const usePasted = () => {
    const read = readTasks(pasted).slice(0, MOST_TASKS);
    if (!read.length) return;
    change({
      tasks: read.map((task, index) => ({ ...task, id: String(index + 1) })),
    });
    setIsPasting(false);
    setPasted("");
  };

  const real = schedule.bars.filter(({ task }) => !task.isHeading);
  const critical = real.filter(({ slack }) => slack <= 0);
  const checks: Check[] = [
    ...schedule.errors.map((text) => ({ level: "missing" as const, text })),
    ...(unknown.length
      ? [
          {
            level: "missing" as const,
            text: `Not a date in the days off: ${unknown.slice(0, 3).join(", ")}. Write them like 26/01/2027.`,
          },
        ]
      : []),
    ...(real.length
      ? [
          {
            level: "good" as const,
            text: `The work ends on ${formatDay(schedule.to)}.`,
          },
          ...(critical.length < real.length
            ? [
                {
                  level: "advice" as const,
                  text: `A delay in ${critical.length === 1 ? "row" : "any of rows"} ${critical.map(({ row }) => row).join(", ")} moves the end. The other tasks have some room.`,
                },
              ]
            : []),
        ]
      : []),
  ];

  return (
    <div className="space-y-8">
      <WorkBar work={work} />

      <section aria-label="Plan" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField
            label="Title"
            value={plan.title}
            maxLength={120}
            onChange={(title) => change({ title })}
          />
          <DateField
            label="First day"
            value={plan.start}
            onChange={(start) => change({ start })}
          />
          <SelectField
            label="Time line in"
            value={plan.scale}
            options={SCALES}
            onChange={(scale) => change({ scale: scale as Scale })}
          />
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Working days</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {WEEK.map((day) => (
              <Checkbox
                key={day}
                label={WEEKDAYS[day].slice(0, 3)}
                checked={plan.workdays[day]}
                onChange={(event) =>
                  change({
                    workdays: plan.workdays.map((isOn, index) =>
                      index === day ? event.target.checked : isOn,
                    ),
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <TextField
          label="Days off"
          value={plan.holidays}
          placeholder="26/01/2027, 15/08/2027"
          onChange={(holidays) => change({ holidays })}
          hint="Holidays that fall on working days, with commas between"
        />
      </section>

      <section aria-label="Tasks" className="space-y-3">
        <h2 className="font-sans text-base font-semibold tracking-normal">
          Tasks
        </h2>
        <p className="text-sm text-muted">
          Under After, write the numbers of the rows that have to be finished
          first, such as 2, 3. With 2+1 a task waits one more day. 0 days makes
          a milestone.
        </p>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[56rem] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="w-8 pb-1 font-medium">#</th>
                <th className="pr-2 pb-1 font-medium">Task</th>
                <th className="w-20 pr-2 pb-1 font-medium">Days</th>
                <th className="w-24 pr-2 pb-1 font-medium">After</th>
                <th className="w-40 pr-2 pb-1 font-medium">Not before</th>
                <th className="w-32 pr-2 pb-1 font-medium">Owner</th>
                <th className="w-20 pr-2 pb-1 font-medium">Done %</th>
                <th className="w-28">
                  <span className="sr-only">Move or remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, index) => {
                const row = index + 1;
                return (
                  <tr key={task.id}>
                    <td className="text-xs text-muted tabular-nums">{row}</td>
                    <td
                      className="py-1 pr-2"
                      colSpan={task.isHeading ? 6 : undefined}
                    >
                      <CellInput
                        label={`${task.isHeading ? "Heading" : "Task"} in row ${row}`}
                        value={task.name}
                        maxLength={200}
                        className={
                          task.isHeading ? "bg-surface-muted font-semibold" : ""
                        }
                        placeholder={task.isHeading ? "Heading" : "Task"}
                        onText={(name) => changeTask(task.id, { name })}
                      />
                    </td>
                    {!task.isHeading && (
                      <>
                        <td className="py-1 pr-2">
                          <CellInput
                            label={`Days for row ${row}`}
                            inputMode="numeric"
                            value={task.days}
                            onText={(days) =>
                              changeTask(task.id, {
                                days: readWhole(days, MOST_DAYS),
                              })
                            }
                          />
                        </td>
                        <td className="py-1 pr-2">
                          <CellInput
                            label={`Row ${row} comes after rows`}
                            value={task.after}
                            maxLength={60}
                            onText={(after) => changeTask(task.id, { after })}
                          />
                        </td>
                        <td className="py-1 pr-2">
                          <CellInput
                            label={`Row ${row} starts not before`}
                            type="date"
                            value={task.start}
                            onText={(start) => changeTask(task.id, { start })}
                          />
                        </td>
                        <td className="py-1 pr-2">
                          <CellInput
                            label={`Owner of row ${row}`}
                            value={task.owner}
                            maxLength={80}
                            onText={(owner) => changeTask(task.id, { owner })}
                          />
                        </td>
                        <td className="py-1 pr-2">
                          <CellInput
                            label={`Percent done of row ${row}`}
                            inputMode="numeric"
                            value={task.done || ""}
                            placeholder="0"
                            onText={(done) =>
                              changeTask(task.id, {
                                done: readWhole(done, 100),
                              })
                            }
                          />
                        </td>
                      </>
                    )}
                    <td className="whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Move row ${row} up`}
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                      >
                        <ArrowUp aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Move row ${row} down`}
                        disabled={index === tasks.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <ArrowDown aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove row ${row}`}
                        onClick={() =>
                          setTasks(tasks.filter(({ id }) => id !== task.id))
                        }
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
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            disabled={tasks.length >= MOST_TASKS}
            onClick={() => setTasks([...tasks, newTask(freeId(tasks))])}
          >
            <Plus aria-hidden="true" />
            Add a task
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={tasks.length >= MOST_TASKS}
            onClick={() =>
              setTasks([...tasks, newTask(freeId(tasks), { isHeading: true })])
            }
          >
            <Heading aria-hidden="true" />
            Add a heading
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-expanded={isPasting}
            onClick={() => setIsPasting(!isPasting)}
          >
            <ClipboardPaste aria-hidden="true" />
            Paste from Excel
          </Button>
        </div>
        {isPasting && (
          <div className="space-y-2 rounded-card border border-border p-4">
            <TextField
              label="Rows from your sheet"
              rows={6}
              spellCheck={false}
              value={pasted}
              onChange={setPasted}
              hint="With headings such as Task, Days, After, Start, Owner and Done, or in that order without them. This replaces the tasks above."
            />
            <Button size="sm" disabled={!pasted.trim()} onClick={usePasted}>
              Use these tasks
            </Button>
          </div>
        )}
        <CheckList title="Result" checks={checks} />
      </section>

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Checkbox
          label="Show in red what decides the end"
          checked={plan.showCritical}
          onChange={(event) => change({ showCritical: event.target.checked })}
        />
        <Checkbox
          label="Show arrows between tasks"
          checked={plan.showLinks}
          onChange={(event) => change({ showLinks: event.target.checked })}
        />
      </div>

      {drawing && (
        <>
          <DrawingOutput
            drawing={drawing}
            alt={`Gantt chart of ${plan.title || "the plan"} with ${real.length} tasks from ${formatDay(schedule.from)} to ${formatDay(schedule.to)}`}
            filename="gantt-chart"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadText(
                writeCsv(planRows(schedule), {
                  bom: true,
                  guardFormulas: true,
                }),
                "gantt-chart.csv",
                "text/csv",
              )
            }
          >
            <Download aria-hidden="true" />
            Tasks with dates as CSV
          </Button>
        </>
      )}
    </div>
  );
};

export default GanttChartMaker;
