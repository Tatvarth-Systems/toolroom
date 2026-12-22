"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";

import { TextField } from "@/components/ui/text-field";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { ValueList } from "../_kit/value-list";

/** Loads npm's own version library in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const BUMP_NOTES = {
  patch: "Bug fixes only",
  minor: "New features, nothing breaks",
  major: "Something breaks",
  prerelease: "For testing",
} as const;

/** Semantic version calculator: next versions, comparison and npm ranges. */
const SemverCalculator = () => {
  const [current, setCurrent] = useState("1.4.2");
  const [identifier, setIdentifier] = useState("beta");
  const [other, setOther] = useState("");
  const [rangeText, setRangeText] = useState("^1.4.0");
  const [list, setList] = useState(
    "1.3.9 1.4.0 1.4.2 1.10.0 2.0.0-beta.1 2.0.0",
  );

  const logic = useBrowserModule(loadLogic);
  const version = useMemo(
    () => (logic && current.trim() ? logic.readVersion(current) : undefined),
    [logic, current],
  );
  const second = useMemo(
    () => (logic && other.trim() ? logic.readVersion(other) : undefined),
    [logic, other],
  );
  const range = useMemo(
    () => (logic && rangeText.trim() ? logic.readRange(rangeText) : undefined),
    [logic, rangeText],
  );
  const bumps = useMemo(
    () =>
      logic && version?.ok
        ? logic.bumpVersion(
            version.value,
            identifier.replace(/[^\da-z-]/gi, ""),
          )
        : undefined,
    [logic, version, identifier],
  );
  const checks = useMemo(
    () =>
      logic && range?.ok ? logic.checkVersions(list, range.value.range) : [],
    [logic, range, list],
  );

  return (
    <div className="space-y-6">
      <section className="space-y-4" aria-labelledby="next-version">
        <h3 id="next-version" className="font-display text-lg font-semibold">
          Next version
        </h3>
        <div className="grid items-start gap-4 sm:grid-cols-3">
          <TextField
            label="Current version"
            value={current}
            onChange={setCurrent}
            placeholder="1.4.2"
            error={version && !version.ok ? version.error : undefined}
            spellCheck={false}
            autoCapitalize="off"
          />
          <TextField
            label="Pre-release name"
            value={identifier}
            onChange={setIdentifier}
            placeholder="beta"
            spellCheck={false}
            autoCapitalize="off"
          />
          <TextField
            label="Compare with, optional"
            value={other}
            onChange={setOther}
            placeholder="1.10.0"
            error={second && !second.ok ? second.error : undefined}
            spellCheck={false}
            autoCapitalize="off"
          />
        </div>
        {bumps && logic && (
          <ValueList
            items={logic.BUMPS.map((bump) => ({
              label: bump.charAt(0).toUpperCase() + bump.slice(1),
              value: bumps[bump],
              note: <span className="text-xs">{BUMP_NOTES[bump]}</span>,
            }))}
          />
        )}
        {logic && version?.ok && second?.ok && (
          <p role="status" className="text-sm font-medium">
            {logic.compareVersions(version.value, second.value)}
          </p>
        )}
      </section>

      <section
        className="space-y-4 border-t border-border pt-5"
        aria-labelledby="range-check"
      >
        <h3 id="range-check" className="font-display text-lg font-semibold">
          Test a range
        </h3>
        <div className="grid items-start gap-4 sm:grid-cols-[1fr_2fr]">
          <TextField
            label="Range from package.json"
            value={rangeText}
            onChange={setRangeText}
            placeholder="^1.2.3"
            error={range && !range.ok ? range.error : undefined}
            spellCheck={false}
            autoCapitalize="off"
          />
          <TextField
            label="Versions to test"
            value={list}
            onChange={setList}
            rows={2}
            placeholder="1.2.0 1.3.0 2.0.0"
            hint="Separate them with spaces, commas or new lines."
            spellCheck={false}
            autoCapitalize="off"
          />
        </div>
        {range?.ok && (
          <div className="space-y-1 text-sm">
            <p className="font-medium first-letter:uppercase">
              {range.value.words}
            </p>
            <p className="font-mono text-[13px] text-muted">
              {range.value.plain}
            </p>
          </div>
        )}
        {checks.length > 0 && (
          <ul className="divide-y divide-border rounded-lg border border-border text-sm">
            {checks.map(({ text, version: found, fits, reason }) => (
              <li
                key={text}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"
              >
                {fits ? (
                  <Check className="size-4 text-success" aria-hidden="true" />
                ) : (
                  <X className="size-4 text-danger" aria-hidden="true" />
                )}
                <span className="font-mono">{found ?? text}</span>
                <span className="text-muted">
                  {fits ? "Allowed" : "Not allowed"}
                  {reason && `. ${reason}.`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default SemverCalculator;
