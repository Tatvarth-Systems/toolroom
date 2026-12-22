"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { TEMPLATES } from "./data";
import { buildGitignore, checkPath, readRules, type Verdict } from "./logic";

const GROUPS = [...new Set(TEMPLATES.map(({ group }) => group))];

/** Says what Git does with one path, and why. */
const VerdictRow = ({ path, ignored, rule, folder }: Verdict) => (
  <li className="flex items-start gap-2.5 px-3 py-2 text-sm">
    {ignored ? (
      <EyeOff
        className="mt-0.5 size-4 shrink-0 text-muted"
        aria-hidden="true"
      />
    ) : (
      <Eye className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
    )}
    <span className="min-w-0">
      <span className="font-mono text-[13px] break-all">{path}</span>{" "}
      <span className="block text-muted">
        {ignored ? "Ignored" : "Not ignored"}
        {folder && `, because the folder ${folder} is ignored`}
        {rule && (
          <>
            {ignored ? " by " : ", brought back by "}
            line {rule.line}: <code className="break-all">{rule.text}</code>
          </>
        )}
      </span>
    </span>
  </li>
);

/** Builds a .gitignore file from templates and tests paths against it. */
const GitignoreGenerator = () => {
  const [names, setNames] = useState<readonly string[]>([
    "Secrets",
    "Node.js",
    "macOS",
  ]);
  const [extra, setExtra] = useState("");
  const [paths, setPaths] = useState(
    "node_modules/react/index.js\n.env.example\nsrc/index.js",
  );
  const text = useMemo(() => buildGitignore(names, extra), [names, extra]);
  const rules = useMemo(() => readRules(text), [text]);
  const verdicts = useMemo(
    () =>
      [
        ...new Set(
          paths
            .split("\n")
            .map((path) => path.trim())
            .filter(Boolean),
        ),
      ]
        .slice(0, 200)
        .map((path) => checkPath(rules, path)),
    [rules, paths],
  );
  /** Adds or removes a template. */
  const toggle = (name: string) =>
    setNames(
      names.includes(name)
        ? names.filter((item) => item !== name)
        : [...names, name],
    );

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {GROUPS.map((group) => (
          <div
            key={group}
            role="group"
            aria-label={group}
            className="space-y-2"
          >
            <p className="text-sm font-medium text-muted">{group}</p>
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.filter((item) => item.group === group).map(
                ({ name }) => (
                  <Button
                    key={name}
                    variant={names.includes(name) ? "primary" : "secondary"}
                    size="sm"
                    aria-pressed={names.includes(name)}
                    onClick={() => toggle(name)}
                  >
                    {name}
                  </Button>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextField
          label="Your own rules"
          value={extra}
          onChange={setExtra}
          rows={8}
          placeholder={"/private/\n*.bak"}
          hint="Or paste your whole .gitignore here to test it."
          spellCheck={false}
          autoCapitalize="off"
          className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
        />
        <OutputPanel
          id="gitignore-output"
          label=".gitignore"
          value={text}
          filename=".gitignore"
          mime="application/octet-stream"
          placeholder="Choose a template or write a rule"
        />
      </div>
      <section
        className="space-y-3 border-t border-border pt-5"
        aria-labelledby="test-paths"
      >
        <h3 id="test-paths" className="font-display text-lg font-semibold">
          Would Git ignore it?
        </h3>
        <TextField
          label="Files and folders, one per line"
          value={paths}
          onChange={setPaths}
          rows={4}
          hint="Write them from the top of the project. End a folder with a slash."
          spellCheck={false}
          autoCapitalize="off"
          className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
        />
        {verdicts.length > 0 && (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {verdicts.map((verdict) => (
              <VerdictRow key={verdict.path} {...verdict} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default GitignoreGenerator;
