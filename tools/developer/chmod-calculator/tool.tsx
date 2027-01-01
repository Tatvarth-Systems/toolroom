"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";

import { NoteList } from "../_kit/note-list";
import { ValueList } from "../_kit/value-list";
import {
  applyUmask,
  describeRights,
  findWarnings,
  PEOPLE,
  PRESETS,
  readMode,
  RIGHTS,
  SPECIALS,
  toAssignment,
  toOctal,
  toSymbolic,
} from "./logic";

const TARGETS = [
  { value: "file", label: "File" },
  { value: "folder", label: "Folder" },
] as const;

/** Works out what new files get from a umask. */
const Umask = () => {
  const [text, setText] = useState("022");
  const modes = applyUmask(text);
  return (
    <section
      className="space-y-3 border-t border-border pt-5"
      aria-labelledby="umask"
    >
      <h3 id="umask" className="font-display text-lg font-semibold">
        What new files get (umask)
      </h3>
      <TextField
        label="umask"
        value={text}
        onChange={setText}
        inputMode="numeric"
        hint="Type umask in a terminal to see yours."
        error={
          modes ? undefined : "Use up to three digits from 0 to 7, such as 022."
        }
        className="max-w-40"
      />
      {modes && (
        <ValueList
          items={[
            {
              label: "New files",
              value: `${toOctal(modes.file)}  ${toSymbolic(modes.file)}`,
            },
            {
              label: "New folders",
              value: `${toOctal(modes.folder)}  ${toSymbolic(modes.folder)}`,
            },
          ]}
        />
      )}
    </section>
  );
};

/** Converts file permissions between digits, letters and check boxes. */
const ChmodCalculator = () => {
  const [mode, setMode] = useState(0o644);
  const [draft, setDraft] = useState("644");
  const [target, setTarget] = useState<"file" | "folder">("file");
  const folder = target === "folder";
  const read = readMode(draft, mode, folder);
  /** Sets the mode from a box or a button. */
  const change = (next: number) => {
    setMode(next);
    setDraft(toOctal(next));
  };
  /** Follows what is typed; letters such as +x wait for Enter, because they build on the current mode. */
  const type = (text: string) => {
    setDraft(text);
    const next = readMode(text, mode, folder);
    if (
      next.ok &&
      !/[-+=]/.test(
        text
          .replace(/^chmod\s+-(?![rwxXst]+\s)\S+/, "")
          .replace(/^[-dlrwxsStT]{9,10}/, ""),
      )
    )
      setMode(next.value);
  };
  /** Applies what was typed. */
  const apply = () => {
    if (read.ok && draft.trim()) change(read.value);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            apply();
          }}
          onBlur={apply}
        >
          <TextField
            label="Permissions"
            value={draft}
            onChange={type}
            hint="755, rwxr-xr-x, a line from ls -l, or a change such as go-w"
            error={draft.trim() && !read.ok ? read.error : undefined}
            spellCheck={false}
            autoCapitalize="off"
          />
        </form>
        <div className="sm:pt-7">
          <SegmentedControl
            label="Applies to"
            value={target}
            options={TARGETS}
            onChange={setTarget}
          />
        </div>
      </div>

      <div className="relative overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-muted text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Who</th>
              {RIGHTS.map(({ label }) => (
                <th key={label} className="px-2 py-2 text-center font-medium">
                  {label}
                </th>
              ))}
              <th className="hidden px-3 py-2 font-medium sm:table-cell">
                Meaning
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {PEOPLE.map(({ id, label, shift }) => (
              <tr key={id}>
                <th scope="row" className="px-3 py-2.5 font-medium">
                  {label}
                  <span className="block text-xs font-normal text-muted sm:hidden">
                    {describeRights(mode, shift, folder)}
                  </span>
                </th>
                {RIGHTS.map((right) => (
                  <td key={right.letter} className="px-2 py-2.5 text-center">
                    <input
                      type="checkbox"
                      aria-label={`${label}: ${right.label}`}
                      checked={Boolean((mode >> shift) & right.bit)}
                      onChange={() => change(mode ^ (right.bit << shift))}
                      className="size-5 accent-accent"
                    />
                  </td>
                ))}
                <td className="hidden px-3 py-2.5 text-muted sm:table-cell">
                  {describeRights(mode, shift, folder)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {SPECIALS.map(({ bit, label, hint }) => (
          <Checkbox
            key={bit}
            label={`${label}: ${hint.charAt(0).toLowerCase()}${hint.slice(1)}`}
            checked={Boolean(mode & bit)}
            onChange={() => change(mode ^ bit)}
          />
        ))}
      </div>

      <ValueList
        items={[
          { label: "Digits", value: toOctal(mode), highlighted: true },
          { label: "Letters", value: toSymbolic(mode) },
          {
            label: "Command",
            value: `chmod ${toOctal(mode)} ${folder ? "folder" : "file"}`,
          },
          {
            label: "With letters",
            value: `chmod ${toAssignment(mode)} ${folder ? "folder" : "file"}`,
          },
        ]}
      />
      <NoteList notes={findWarnings(mode, folder)} />

      <section className="space-y-3" aria-labelledby="common">
        <h3 id="common" className="font-display text-lg font-semibold">
          Common choices
        </h3>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.mode}
              variant="secondary"
              size="sm"
              aria-pressed={preset.mode === mode}
              onClick={() => {
                change(preset.mode);
                setTarget(/folder/i.test(preset.label) ? "folder" : "file");
              }}
            >
              <span className="font-mono">{toOctal(preset.mode)}</span>{" "}
              {preset.label}
            </Button>
          ))}
        </div>
      </section>
      <Umask />
    </div>
  );
};

export default ChmodCalculator;
