"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  Download,
  Trash2,
  UserPlus,
} from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import { writeCsv } from "@/tools/data/_table/csv";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { COLORS } from "../_kit/draw";
import { DrawingOutput, measureText } from "../_kit/drawing-output";
import { useWork } from "../_kit/use-work";
import { freeId } from "../_kit/work";
import { WorkBar } from "../_kit/work-bar";
import {
  callName,
  chartRows,
  drawChart,
  exampleChart,
  MOST_MEMBERS,
  moveMember,
  outline,
  readPasted,
  readPeople,
  removeMember,
  restoreChart,
  teamBelow,
  teamsOf,
  type Chart,
  type Member,
  type ReadPeople,
} from "./logic";

const COLOR_BY = [
  { value: "team", label: "By team" },
  { value: "level", label: "By level" },
  { value: "none", label: "One color" },
];

/** Reads the sheets of a file; the code for Excel is only fetched when a file is opened. */
const readFile = async (file: File) => {
  const { readSheets } = await import("@/tools/business/_match/read-sheets");
  return readSheets(file);
};

/** Builds an organisation chart from a list of people. */
const OrgChartMaker = () => {
  const work = useWork("org-chart-maker", exampleChart, restoreChart);
  const { work: chart, change } = work;
  const { members } = chart;
  const [chosen, setChosen] = useState("1");
  const [top, setTop] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [pasted, setPasted] = useState("");
  const [notes, setNotes] = useState<string[]>([]);

  const rows = useMemo(() => outline(members), [members]);
  const current = members.find(({ id }) => id === chosen) ?? rows.at(0)?.member;
  const shownTop = members.some(({ id }) => id === top) ? top : "";
  const drawing = useMemo(
    () =>
      work.ready && members.length
        ? drawChart(chart, measureText, shownTop)
        : undefined,
    [work.ready, members.length, chart, shownTop],
  );
  // Nobody can report to themselves or to someone in their own team.
  const below = useMemo(
    () => (current ? teamBelow(members, current.id) : new Set<string>()),
    [members, current],
  );
  const levels = rows.reduce((most, { level }) => Math.max(most, level + 1), 0);
  const largest = rows.reduce(
    (best, row) => (row.reports > (best?.reports ?? 0) ? row : best),
    rows.at(0),
  );
  const open = members.filter(({ name }) => !name.trim()).length;

  /** Changes the person in the form. */
  const changeCurrent = (patch: Partial<Member>) =>
    current &&
    change({
      members: members.map((member) =>
        member.id === current.id ? { ...member, ...patch } : member,
      ),
    });
  /** Adds someone and opens them in the form. */
  const add = (boss: string, team = "") => {
    const id = freeId(members);
    change({ members: [...members, { id, name: "", title: "", team, boss }] });
    setChosen(id);
  };
  /** Replaces the chart with a list that was read. */
  const accept = ({ members: next, notes: found }: ReadPeople) => {
    if (!next.length) {
      setNotes(["No people were found in this list."]);
      return;
    }
    change({ members: next });
    setNotes(found);
    setChosen("1");
    setTop("");
    setPasted("");
    setIsImporting(false);
  };
  /** Reads a list from a file. */
  const openFile = async (file: File) => {
    try {
      const sheets = await readFile(file);
      accept(readPeople(sheets[0]?.rows ?? []));
    } catch {
      setNotes([
        `${file.name} couldn't be read. Save it as Excel or CSV and try again.`,
      ]);
    }
  };

  return (
    <div className="space-y-8">
      <WorkBar work={work} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-label="People" className="min-w-0 space-y-3">
          <h2 className="font-sans text-base font-semibold tracking-normal">
            People
          </h2>
          <ul className="max-h-96 overflow-y-auto rounded-card border border-border p-1">
            {rows.map(({ member, level, reports }) => (
              <li key={member.id}>
                <button
                  type="button"
                  aria-pressed={member.id === current?.id}
                  onClick={() => setChosen(member.id)}
                  className={cn(
                    "flex w-full items-baseline gap-2 rounded-md py-1.5 pr-2 text-left text-sm hover:bg-surface-muted",
                    member.id === current?.id && "bg-surface-muted font-medium",
                  )}
                  style={{ paddingLeft: `${Math.min(level, 8) * 18 + 8}px` }}
                >
                  <span className="truncate">{callName(member)}</span>
                  {member.name.trim() && (
                    <span className="truncate text-xs font-normal text-muted">
                      {member.title}
                    </span>
                  )}
                  {reports > 0 && (
                    <span
                      className="ml-auto text-xs font-normal text-muted tabular-nums"
                      title="People who report to them"
                    >
                      {reports}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={members.length >= MOST_MEMBERS}
              onClick={() => add("")}
            >
              <UserPlus aria-hidden="true" />
              Add at the top
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={isImporting}
              onClick={() => setIsImporting(!isImporting)}
            >
              <ClipboardPaste aria-hidden="true" />
              Import a list
            </Button>
          </div>
        </section>

        {current && (
          <section
            aria-label="Selected person"
            className="min-w-0 space-y-4 rounded-card border border-border bg-surface-muted/40 p-4"
          >
            <h2 className="font-sans text-base font-semibold tracking-normal">
              {callName(current)}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Name"
                value={current.name}
                maxLength={120}
                placeholder="Blank for an open position"
                onChange={(name) => changeCurrent({ name })}
              />
              <TextField
                label="Job title"
                value={current.title}
                maxLength={120}
                onChange={(title) => changeCurrent({ title })}
              />
              <TextField
                label="Team"
                value={current.team}
                maxLength={120}
                onChange={(team) => changeCurrent({ team })}
              />
              <SelectField
                label="Reports to"
                value={
                  members.some(({ id }) => id === current.boss)
                    ? current.boss
                    : ""
                }
                onChange={(boss) => changeCurrent({ boss })}
                options={[
                  { value: "", label: "Nobody (top)" },
                  ...rows
                    .filter(({ member }) => !below.has(member.id))
                    .map(({ member }) => ({
                      value: member.id,
                      label: callName(member),
                    })),
                ]}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={members.length >= MOST_MEMBERS}
                onClick={() => add(current.id, current.team)}
              >
                <UserPlus aria-hidden="true" />
                Add someone under them
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  change({ members: moveMember(members, current.id, -1) })
                }
              >
                <ArrowUp aria-hidden="true" />
                Earlier
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  change({ members: moveMember(members, current.id, 1) })
                }
              >
                <ArrowDown aria-hidden="true" />
                Later
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  change({ members: removeMember(members, current.id) })
                }
              >
                <Trash2 aria-hidden="true" />
                Remove
              </Button>
            </div>
            <p className="text-xs text-muted">
              If you remove someone, their team moves up to the next boss.
            </p>
          </section>
        )}
      </div>

      {isImporting && (
        <section
          aria-label="Import a list"
          className="space-y-4 rounded-card border border-border p-4"
        >
          <p className="text-sm text-muted">
            Use columns such as Name, Job title, Reports to and Team. Reports to
            holds the name or the employee number of the boss. This replaces the
            people above.
          </p>
          <FileDrop
            accept=".xlsx,.xls,.ods,.csv,.tsv"
            onFiles={([file]) => void openFile(file)}
            title="Drop an Excel or CSV file here"
            hint="It is read on your device"
          />
          <TextField
            label="Or paste the rows"
            rows={6}
            spellCheck={false}
            value={pasted}
            onChange={setPasted}
          />
          <Button
            size="sm"
            disabled={!pasted.trim()}
            onClick={() => accept(readPasted(pasted))}
          >
            Use these people
          </Button>
        </section>
      )}
      <CheckList
        title="About your list"
        checks={notes.map((text) => ({ level: "advice", text }))}
      />

      <section aria-label="Look" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TextField
            label="Title"
            value={chart.title}
            maxLength={120}
            onChange={(title) => change({ title })}
          />
          <SelectField
            label="Show"
            value={shownTop}
            onChange={setTop}
            options={[
              { value: "", label: "Everyone" },
              ...rows
                .filter(({ reports }) => reports > 0)
                .map(({ member }) => ({
                  value: member.id,
                  label: `${callName(member)} and team`,
                })),
            ]}
          />
          <SelectField
            label="Colors"
            value={chart.colorBy}
            onChange={(colorBy) =>
              change({ colorBy: colorBy as Chart["colorBy"] })
            }
            options={COLOR_BY}
          />
          {chart.colorBy === "none" && (
            <SelectField
              label="Color"
              value={String(chart.color)}
              onChange={(color) => change({ color: Number(color) })}
              options={COLORS.map(({ name }, index) => ({
                value: String(index),
                label: name,
              }))}
            />
          )}
        </div>
        <Checkbox
          label="Put the last level under each other (narrower)"
          checked={chart.isStacked}
          onChange={(event) => change({ isStacked: event.target.checked })}
        />
      </section>

      {drawing && (
        <>
          <p className="text-sm text-muted">
            {members.length} {members.length === 1 ? "box" : "boxes"} on{" "}
            {levels} {levels === 1 ? "level" : "levels"}
            {teamsOf(members).length > 1 &&
              `, ${teamsOf(members).length} teams`}
            {open > 0 && `, ${open} open`}.
            {largest &&
              largest.reports > 0 &&
              ` ${callName(largest.member)} has the most direct reports (${largest.reports}).`}
          </p>
          <DrawingOutput
            drawing={drawing}
            alt={`Organisation chart ${chart.title && `of ${chart.title} `}with ${members.length} positions on ${levels} levels`}
            filename="org-chart"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadText(
                writeCsv(chartRows(members), {
                  bom: true,
                  guardFormulas: true,
                }),
                "org-chart.csv",
                "text/csv",
              )
            }
          >
            <Download aria-hidden="true" />
            People as CSV
          </Button>
        </>
      )}
    </div>
  );
};

export default OrgChartMaker;
