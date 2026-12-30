"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Dices } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";
import { formatNumber, plural } from "@/tools/text/_kit/format";

import { makeGroups, pickWinners, readEntries, type GroupBy } from "./logic";

type Mode = "winners" | "groups";

const MODES = [
  { value: "winners", label: "Pick winners" },
  { value: "groups", label: "Make groups" },
] as const satisfies readonly { value: Mode; label: string }[];

const GROUP_BY = [
  { value: "groups", label: "Number of groups" },
  { value: "size", label: "People per group" },
] as const satisfies readonly { value: GroupBy; label: string }[];

type Draw = { entries: string; from: number; at: Date } & (
  | { kind: "winners"; winners: string[]; backups: string[] }
  | { kind: "groups"; groups: string[][] }
);

const when = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const SAMPLE = `Aarav Sharma
Diya Patel
Kabir Singh
Ananya Iyer
Rohan Mehta
Ishita Reddy
Vihaan Gupta
Meera Nair
Arjun Das
Sara Khan`;

/** Writes a draw as plain text for copying into a post or a message. */
const drawText = (draw: Draw): string => {
  const numbered = (names: readonly string[]) =>
    names.map((name, i) => `${i + 1}. ${name}`).join("\n");
  const body =
    draw.kind === "winners"
      ? [
          `Winners\n${numbered(draw.winners)}`,
          draw.backups.length > 0 && `Backups\n${numbered(draw.backups)}`,
        ]
          .filter(Boolean)
          .join("\n\n")
      : draw.groups
          .map((group, i) => `Group ${i + 1}\n${group.join("\n")}`)
          .join("\n\n");
  return `${body}\n\nDrawn from ${plural(draw.from, "entry", "entries")} on ${when.format(draw.at)}.`;
};

/** A numbered list of names under a heading. */
const NameList = ({
  title,
  names,
}: {
  title: string;
  names: readonly string[];
}) => (
  <div className="rounded-lg border border-border p-3">
    <h3 className="mb-2 text-sm font-medium text-muted">{title}</h3>
    <ol className="list-decimal space-y-1 pl-6 text-base">
      {names.map((name, i) => (
        <li key={i} className="break-words">
          {name}
        </li>
      ))}
    </ol>
  </div>
);

/** Pick random winners from a list of names, or split them into random teams, fairly and privately. */
const RandomPicker = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [mode, setMode] = useState<Mode>("winners");
  const [unique, setUnique] = useState(true);
  const [winners, setWinners] = useState(1);
  const [backups, setBackups] = useState(0);
  const [groupBy, setGroupBy] = useState<GroupBy>("groups");
  const [groupValue, setGroupValue] = useState(2);
  const [draw, setDraw] = useState<Draw | null>(null);

  const { entries, duplicates } = useMemo(
    () => readEntries(text, unique),
    [text, unique],
  );
  const snapshot = entries.join("\n");

  /** Makes a new draw from the current list. */
  const run = () => {
    const base = { entries: snapshot, from: entries.length, at: new Date() };
    setDraw(
      mode === "winners"
        ? {
            ...base,
            kind: "winners",
            ...pickWinners(entries, winners, backups),
          }
        : {
            ...base,
            kind: "groups",
            groups: makeGroups(entries, groupBy, groupValue),
          },
    );
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="What to do"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {mode === "winners" ? (
          <>
            <WholeNumberInput
              label="Winners"
              value={winners}
              min={1}
              max={10_000}
              onChange={setWinners}
            />
            <WholeNumberInput
              label="Backups"
              value={backups}
              min={0}
              max={10_000}
              onChange={setBackups}
            />
          </>
        ) : (
          <>
            <InlineSelect
              label="Split by"
              value={groupBy}
              options={GROUP_BY}
              onChange={setGroupBy}
            />
            <WholeNumberInput
              label={groupBy === "groups" ? "Groups" : "People"}
              value={groupValue}
              min={1}
              max={10_000}
              onChange={setGroupValue}
            />
          </>
        )}
        <Checkbox
          label="Count each name once"
          checked={unique}
          onChange={(event) => setUnique(event.target.checked)}
        />
      </OptionBar>

      <DataInput
        source={source}
        label="Names or entries, one per line"
        accept="text/*,.txt,.csv,.tsv"
        placeholder="Paste names, emails, comment handles or any entries, one per line…"
        sample={SAMPLE}
        compact
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={run} disabled={!entries.length}>
          <Dices aria-hidden="true" />
          {mode === "winners"
            ? draw?.kind === "winners"
              ? "Pick again"
              : "Pick winners"
            : draw?.kind === "groups"
              ? "Shuffle groups again"
              : "Make groups"}
        </Button>
        <StatusLine
          success={
            entries.length
              ? `${plural(entries.length, "entry", "entries")}${duplicates ? `, ${plural(duplicates, "repeat")} counted once` : ""}`
              : undefined
          }
        />
      </div>

      {draw && (
        <section aria-live="polite" className="space-y-3">
          {draw.entries !== snapshot && (
            <p className="text-sm text-warning">
              The list has changed since this draw. Draw again to use the new
              list.
            </p>
          )}
          {draw.kind === "winners" ? (
            <div className="grid gap-3 md:grid-cols-2">
              <NameList
                title={draw.winners.length === 1 ? "Winner" : "Winners"}
                names={draw.winners}
              />
              {draw.backups.length > 0 && (
                <NameList title="Backups, in order" names={draw.backups} />
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {draw.groups.map((group, i) => (
                <NameList
                  key={i}
                  title={`Group ${formatNumber(i + 1)} (${formatNumber(group.length)})`}
                  names={group}
                />
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
            <span>
              Drawn from {plural(draw.from, "entry", "entries")} on{" "}
              {when.format(draw.at)}, using your browser&apos;s secure random
              numbers.
            </span>
            <CopyButton value={drawText(draw)} label="Copy result" />
          </div>
        </section>
      )}
    </div>
  );
};

export default RandomPicker;
