"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";

import { checkDigit, checkList, MOST } from "./logic";

const EXAMPLE = "Acetone 67-64-1\nWater 7732-18-5\nMethanol 67-65-1";
const STATES = {
  valid: "Valid",
  wrong: "Wrong",
  unreadable: "Not a CAS number",
};
/** Rows shown on the page; copying takes all. */
const SHOWN = 500;

/** Checks one CAS number or a pasted list by the check digit. */
const CasNumberValidator = () => {
  const [text, setText] = useState(EXAMPLE);
  const { results, skipped } = checkList(text);
  const [first] = results;
  const valid = results.filter(({ state }) => state === "valid").length;
  const wrong = results.length - valid;
  const body = first?.number.replace(/-/g, "").slice(0, -1) ?? "";

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <TextField
              label="CAS numbers"
              rows={8}
              value={text}
              onChange={setText}
              spellCheck={false}
              hint={`One number or a list of up to ${MOST.toLocaleString("en-US")}. Names and other columns may stay in the lines.`}
            />
            <Button variant="ghost" size="sm" onClick={() => setText("")}>
              <Eraser aria-hidden="true" />
              Clear
            </Button>
          </>
        }
        results={
          results.length === 1 ? (
            <>
              <ResultHero
                label={first.number || first.typed}
                value={STATES[first.state]}
                note={first.note}
                tone={first.state === "valid" ? "good" : "bad"}
              />
              {first.name && (
                <ResultRows
                  rows={[{ label: "In our list as", value: first.name }]}
                />
              )}
              {body && (
                <p className="text-sm leading-relaxed text-muted">
                  {[...body]
                    .reverse()
                    .map((digit, index) => `${digit}×${index + 1}`)
                    .join(" + ")}{" "}
                  ends in {checkDigit(body)}, the check digit.
                </p>
              )}
            </>
          ) : results.length ? (
            <>
              <ResultHero
                label="Numbers with a fitting check digit"
                value={`${valid} of ${results.length}`}
                note={
                  wrong
                    ? `${wrong} to look at again`
                    : "No typing mistake found"
                }
                tone={wrong ? "bad" : "good"}
              />
              {skipped > 0 && (
                <p className="text-sm text-warning">
                  {skipped.toLocaleString("en-US")} more were left out.
                </p>
              )}
            </>
          ) : (
            <ResultEmpty>Enter a CAS number, such as 7732-18-5</ResultEmpty>
          )
        }
      />
      {results.length > 1 && (
        <>
          <FigureTable
            caption="Results"
            head={["CAS number", "Note", "Result", "Name"]}
            wrapColumn={1}
            rows={results
              .slice(0, SHOWN)
              .map(({ number, typed, state, name, note, repeats }) => [
                number || typed.slice(0, 40),
                repeats > 1 ? `${note}; ${repeats} times in the list` : note,
                STATES[state],
                name ?? "–",
              ])}
            note={
              results.length > SHOWN
                ? `The first ${SHOWN} are shown. Copy to get all.`
                : "Names come from our short list of common lab chemicals. A dash only means that we don't have it."
            }
          />
          <CopyButton
            label="Copy for a spreadsheet"
            value={[
              ["CAS number", "Result", "Name", "Note"],
              ...results.map(({ number, typed, state, name, note }) => [
                number || typed.replace(/\t/g, " "),
                STATES[state],
                name ?? "",
                note,
              ]),
            ]
              .map((cells) => cells.join("\t"))
              .join("\n")}
          />
        </>
      )}
    </div>
  );
};

export default CasNumberValidator;
