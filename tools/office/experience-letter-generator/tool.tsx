"use client";

import { useMemo } from "react";

import { CheckList } from "@/components/tool/check-list";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { Pair, Section } from "@/tools/business/_documents/fields";

import { fileNameOf } from "../_kit/file-name";
import { LetterOutput } from "../_kit/letter-output";
import { SenderFields } from "../_kit/sender-fields";
import { useWork } from "../_kit/use-work";
import { WorkBar } from "../_kit/work-bar";
import {
  checkLeaver,
  CONDUCTS,
  exampleLeaver,
  KINDS,
  PRONOUNS,
  restoreLeaver,
  writeLeaver,
  type Leaver,
} from "./logic";

/** Writes experience certificates and relieving letters. */
const ExperienceLetterGenerator = () => {
  const work = useWork(
    "experience-letter-generator",
    exampleLeaver,
    restoreLeaver,
  );
  const { work: leaver, change } = work;
  const letter = useMemo(() => writeLeaver(leaver), [leaver]);
  const checks = useMemo(() => checkLeaver(leaver, letter), [leaver, letter]);
  const hasExperience = leaver.kind !== "relieving";
  const hasRelief = leaver.kind !== "experience";

  return (
    <div className="space-y-6">
      <WorkBar work={work} />
      <SegmentedControl
        label="Kind of letter"
        options={KINDS}
        value={leaver.kind}
        onChange={(kind) => change({ kind })}
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Section title="Person and time" open>
            <Pair>
              <TextField
                label="Name"
                value={leaver.name}
                maxLength={200}
                onChange={(name) => change({ name })}
              />
              {hasExperience && (
                <SelectField
                  label="Written about as"
                  value={leaver.pronoun}
                  onChange={(pronoun) =>
                    change({ pronoun: pronoun as Leaver["pronoun"] })
                  }
                  options={[...PRONOUNS]}
                />
              )}
              <TextField
                label="Last job title"
                value={leaver.title}
                maxLength={200}
                onChange={(title) => change({ title })}
              />
              {hasExperience && (
                <TextField
                  label="First job title"
                  hint="If it was another one"
                  value={leaver.firstTitle}
                  maxLength={200}
                  onChange={(firstTitle) => change({ firstTitle })}
                />
              )}
              <TextField
                label="Team"
                value={leaver.department}
                maxLength={200}
                onChange={(department) => change({ department })}
              />
              <TextField
                label="Employee number"
                value={leaver.number}
                maxLength={200}
                onChange={(number) => change({ number })}
              />
              {hasExperience && (
                <DateField
                  label="First working day"
                  value={leaver.from}
                  onChange={(from) => change({ from })}
                />
              )}
              <DateField
                label="Last working day"
                value={leaver.to}
                onChange={(to) => change({ to })}
              />
            </Pair>
          </Section>

          {hasExperience && (
            <Section title="Work and conduct" open>
              <TextField
                label="The work included"
                rows={3}
                value={leaver.duties}
                maxLength={3000}
                onChange={(duties) => change({ duties })}
              />
              <SelectField
                label="Conduct"
                value={leaver.conduct}
                onChange={(conduct) =>
                  change({ conduct: conduct as Leaver["conduct"] })
                }
                options={[...CONDUCTS]}
              />
            </Section>
          )}
          {hasRelief && (
            <Section title="Leaving" open>
              <DateField
                label="Date of the resignation"
                hint="Leave it out if they didn't resign"
                value={leaver.resigned}
                onChange={(resigned) => change({ resigned })}
              />
              <div className="flex flex-col items-start gap-3">
                <Checkbox
                  label="Work and company property were handed over"
                  checked={leaver.hasReturned}
                  onChange={(event) =>
                    change({ hasReturned: event.target.checked })
                  }
                />
                <Checkbox
                  label="All dues have been paid"
                  checked={leaver.isSettled}
                  onChange={(event) =>
                    change({ isSettled: event.target.checked })
                  }
                />
              </div>
            </Section>
          )}
          <Section title="Date and extra text">
            <Pair>
              <DateField
                label="Date of the letter"
                value={leaver.date}
                onChange={(date) => change({ date })}
              />
              <TextField
                label="Reference"
                value={leaver.reference}
                maxLength={200}
                onChange={(reference) => change({ reference })}
              />
            </Pair>
            <TextField
              label="Something to add"
              hint="An empty line starts a new paragraph."
              rows={3}
              value={leaver.extra}
              maxLength={10_000}
              onChange={(extra) => change({ extra })}
            />
          </Section>
          <SenderFields
            sender={leaver.sender}
            onChange={(sender) => change({ sender })}
          />
        </div>

        <div className="min-w-0 space-y-4">
          <CheckList checks={checks} />
          <LetterOutput
            letter={letter}
            filename={
              fileNameOf(
                `${leaver.kind === "relieving" ? "Relieving" : "Experience"} letter ${leaver.name}`.trim(),
              ) || "letter"
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ExperienceLetterGenerator;
