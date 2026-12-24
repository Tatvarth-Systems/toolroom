"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Gift } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";
import { formatNumber, plural } from "@/tools/text/_kit/format";

import {
  drawWinners,
  gatherPeople,
  makeCode,
  readList,
  type Draw,
  type Reason,
} from "./logic";
import { readComments, type Layout } from "./read-comments";

const SAMPLE = `@asha.rao Count me in! @kabir_s @meera.n
@kabir_s This would be perfect for my desk @asha.rao @dev_das
@meera.n Love it
@rohan.m Fingers crossed @sara.k @isha.p
@isha.p Me please @rohan.m @asha.rao
@asha.rao Trying again @dev_das @sara.k
@dev_das What a prize @kabir_s @isha.p
@sara.k In! @meera.n @rohan.m
@your_shop Good luck, everybody @asha.rao @kabir_s`;

const LAYOUTS: Record<Layout, string> = {
  table: "Read as a table with a name column.",
  page: "Read as comments copied from a page.",
  lines: "Read as one comment or name per line.",
};

const REASONS: Record<Reason, string> = {
  repeat: "takes part already",
  tags: "too few friends mentioned",
  words: "word missing",
  excluded: "can't win",
};

/** Rows shown in the lists for checking; longer ones would slow the page down. */
const SHOWN = 200;

const when = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

type Finished = Draw & {
  code: string;
  people: number;
  chances: number;
  /** The field and settings this draw was made from. */
  from: string;
  at: Date;
};

/** Numbers names for the copied result. */
const numbered = (names: readonly string[]): string =>
  names.map((name, index) => `${index + 1}. ${name}`).join("\n");

/** Writes a draw as text to post or to keep. */
const writeRecord = (draw: Finished): string =>
  [
    `Winners\n${numbered(draw.winners)}`,
    draw.backups.length > 0 && `Backups, in order\n${numbered(draw.backups)}`,
    `Drawn on ${when.format(draw.at)} from ${plural(draw.people, "person", "people")} with ${plural(draw.chances, "chance")}.\nDraw code: ${draw.code}\nList check: ${draw.list}`,
  ]
    .filter(Boolean)
    .join("\n\n");

/** Names in the order they were drawn. */
const Names = ({
  title,
  names,
}: {
  title: string;
  names: readonly string[];
}) => (
  <div className="rounded-card border border-border-strong bg-surface-muted p-4">
    <h2 className="mb-2 font-sans text-sm font-medium tracking-normal text-muted">
      {title}
    </h2>
    <ol className="list-decimal space-y-1 pl-6 text-lg font-semibold">
      {names.map((name) => (
        <li key={name} className="break-words">
          {name}
        </li>
      ))}
    </ol>
  </div>
);

/** A closed list for checking how the comments were read. */
const CheckList = ({
  title,
  rows,
}: {
  title: string;
  rows: readonly { name: string; note?: string }[];
}) =>
  rows.length > 0 && (
    <details className="rounded-lg border border-border">
      <summary className="cursor-pointer px-3 py-2 text-sm font-medium">
        {title}
      </summary>
      <ul className="max-h-72 divide-y divide-dashed divide-border overflow-auto border-t border-border px-3 text-sm">
        {rows.slice(0, SHOWN).map((row, index) => (
          <li
            key={index}
            className="flex flex-wrap justify-between gap-x-4 py-1.5"
          >
            <span className="min-w-0 break-words">{row.name}</span>
            {row.note && <span className="text-muted">{row.note}</span>}
          </li>
        ))}
      </ul>
      {rows.length > SHOWN && (
        <p className="border-t border-border px-3 py-2 text-xs text-muted">
          The first {SHOWN} of {formatNumber(rows.length)} are shown.
        </p>
      )}
    </details>
  );

