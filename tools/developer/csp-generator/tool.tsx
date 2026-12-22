"use client";

import { useMemo, useState } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { NoteList } from "../_kit/note-list";
import { DIRECTIVES, PRESETS, SERVICES } from "./data";
import {
  addService,
  checkPolicy,
  exportPolicy,
  FORMATS,
  hasService,
  isFlag,
  readPolicy,
  setSources,
  writePolicy,
  type Finding,
  type Format,
  type Policy,
} from "./logic";

const ICONS = {
  danger: <CircleAlert className="text-danger" aria-label="Problem" />,
  warning: <TriangleAlert className="text-warning" aria-label="Improve" />,
  info: <Info className="text-muted" aria-label="Good to know" />,
} as const;

/** What the check found, or a line that says all is well. */
const FindingList = ({ findings }: { findings: readonly Finding[] }) =>
  findings.length ? (
    <ul className="divide-y divide-border rounded-lg border border-border text-sm">
      {findings.map(({ level, text }) => (
        <li
          key={text}
          className="flex items-start gap-2.5 px-3 py-2 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {ICONS[level]}
          <span className="min-w-0 break-words">{text}</span>
        </li>
      ))}
    </ul>
  ) : (
    <p className="flex items-center gap-1.5 text-sm text-success">
      <CircleCheck className="size-4" aria-hidden="true" />
      No common mistakes found
    </p>
  );

/** One directive with its sources; typing changes the policy when the field is left or Enter is pressed. */
const DirectiveRow = ({
  name,
  sources,
  onChange,
  onRemove,
}: {
  name: string;
  sources: readonly string[];
  onChange: (sources: string[]) => void;
  onRemove: () => void;
}) => {
  const written = sources.join(" ");
  const [draft, setDraft] = useState<string | null>(null);
  /** Uses what was typed. */
  const apply = () => {
    if (draft !== null) onChange(draft.split(/\s+/).filter(Boolean));
    setDraft(null);
  };
  return (
    <li className="grid items-center gap-x-4 gap-y-1.5 px-3 py-2.5 sm:grid-cols-[15rem_1fr]">
      <div>
        <p className="font-mono text-[13px] font-semibold">{name}</p>
        <p className="text-xs text-muted">
          {DIRECTIVES[name] ?? "Not a known directive"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {isFlag(name) ? (
          <span className="flex-1 text-sm text-muted">Switched on</span>
        ) : (
          <Input
            aria-label={`Sources for ${name}`}
            value={draft ?? written}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={apply}
            onKeyDown={(event) => {
              if (event.key === "Enter") apply();
            }}
            className="min-w-0 flex-1 font-mono text-[13px]"
            spellCheck={false}
            autoCapitalize="off"
          />
        )}
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Remove ${name}`}
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
};

/** Builds, reads and checks a Content Security Policy. */
const CspGenerator = () => {
  const [text, setText] = useState<string>(PRESETS.start);
  const [format, setFormat] = useState<Format>("header");
  const [reportOnly, setReportOnly] = useState(true);
  const policy = useMemo(() => readPolicy(text), [text]);
  const findings = useMemo(
    () => (policy.length ? checkPolicy(policy) : []),
    [policy],
  );
  const output = useMemo(
    () =>
      policy.length
        ? exportPolicy(policy, format, reportOnly)
        : { text: "", notes: [] },
    [policy, format, reportOnly],
  );
  const missing = Object.keys(DIRECTIVES).filter(
    (name) => !policy.some((item) => item.name === name),
  );
  /** Replaces the policy. */
  const update = (next: Policy) => setText(writePolicy(next));

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <TextField
          label="Policy"
          value={text}
          onChange={setText}
          rows={4}
          placeholder="Paste a policy, or start from one below"
          hint="Paste an existing policy or header line to check it."
          spellCheck={false}
          autoCapitalize="off"
          className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setText(PRESETS.start)}
          >
            Start for a website
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setText(PRESETS.api)}
          >
            Start for an API
          </Button>
        </div>
      </div>

      {policy.length > 0 && (
        <>
          <section className="space-y-3" aria-labelledby="check">
            <h3 id="check" className="font-display text-lg font-semibold">
              Check
            </h3>
            <FindingList findings={findings} />
          </section>

          <section className="space-y-3" aria-labelledby="rules">
            <h3 id="rules" className="font-display text-lg font-semibold">
              Rules
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Allow</span>
              {SERVICES.map((service) => (
                <Button
                  key={service.name}
                  variant="secondary"
                  size="sm"
                  disabled={hasService(policy, service)}
                  onClick={() => update(addService(policy, service))}
                >
                  {service.name}
                </Button>
              ))}
            </div>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {policy.map(({ name, sources }, index) => (
                <DirectiveRow
                  key={`${name}-${index}`}
                  name={name}
                  sources={sources}
                  onChange={(next) =>
                    update(
                      policy.map((item, i) =>
                        i === index ? { name, sources: next } : item,
                      ),
                    )
                  }
                  onRemove={() => update(policy.filter((_, i) => i !== index))}
                />
              ))}
            </ul>
            <InlineSelect
              label="Add a rule"
              value=""
              options={[
                { value: "", label: "Choose…" },
                ...missing.map((name) => ({ value: name, label: name })),
              ]}
              onChange={(name) =>
                name &&
                update(setSources(policy, name, isFlag(name) ? [] : ["'self'"]))
              }
            />
          </section>

          <section className="space-y-3" aria-labelledby="use">
            <h3 id="use" className="font-display text-lg font-semibold">
              Use it
            </h3>
            <OptionBar>
              <InlineSelect
                label="Write for"
                value={format}
                options={FORMATS}
                onChange={setFormat}
              />
              <Checkbox
                label="Only report, don't block yet"
                checked={reportOnly}
                onChange={(event) => setReportOnly(event.target.checked)}
              />
            </OptionBar>
            <NoteList notes={output.notes} />
            <OutputPanel
              id="csp-output"
              label="Result"
              value={output.text}
              filename="content-security-policy.txt"
              mime="text/plain"
              placeholder=""
            />
          </section>
        </>
      )}
    </div>
  );
};

export default CspGenerator;
