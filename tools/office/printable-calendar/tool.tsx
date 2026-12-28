"use client";

import { useMemo } from "react";

import { CheckList } from "@/components/tool/check-list";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { MonthFields, Pair, Section } from "@/tools/business/_documents/fields";

import { HOLIDAY_YEAR } from "../_kit/holidays";
import { SHEET_PAPER_OPTIONS, type SheetPaper } from "../_kit/sheet";
import { measureSheet, SheetOutput } from "../_kit/sheet-output";
import { useWork } from "../_kit/use-work";
import { WorkBar } from "../_kit/work-bar";
import {
  checkCalendar,
  drawCalendar,
  exampleCalendar,
  HOLIDAYS,
  LAYOUTS,
  MOST_MONTHS,
  restoreCalendar,
  type Calendar,
} from "./logic";

const MONTH_COUNTS = Array.from({ length: MOST_MONTHS }, (_, index) => ({
  value: String(index + 1),
  label: index ? `${index + 1} months` : "1 month",
}));
const DIRECTIONS = [
  { value: "wide", label: "Landscape" },
  { value: "tall", label: "Portrait" },
] as const;

/** Makes calendars to print, by the month or the year, with holidays and own dates. */
const PrintableCalendar = () => {
  const work = useWork("printable-calendar", exampleCalendar, restoreCalendar);
  const { work: calendar, change } = work;
  const drawn = useMemo(
    () => (work.ready ? drawCalendar(calendar, measureSheet) : undefined),
    [work.ready, calendar],
  );
  const checks = useMemo(() => checkCalendar(calendar), [calendar]);
  const isYear = calendar.layout === "year";

  return (
    <div className="space-y-6">
      <WorkBar work={work} />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <SegmentedControl
            label="Layout"
            options={LAYOUTS}
            value={calendar.layout}
            onChange={(layout) => change({ layout })}
          />
          <Pair>
            <MonthFields
              label="First month"
              value={calendar.start}
              onChange={(start) => change({ start })}
            />
            {!isYear && (
              <SelectField
                label="How many"
                value={String(calendar.months)}
                onChange={(months) => change({ months: Number(months) })}
                options={MONTH_COUNTS}
              />
            )}
            <SelectField
              label="Holidays in India"
              value={calendar.holidays}
              onChange={(holidays) =>
                change({ holidays: holidays as Calendar["holidays"] })
              }
              options={HOLIDAYS}
              hint={`Festivals for ${HOLIDAY_YEAR}`}
            />
          </Pair>
          <TextField
            label="Your dates"
            rows={5}
            hint="One on each line: 14/02 Asha's birthday. With a year, such as 14/02/2027, a date shows once. Without one it comes back every year."
            value={calendar.events}
            maxLength={50_000}
            onChange={(events) => change({ events })}
          />
          <Section title="Paper and look" open>
            <TextField
              label="Title"
              placeholder="For example, your family or company"
              value={calendar.title}
              maxLength={200}
              onChange={(title) => change({ title })}
            />
            <Pair>
              <SelectField
                label="Paper"
                value={calendar.paper}
                onChange={(paper) => change({ paper: paper as SheetPaper })}
                options={SHEET_PAPER_OPTIONS}
              />
              <SelectField
                label="Week starts on"
                value={String(calendar.weekStart)}
                onChange={(day) => change({ weekStart: day === "0" ? 0 : 1 })}
                options={[
                  { value: "1", label: "Monday" },
                  { value: "0", label: "Sunday" },
                ]}
              />
            </Pair>
            <SegmentedControl
              label="Direction"
              options={DIRECTIONS}
              value={calendar.isWide ? "wide" : "tall"}
              onChange={(way) => change({ isWide: way === "wide" })}
            />
            <ColorField
              label="Color"
              value={calendar.color}
              onChange={(color) => change({ color })}
            />
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Checkbox
                label="Week numbers"
                checked={calendar.hasWeeks}
                onChange={(event) => change({ hasWeeks: event.target.checked })}
              />
              {!isYear && (
                <Checkbox
                  label="Lines for notes"
                  checked={calendar.hasNotes}
                  onChange={(event) =>
                    change({ hasNotes: event.target.checked })
                  }
                />
              )}
            </div>
          </Section>
          <CheckList checks={checks} />
        </div>
        <div className="min-w-0">
          {drawn && (
            <SheetOutput
              sheets={drawn.sheets}
              names={drawn.names}
              alt="Calendar"
              filename={`calendar-${calendar.start}`}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default PrintableCalendar;
