"use client";

import { useMemo } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { DateField } from "@/components/ui/date-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { Pair } from "@/tools/business/_documents/fields";

import { SHEET_PAPER_OPTIONS, type SheetPaper } from "../_kit/sheet";
import { measureSheet, SheetOutput } from "../_kit/sheet-output";
import { useWork } from "../_kit/use-work";
import { WorkBar } from "../_kit/work-bar";
import {
  drawPlanner,
  examplePlanner,
  KINDS,
  MOST_HABITS,
  MOST_PAGES,
  restorePlanner,
} from "./logic";

const UNITS = { day: "day", week: "week", meals: "week", habits: "month" };

/** Lists hours from one to another as options. */
const hours = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => ({
    value: String(from + index),
    label: `${from + index}:00`,
  }));

/** Makes pages for planning days, weeks, habits and meals. */
const PrintablePlanner = () => {
  const work = useWork("printable-planner", examplePlanner, restorePlanner);
  const { work: planner, change } = work;
  const { kind } = planner;
  const drawn = useMemo(
    () => (work.ready ? drawPlanner(planner, measureSheet) : undefined),
    [work.ready, planner],
  );
  const unit = kind === "tasks" ? "" : UNITS[kind];

  return (
    <div className="space-y-6">
      <WorkBar work={work} />
      <SegmentedControl
        label="Kind of planner"
        options={KINDS}
        value={kind}
        onChange={(next) => change({ kind: next })}
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <TextField
            label="Title"
            placeholder="Leave empty for the usual one"
            value={planner.title}
            maxLength={200}
            onChange={(title) => change({ title })}
          />
          {unit && (
            <>
              <Checkbox
                label="Print the dates"
                checked={planner.isDated}
                onChange={(event) => change({ isDated: event.target.checked })}
              />
              {planner.isDated && (
                <Pair>
                  <DateField
                    label="Starts on"
                    value={planner.start}
                    onChange={(start) => change({ start })}
                  />
                  <SelectField
                    label="Pages"
                    value={String(planner.pages)}
                    onChange={(pages) => change({ pages: Number(pages) })}
                    options={Array.from({ length: MOST_PAGES }, (_, index) => ({
                      value: String(index + 1),
                      label: `${index + 1} ${unit}${index ? "s" : ""}`,
                    }))}
                  />
                </Pair>
              )}
            </>
          )}
          {kind === "day" && (
            <Pair>
              <SelectField
                label="Day starts at"
                value={String(planner.from)}
                onChange={(from) =>
                  change({
                    from: Number(from),
                    to: Math.max(planner.to, Number(from) + 1),
                  })
                }
                options={hours(0, 22)}
              />
              <SelectField
                label="Day ends at"
                value={String(planner.to)}
                onChange={(to) => change({ to: Number(to) })}
                options={hours(planner.from + 1, 24)}
              />
            </Pair>
          )}
          {kind === "habits" && (
            <TextField
              label="Habits"
              rows={6}
              hint={`One on each line, up to ${MOST_HABITS}. Leave it empty to write them by hand.`}
              value={planner.habits}
              maxLength={5000}
              onChange={(habits) => change({ habits })}
            />
          )}
          <Pair>
            {(kind === "week" || kind === "meals") && (
              <SelectField
                label="Week starts on"
                value={String(planner.weekStart)}
                onChange={(day) => change({ weekStart: day === "0" ? 0 : 1 })}
                options={[
                  { value: "1", label: "Monday" },
                  { value: "0", label: "Sunday" },
                ]}
              />
            )}
            <SelectField
              label="Paper"
              value={planner.paper}
              onChange={(paper) => change({ paper: paper as SheetPaper })}
              options={SHEET_PAPER_OPTIONS}
            />
          </Pair>
          <ColorField
            label="Color"
            value={planner.color}
            onChange={(color) => change({ color })}
          />
        </div>
        <div className="min-w-0">
          {drawn && (
            <SheetOutput
              sheets={drawn.sheets}
              names={drawn.names}
              alt="Planner page"
              filename={`planner-${kind}`}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default PrintablePlanner;
