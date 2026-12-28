"use client";

import { useMemo } from "react";

import { CheckList } from "@/components/tool/check-list";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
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
  checkOffer,
  exampleOffer,
  KINDS,
  PF_CHOICES,
  restoreOffer,
  SKILLS,
  TERMS,
  writeOffer,
  type Offer,
} from "./logic";

/** Writes offer and appointment letters with a salary table. */
const OfferLetterGenerator = () => {
  const work = useWork("offer-letter-generator", exampleOffer, restoreOffer);
  const { work: offer, change } = work;
  const letter = useMemo(() => writeOffer(offer), [offer]);
  const checks = useMemo(() => checkOffer(offer, letter), [offer, letter]);
  const isIntern = offer.term === "intern";

  return (
    <div className="space-y-6">
      <WorkBar work={work} />
      <SegmentedControl
        label="Kind of letter"
        options={KINDS}
        value={offer.kind}
        onChange={(kind) => change({ kind })}
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Section title="Person and position" open>
            <Pair>
              <TextField
                label="Name"
                value={offer.name}
                maxLength={200}
                onChange={(name) => change({ name })}
              />
              <TextField
                label="Job title"
                value={offer.title}
                maxLength={200}
                onChange={(title) => change({ title })}
              />
            </Pair>
            <TextField
              label="Their address"
              rows={2}
              value={offer.address}
              maxLength={500}
              onChange={(address) => change({ address })}
            />
            <Pair>
              <TextField
                label="Team"
                value={offer.department}
                maxLength={200}
                onChange={(department) => change({ department })}
              />
              <TextField
                label="Place of work"
                value={offer.place}
                maxLength={200}
                onChange={(place) => change({ place })}
              />
              <TextField
                label="Reports to"
                value={offer.manager}
                maxLength={200}
                onChange={(manager) => change({ manager })}
              />
              <SelectField
                label="Type of employment"
                value={offer.term}
                onChange={(term) => change({ term: term as Offer["term"] })}
                options={[...TERMS]}
              />
              <DateField
                label="First day"
                value={offer.start}
                onChange={(start) => change({ start })}
              />
              {offer.term !== "regular" && (
                <DateField
                  label="Last day"
                  value={offer.end}
                  onChange={(end) => change({ end })}
                />
              )}
            </Pair>
            <TextField
              label="Main duties"
              rows={3}
              value={offer.duties}
              maxLength={3000}
              onChange={(duties) => change({ duties })}
            />
          </Section>

          <Section title="Pay" open>
            {isIntern ? (
              <NumberField
                label="Stipend a month"
                prefix="₹"
                value={offer.stipend}
                onChange={(stipend) => change({ stipend })}
              />
            ) : (
              <>
                <Pair>
                  <NumberField
                    label="CTC a year"
                    prefix="₹"
                    value={offer.ctc}
                    onChange={(ctc) => change({ ctc })}
                  />
                  <NumberField
                    label="Of that, variable pay"
                    prefix="₹"
                    placeholder="0"
                    value={offer.variable}
                    onChange={(variable) => change({ variable })}
                  />
                  <NumberField
                    label="Basic pay"
                    suffix="%"
                    hint="Of the fixed CTC"
                    value={offer.basicPercent}
                    onChange={(basicPercent) => change({ basicPercent })}
                  />
                  <NumberField
                    label="HRA"
                    suffix="%"
                    hint="Of the basic pay"
                    value={offer.hraPercent}
                    onChange={(hraPercent) => change({ hraPercent })}
                  />
                </Pair>
                <SelectField
                  label="Employer's PF"
                  value={offer.pf}
                  onChange={(pf) => change({ pf: pf as Offer["pf"] })}
                  options={[...PF_CHOICES]}
                />
                <Checkbox
                  label="The CTC includes gratuity"
                  checked={offer.hasGratuity}
                  onChange={(event) =>
                    change({ hasGratuity: event.target.checked })
                  }
                />
              </>
            )}
          </Section>

          <Section title="Terms and dates">
            <Pair>
              <DateField
                label="Date of the letter"
                value={offer.date}
                onChange={(date) => change({ date })}
              />
              <TextField
                label="Reference"
                value={offer.reference}
                maxLength={200}
                onChange={(reference) => change({ reference })}
              />
              {offer.kind === "offer" && (
                <DateField
                  label="Accept by"
                  value={offer.acceptBy}
                  onChange={(acceptBy) => change({ acceptBy })}
                />
              )}
              {!isIntern && (
                <NumberField
                  label="Probation"
                  suffix="months"
                  hint="Blank for none"
                  value={offer.probation}
                  onChange={(probation) => change({ probation })}
                />
              )}
              <NumberField
                label="Notice"
                suffix="days"
                value={offer.notice}
                onChange={(notice) => change({ notice })}
              />
            </Pair>
            <TextField
              label="Working hours"
              value={offer.hours}
              maxLength={200}
              onChange={(hours) => change({ hours })}
            />
            <TextField
              label="Further terms"
              hint="Leave policy, confidentiality, equipment. An empty line starts a new paragraph."
              rows={4}
              value={offer.extra}
              maxLength={10_000}
              onChange={(extra) => change({ extra })}
            />
            <Checkbox
              label="Ask for proof of identity and qualifications"
              checked={offer.needsPapers}
              onChange={(event) =>
                change({ needsPapers: event.target.checked })
              }
            />
          </Section>

          {offer.kind === "appointment" && (
            <Section title="Particulars for the appointment" open>
              <Pair>
                <DateField
                  label="Date of birth"
                  value={offer.born}
                  onChange={(born) => change({ born })}
                />
                <TextField
                  label="Father's or mother's name"
                  value={offer.parent}
                  maxLength={200}
                  onChange={(parent) => change({ parent })}
                />
                <TextField
                  label="Your Labour Identification Number"
                  value={offer.labourId}
                  maxLength={200}
                  onChange={(labourId) => change({ labourId })}
                />
                <TextField
                  label="Their UAN or insurance number"
                  hint="Leave it out if there is none yet"
                  value={offer.uan}
                  maxLength={200}
                  onChange={(uan) => change({ uan })}
                />
                <SelectField
                  label="Category of skill"
                  value={offer.skill}
                  onChange={(skill) => change({ skill })}
                  options={SKILLS.map((value) => ({ value, label: value }))}
                />
              </Pair>
              <div className="flex flex-col items-start gap-3">
                <Checkbox
                  label="ESIC applies"
                  checked={offer.hasInsurance}
                  onChange={(event) =>
                    change({ hasInsurance: event.target.checked })
                  }
                />
                <Checkbox
                  label="Add the line on maternity benefit"
                  checked={offer.hasMaternity}
                  onChange={(event) =>
                    change({ hasMaternity: event.target.checked })
                  }
                />
              </div>
              <p className="text-xs leading-relaxed text-muted">
                The letter leaves a line for the Aadhaar number, which the
                employee fills in by hand if they agree.
              </p>
            </Section>
          )}

          <SenderFields
            sender={offer.sender}
            onChange={(sender) => change({ sender })}
          />
        </div>

        <div className="min-w-0 space-y-4">
          <CheckList checks={checks} />
          <LetterOutput
            letter={letter}
            filename={
              fileNameOf(
                `${offer.kind === "offer" ? "Offer letter" : "Appointment letter"} ${offer.name}`.trim(),
              ) || "letter"
            }
          />
        </div>
      </div>
    </div>
  );
};

export default OfferLetterGenerator;
