"use client";

import { useState } from "react";
import { ListPlus, Plus, X } from "lucide-react";

import { CalculatorLayout, ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { MONTH_NAMES, todayIso } from "@/lib/dates";
import { CopyFormattedButton } from "@/tools/text/_kit/markdown-preview";

import {
  inText,
  KINDS,
  LIST_NAMES,
  listHtml,
  missingParts,
  reference,
  sortReferences,
  STYLES,
  toHtml,
  toPlain,
  toRuns,
  toSentenceCase,
  type KindId,
  type PartDate,
  type Person,
  type Source,
  type StyleId,
} from "./logic";
import { blankSource, SAMPLES } from "./samples";

const STYLE_OPTIONS = STYLES.map(({ id, name }) => ({
  value: id,
  label: name,
}));
const KIND_OPTIONS = KINDS.map(({ id, name }) => ({ value: id, label: name }));
const MONTH_OPTIONS = [
  { value: "0", label: "None" },
  ...MONTH_NAMES.map((name, index) => ({
    value: String(index + 1),
    label: name,
  })),
];

const MOST_PEOPLE = 25;
const MOST_SOURCES = 200;

/** What the title and container are called for each kind of source. */
const LABELS: Readonly<Record<KindId, { title: string; container?: string }>> =
  {
    web: { title: "Page title", container: "Website name" },
    book: { title: "Book title" },
    chapter: { title: "Chapter title", container: "Book title" },
    journal: { title: "Article title", container: "Journal" },
    news: { title: "Article title", container: "Newspaper or magazine" },
    video: { title: "Video title", container: "Website name" },
  };

/** Shows a reference with its italics. */
const Marked = ({ text }: { text: string }) =>
  toRuns(text).map((run, index) =>
    run.italic ? <i key={index}>{run.text}</i> : run.text,
  );

/** Fields for one or more people. */
const PeopleFields = ({
  label,
  people,
  onChange,
}: {
  label: string;
  people: readonly Person[];
  onChange: (people: Person[]) => void;
}) => {
  /** Changes one person. */
  const change = (at: number, patch: Partial<Person>) =>
    onChange(
      people.map((person, index) =>
        index === at ? { ...person, ...patch } : person,
      ),
    );

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">{label}s</legend>
      {people.map((person, index) => (
        <div key={index} className="flex items-end gap-2">
          <TextField
            label="First names"
            className="min-w-0 flex-1"
            value={person.first}
            maxLength={100}
            onChange={(first) => change(index, { first })}
          />
          <TextField
            label="Last name"
            className="min-w-0 flex-1"
            value={person.last}
            maxLength={200}
            onChange={(last) => change(index, { last })}
          />
          {people.length > 1 && (
            <Button
              variant="ghost"
              size="icon"
              className="mb-1"
              aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
              onClick={() => onChange(people.filter((_, at) => at !== index))}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={people.length >= MOST_PEOPLE}
          onClick={() => onChange([...people, { first: "", last: "" }])}
        >
          <Plus aria-hidden="true" />
          Add {label === "Editor" ? "an editor" : "an author"}
        </Button>
        <p className="text-xs text-muted">
          For an organisation, use Last name only.
        </p>
      </div>
    </fieldset>
  );
};

/** Fields for a date whose month and day may be unknown. */
const DateFields = ({
  label,
  date,
  yearOnly,
  onChange,
}: {
  label: string;
  date: PartDate;
  yearOnly?: boolean;
  onChange: (date: PartDate) => void;
}) => (
  <fieldset>
    <legend className="mb-2 text-sm font-medium">{label}</legend>
    <div className="grid grid-cols-[1fr_1.5fr_1fr] gap-3">
      <TextField
        label="Year"
        inputMode="numeric"
        maxLength={10}
        value={date.year}
        onChange={(year) => onChange({ ...date, year })}
      />
      {!yearOnly && (
        <>
          <SelectField
            label="Month"
            options={MONTH_OPTIONS}
            value={String(date.month)}
            onChange={(month) => onChange({ ...date, month: Number(month) })}
          />
          <NumberField
            label="Day"
            value={date.day}
            onChange={(day) => onChange({ ...date, day: day.slice(0, 2) })}
          />
        </>
      )}
    </div>
  </fieldset>
);

/** Builds references and in-text citations from details typed in by hand, and keeps a list of them. */
const CitationGenerator = () => {
  const [style, setStyle] = useState<StyleId>("apa");
  const [kind, setKind] = useState<KindId>("web");
  // Until something is typed, a real source shows what each field is for.
  const [typed, setTyped] = useState<Source>();
  const [page, setPage] = useState("");
  const [list, setList] = useState<{ id: number; source: Source }[]>([]);

  const source = typed ? { ...typed, kind } : SAMPLES[kind];
  /** Changes some details of the source. */
  const change = (patch: Partial<Source>) => setTyped({ ...source, ...patch });
  /** Empties the form. */
  const clear = () => {
    setTyped(blankSource(kind));
    setPage("");
  };

  const ready = source.title.trim() !== "";
  const text = reference(source, style);
  const cited = inText(source, style, page);
  const missing = missingParts(source);
  const labels = LABELS[kind];
  const paged = kind === "journal" || kind === "chapter" || kind === "news";
  const online = kind === "web" || kind === "video" || kind === "news";
  const entries = sortReferences(
    list.map((item) => ({
      id: item.id,
      text: reference(item.source, style),
    })),
  );

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Style"
              options={STYLE_OPTIONS}
              value={style}
              onChange={(next) => setStyle(next as StyleId)}
            />
            <SelectField
              label="Source"
              options={KIND_OPTIONS}
              value={kind}
              onChange={(next) => setKind(next as KindId)}
            />
          </div>
          <PeopleFields
            label="Author"
            people={source.authors}
            onChange={(authors) => change({ authors })}
          />
          <div className="space-y-2">
            <TextField
              label={labels.title}
              value={source.title}
              maxLength={500}
              onChange={(title) => change({ title })}
              hint={
                style === "apa"
                  ? "APA wants capitals only for the first word, after a colon and in names."
                  : undefined
              }
            />
            <Button
              variant="ghost"
              size="sm"
              disabled={!ready}
              onClick={() => change({ title: toSentenceCase(source.title) })}
            >
              Use sentence case, then fix names
            </Button>
          </div>
          {labels.container && (
            <TextField
              label={labels.container}
              value={source.container}
              maxLength={300}
              onChange={(container) => change({ container })}
            />
          )}
          {kind === "chapter" && (
            <PeopleFields
              label="Editor"
              people={source.editors}
              onChange={(editors) => change({ editors })}
            />
          )}
          {(kind === "book" || kind === "chapter") && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Publisher"
                value={source.publisher}
                maxLength={200}
                onChange={(publisher) => change({ publisher })}
              />
              <TextField
                label="Edition"
                hint="Only from the second on, such as 2"
                value={source.edition}
                maxLength={40}
                onChange={(edition) => change({ edition })}
              />
            </div>
          )}
          {kind === "journal" && (
            <div className="grid grid-cols-2 gap-4">
              <TextField
                label="Volume"
                value={source.volume}
                maxLength={30}
                onChange={(volume) => change({ volume })}
              />
              <TextField
                label="Issue"
                value={source.issue}
                maxLength={30}
                onChange={(issue) => change({ issue })}
              />
            </div>
          )}
          <DateFields
            label="Published"
            date={source.date}
            yearOnly={
              kind === "book" || kind === "chapter" || kind === "journal"
            }
            onChange={(date) => change({ date })}
          />
          {paged && (
            <TextField
              label="Pages"
              hint={
                kind === "news"
                  ? "For a printed copy"
                  : "First and last, such as 117-143"
              }
              value={source.pages}
              maxLength={60}
              onChange={(pages) => change({ pages })}
            />
          )}
          <TextField
            label={online ? "Web address" : "DOI or web address"}
            hint={online ? undefined : "Leave blank for a printed copy"}
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            value={source.link}
            maxLength={2000}
            onChange={(link) => change({ link })}
          />
          <div className="space-y-2">
            <DateFields
              label="Date you read it online"
              date={source.accessed}
              onChange={(accessed) => change({ accessed })}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const [year, month, day] = todayIso().split("-");
                change({
                  accessed: {
                    year,
                    month: Number(month),
                    day: String(Number(day)),
                  },
                });
              }}
            >
              Use today
            </Button>
          </div>
          <TextField
            label="Page you quote"
            hint="Optional, for the citation in your text"
            value={page}
            maxLength={40}
            onChange={setPage}
          />
          <Button variant="ghost" size="sm" onClick={clear}>
            Clear the form
          </Button>
        </>
      }
      results={
        <>
          {ready ? (
            <>
              <section
                aria-label="Reference"
                className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
              >
                <h2 className="font-sans text-sm font-normal tracking-normal text-muted">
                  For your {LIST_NAMES[style].toLowerCase()}
                </h2>
                <p role="status" className="leading-relaxed break-words">
                  <Marked text={text} />
                </p>
                <div className="flex flex-wrap gap-2">
                  <CopyFormattedButton
                    html={toHtml(text)}
                    plain={toPlain(text)}
                  />
                  <CopyButton value={toPlain(text)} label="Copy plain" />
                </div>
              </section>
              {missing.length > 0 && (
                <p className="text-sm text-muted">
                  Not filled in: {missing.join(", ")}. If your source has none,
                  that is fine.
                </p>
              )}
              <dl className="space-y-3">
                {cited.map((item) => (
                  <div key={item.label}>
                    <dt className="text-sm text-muted">{item.label}</dt>
                    <dd className="mt-1 flex items-start justify-between gap-3">
                      <span className="min-w-0 leading-relaxed break-words">
                        <Marked text={item.text} />
                      </span>
                      <CopyFormattedButton
                        html={toHtml(item.text)}
                        plain={toPlain(item.text)}
                      />
                    </dd>
                  </div>
                ))}
              </dl>
              <Button
                disabled={list.length >= MOST_SOURCES}
                onClick={() => {
                  setList((current) => [
                    ...current,
                    {
                      id: Math.max(0, ...current.map(({ id }) => id)) + 1,
                      source,
                    },
                  ]);
                  clear();
                }}
              >
                <ListPlus aria-hidden="true" />
                Add to my list
              </Button>
            </>
          ) : (
            <ResultEmpty>Enter at least a title</ResultEmpty>
          )}
          {entries.length > 0 && (
            <section
              aria-label={LIST_NAMES[style]}
              className="space-y-4 rounded-card border border-border bg-surface p-4"
            >
              <h2 className="font-sans text-sm font-semibold tracking-normal">
                {LIST_NAMES[style]} ({entries.length})
              </h2>
              <ol className="space-y-3 text-sm">
                {entries.map((entry) => (
                  <li key={entry.id} className="flex items-start gap-2">
                    <p className="min-w-0 flex-1 pl-6 -indent-6 leading-relaxed break-words">
                      <Marked text={entry.text} />
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${toPlain(entry.text).slice(0, 40)}`}
                      onClick={() =>
                        setList((current) =>
                          current.filter(({ id }) => id !== entry.id),
                        )
                      }
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2">
                <CopyFormattedButton
                  html={listHtml(entries.map((entry) => entry.text))}
                  plain={entries.map((entry) => toPlain(entry.text)).join("\n")}
                />
              </div>
              <p className="text-xs text-muted">
                The list isn&apos;t saved. Copy it before you close the page.
              </p>
            </section>
          )}
        </>
      }
    />
  );
};

export default CitationGenerator;