/** Giveaway picker: reads pasted comments, applies the rules and draws winners that others can check. */
const GiveawayPicker = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [words, setWords] = useState("");
  const [tags, setTags] = useState(0);
  const [excluded, setExcluded] = useState("");
  const [perComment, setPerComment] = useState(false);
  const [winners, setWinners] = useState(1);
  const [backups, setBackups] = useState(1);
  const [typedCode, setTypedCode] = useState("");
  const [draw, setDraw] = useState<Finished>();
  const [error, setError] = useState<string>();

  const { layout, comments } = useMemo(() => readComments(text), [text]);
  const field = useMemo(
    () =>
      gatherPeople(comments, {
        words: readList(words),
        tags,
        excluded: readList(excluded),
        perComment,
      }),
    [comments, words, tags, excluded, perComment],
  );
  const { people, chances, leftOut } = field;
  const code = typedCode.trim();
  const from = useMemo(
    () => people.map((person) => `${person.key} ${person.chances}`).join("\n"),
    [people],
  );

  /** Draws from the people shown, with the typed code or a new random one. */
  const run = async () => {
    const used = code || makeCode();
    try {
      const result = await drawWinners(people, used, winners, backups);
      setDraw({
        ...result,
        code: used,
        people: people.length,
        chances,
        from,
        at: new Date(),
      });
      setError(undefined);
    } catch {
      setError("The draw didn't work. Reload the page and try again.");
    }
  };

  return (
    <div className="space-y-5">
      <DataInput
        source={source}
        label="Comments or names"
        accept="text/*,.txt,.csv,.tsv"
        placeholder={"@name and the comment, one per line…"}
        sample={SAMPLE}
        compact
      />

      <fieldset className="space-y-4">
        <legend className="mb-2 text-sm font-semibold">Who takes part</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Comment must contain"
            hint="A word or hashtag. With several, separated by commas, one is enough."
            placeholder="#giveaway"
            value={words}
            onChange={setWords}
          />
          <TextField
            label="Can't win"
            hint="Your own account, your team, earlier winners."
            placeholder="@your_shop, @teammate"
            value={excluded}
            onChange={setExcluded}
          />
        </div>
        <OptionBar>
          <WholeNumberInput
            label="Friends mentioned, at least"
            value={tags}
            min={0}
            max={20}
            onChange={setTags}
          />
          <Checkbox
            label="Every comment is a chance"
            checked={perComment}
            onChange={(event) => setPerComment(event.target.checked)}
          />
        </OptionBar>
        {tags > 0 && (
          <p className="text-sm text-warning">
            On Facebook, Pages, groups and events may not require people to tag
            others or to share a promotion.
          </p>
        )}
      </fieldset>

      {comments.length > 0 && (
        <div className="space-y-2">
          <p role="status" className="text-sm">
            <strong>
              {plural(people.length, "person takes", "people take")} part
            </strong>
            {perComment && `, with ${plural(chances, "chance")}`}
            {leftOut.length > 0 &&
              `. ${plural(leftOut.length, "comment")} left out`}
            . <span className="text-muted">{LAYOUTS[layout]}</span>
          </p>
          <CheckList
            title="Check who takes part"
            rows={people.map((person) => ({
              name: person.name,
              note: perComment ? plural(person.chances, "chance") : undefined,
            }))}
          />
          <CheckList
            title="Check what was left out"
            rows={leftOut.map(({ name, text: comment, reason }) => ({
              name: comment ? `${name}: ${comment.slice(0, 80)}` : name,
              note: REASONS[reason],
            }))}
          />
        </div>
      )}

      <OptionBar>
        <WholeNumberInput
          label="Winners"
          value={winners}
          min={1}
          max={1000}
          onChange={setWinners}
        />
        <WholeNumberInput
          label="Backups"
          value={backups}
          min={0}
          max={1000}
          onChange={setBackups}
        />
      </OptionBar>
      <TextField
        label="Draw code (optional)"
        hint="Leave it empty for a random one. To check an earlier draw, enter its code with the same list and rules."
        className="max-w-md"
        value={typedCode}
        maxLength={100}
        spellCheck={false}
        onChange={setTypedCode}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={run} disabled={!people.length}>
          <Gift aria-hidden="true" />
          {draw && !code ? "Draw again" : "Draw winners"}
        </Button>
        <StatusLine error={error} />
      </div>

      {draw && (
        <section aria-live="polite" className="space-y-3">
          {draw.from !== from && (
            <p className="text-sm text-warning">
              The list or the rules have changed since this draw.
            </p>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            <Names
              title={draw.winners.length === 1 ? "Winner" : "Winners"}
              names={draw.winners}
            />
            {draw.backups.length > 0 && (
              <Names title="Backups, in order" names={draw.backups} />
            )}
          </div>
          <p className="text-sm text-muted">
            Drawn on {when.format(draw.at)} from{" "}
            {plural(draw.people, "person", "people")}. Draw code{" "}
            <code className="font-mono text-foreground">{draw.code}</code>, list
            check <code className="font-mono text-foreground">{draw.list}</code>
            .
          </p>
          <CopyButton value={writeRecord(draw)} label="Copy result" />
        </section>
      )}
    </div>
  );
};

export default GiveawayPicker;
