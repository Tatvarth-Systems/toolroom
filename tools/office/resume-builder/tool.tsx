"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Undo2, X } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { parseDay, todayIso } from "@/lib/dates";
import { Pair, Section } from "@/tools/business/_documents/fields";

import { fileNameOf } from "../_kit/file-name";
import { useWork } from "../_kit/use-work";
import { freeId } from "../_kit/work";
import { WorkBar } from "../_kit/work-bar";
import {
  checkResume,
  DESIGNS,
  emptyResume,
  exampleResume,
  MOST_ENTRIES,
  restoreResume,
  writeResume,
  type Entry,
  type Resume,
} from "./logic";
import { ResumeOutput } from "./output";

/** Edits a list of jobs, courses of study or projects. */
const Entries = ({
  entries,
  onChange,
  words,
}: {
  entries: readonly Entry[];
  onChange: (entries: Entry[]) => void;
  /** Labels for this kind of entry. */
  words: { add: string; title: string; place: string; points: string };
}) => {
  /** Changes one entry. */
  const set = (id: string, patch: Partial<Entry>) =>
    onChange(
      entries.map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry,
      ),
    );
  /** Swaps an entry with the one above or below. */
  const move = (index: number, by: -1 | 1) => {
    const next = [...entries];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };
  return (
    <div className="space-y-4">
      {entries.map((entry, index) => {
        const name = entry.title || "this entry";
        return (
          <fieldset
            key={entry.id}
            className="space-y-3 rounded-lg border border-border p-3"
          >
            <legend className="sr-only">{name}</legend>
            <Pair>
              <TextField
                label={words.title}
                value={entry.title}
                maxLength={200}
                onChange={(title) => set(entry.id, { title })}
              />
              <TextField
                label={words.place}
                value={entry.place}
                maxLength={200}
                onChange={(place) => set(entry.id, { place })}
              />
              <TextField
                label="From"
                placeholder="Jul 2024"
                value={entry.from}
                maxLength={30}
                onChange={(from) => set(entry.id, { from })}
              />
              <TextField
                label="To"
                placeholder="Present"
                value={entry.to}
                maxLength={30}
                onChange={(to) => set(entry.id, { to })}
              />
            </Pair>
            <TextField
              label={words.points}
              hint="One on each line"
              rows={3}
              value={entry.points}
              maxLength={5000}
              onChange={(points) => set(entry.id, { points })}
            />
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Move ${name} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Move ${name} down`}
                disabled={index === entries.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${name}`}
                onClick={() =>
                  onChange(entries.filter(({ id }) => id !== entry.id))
                }
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          </fieldset>
        );
      })}
      <Button
        variant="secondary"
        size="sm"
        disabled={entries.length >= MOST_ENTRIES}
        onClick={() =>
          onChange([
            ...entries,
            {
              id: freeId(entries),
              title: "",
              place: "",
              from: "",
              to: "",
              points: "",
            },
          ])
        }
      >
        <Plus aria-hidden="true" />
        {words.add}
      </Button>
    </div>
  );
};

/** Builds a resume with real text, as PDF or Word. */
const ResumeBuilder = () => {
  const work = useWork("resume-builder", exampleResume, restoreResume);
  const { work: resume, change, replace, ready } = work;
  const [cleared, setCleared] = useState<Resume>();
  const written = useMemo(() => writeResume(resume), [resume]);
  const checks = useMemo(
    () => (ready ? checkResume(resume, parseDay(todayIso()) ?? 0) : []),
    [ready, resume],
  );

  return (
    <div className="space-y-6">
      <WorkBar work={work} />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setCleared(resume);
                replace(emptyResume(resume));
              }}
            >
              <Trash2 aria-hidden="true" />
              Clear all fields
            </Button>
            {cleared && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  replace(cleared);
                  setCleared(undefined);
                }}
              >
                <Undo2 aria-hidden="true" />
                Undo
              </Button>
            )}
          </div>
          <Section title="Name and contact" open>
            <Pair>
              <TextField
                label="Name"
                value={resume.name}
                maxLength={200}
                onChange={(name) => change({ name })}
              />
              <TextField
                label="City"
                value={resume.city}
                maxLength={200}
                onChange={(city) => change({ city })}
              />
              <TextField
                label="Phone"
                inputMode="tel"
                value={resume.phone}
                maxLength={200}
                onChange={(phone) => change({ phone })}
              />
              <TextField
                label="Email"
                inputMode="email"
                autoCapitalize="none"
                value={resume.email}
                maxLength={200}
                onChange={(email) => change({ email })}
              />
            </Pair>
            <TextField
              label="One line about you"
              value={resume.headline}
              maxLength={200}
              onChange={(headline) => change({ headline })}
            />
            <TextField
              label="Links"
              rows={2}
              hint="LinkedIn, portfolio or GitHub, one on each line"
              autoCapitalize="none"
              value={resume.links}
              maxLength={1000}
              onChange={(links) => change({ links })}
            />
            <TextField
              label="Summary"
              rows={4}
              hint="What you do, for whom, and what you look for"
              value={resume.summary}
              maxLength={3000}
              onChange={(summary) => change({ summary })}
            />
          </Section>
          <Section title="Experience" open>
            <Entries
              entries={resume.jobs}
              onChange={(jobs) => change({ jobs })}
              words={{
                add: "Add job",
                title: "Job title",
                place: "Company and city",
                points: "What you did and what came of it",
              }}
            />
          </Section>
          <Section title="Education">
            <Entries
              entries={resume.education}
              onChange={(education) => change({ education })}
              words={{
                add: "Add education",
                title: "Degree or exam",
                place: "College or school",
                points: "Marks, subjects or awards",
              }}
            />
          </Section>
          <Section title="Projects">
            <Entries
              entries={resume.projects}
              onChange={(projects) => change({ projects })}
              words={{
                add: "Add project",
                title: "Project",
                place: "Where, or its web address",
                points: "What you made and how",
              }}
            />
          </Section>
          <Section title="Skills, certificates and languages" open>
            <TextField
              label="Skills"
              rows={3}
              hint="A group on each line, such as Tools: Excel, Tally Prime"
              value={resume.skills}
              maxLength={3000}
              onChange={(skills) => change({ skills })}
            />
            <TextField
              label="Certificates"
              rows={2}
              value={resume.certificates}
              maxLength={3000}
              onChange={(certificates) => change({ certificates })}
            />
            <TextField
              label="Languages"
              value={resume.languages}
              maxLength={500}
              onChange={(languages) => change({ languages })}
            />
          </Section>
          <Section title="Look" open>
            <SegmentedControl
              label="Design"
              options={DESIGNS}
              value={resume.design}
              onChange={(design) => change({ design })}
            />
            {resume.design !== "classic" && (
              <ColorField
                label="Color"
                value={resume.color}
                onChange={(color) => change({ color })}
              />
            )}
            <Checkbox
              label="Education first, for a first job"
              checked={resume.isStarter}
              onChange={(event) => change({ isStarter: event.target.checked })}
            />
          </Section>
        </div>
        <div className="min-w-0 space-y-6">
          <CheckList checks={checks} />
          <ResumeOutput
            written={written}
            look={resume}
            filename={fileNameOf(`${resume.name.trim() || "My"} resume`)}
          />
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
