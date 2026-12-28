"use client";

import { useMemo, useRef, useState } from "react";
import { FolderOpen, Plus, X } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";

import {
  checkText,
  compareWithAd,
  conditionsIn,
  EXAMPLE_AD,
  EXAMPLE_RESUME,
  type Term,
} from "./logic";

/** Loads the file readers in the browser only, which keeps them out of the server. */
const loadReader = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Files are read in the browser."))
    : import("./read-file");

const NEEDS = { must: "Required", nice: "Good to have", "": "" };

/** Lists terms with the line of the ad in which they stand. */
const TermList = ({
  title,
  terms,
  empty,
  onHide,
}: {
  title: string;
  terms: readonly Term[];
  empty: string;
  onHide: (name: string) => void;
}) => (
  <section aria-label={title} className="min-w-0 space-y-2">
    <h2 className="font-sans text-sm font-medium tracking-normal">
      {title} ({terms.length})
    </h2>
    {terms.length ? (
      <ul className="divide-y divide-border rounded-card border border-border">
        {terms.map(({ name, need, inAd, inResume, line }) => (
          <li key={name} className="flex items-start gap-2 px-3 py-2">
            <div className="min-w-0 flex-1 text-sm">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                {name}
                {need && <Badge>{NEEDS[need]}</Badge>}
                <span className="text-xs font-normal text-muted tabular-nums">
                  {inAd > 1 && `${inAd}× in the ad`}
                  {inAd > 1 && inResume > 1 && ", "}
                  {inResume > 1 && `${inResume}× in your resume`}
                </span>
              </p>
              {line && (
                <p className="text-xs wrap-anywhere text-muted">“{line}”</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Leave out ${name}`}
              onClick={() => onHide(name)}
            >
              <X aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-muted">{empty}</p>
    )}
  </section>
);

/** Compares a resume with a job ad and lists what the resume doesn't mention. */
const ResumeKeywordChecker = () => {
  const [ad, setAd] = useState(EXAMPLE_AD);
  const [resume, setResume] = useState(EXAMPLE_RESUME);
  const [file, setFile] = useState("");
  const [error, setError] = useState("");
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [extra, setExtra] = useState<readonly string[]>([]);
  const [typed, setTyped] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const terms = useMemo(
    () =>
      compareWithAd(ad, resume, extra).filter(
        ({ name }) => !hidden.includes(name),
      ),
    [ad, resume, extra, hidden],
  );
  const conditions = useMemo(() => conditionsIn(ad), [ad]);
  const checks = useMemo(
    () => checkText(resume, Boolean(file)),
    [resume, file],
  );
  const missing = terms.filter(({ inResume }) => !inResume);
  const found = terms.filter(({ inResume }) => inResume);

  /** Reads a resume from a file and shows its text. */
  const open = async (chosen: File) => {
    try {
      const { readResume } = await loadReader();
      setResume(await readResume(chosen));
      setFile(chosen.name);
      setError("");
    } catch (problem) {
      setError(
        problem instanceof Error
          ? problem.message
          : "This file couldn't be read.",
      );
    }
  };
  /** Adds a term that wasn't found in the ad. */
  const add = () => {
    const name = typed.trim();
    if (!name) return;
    setExtra([...extra, name]);
    setHidden(hidden.filter((one) => one !== name));
    setTyped("");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <TextField
          label="Job ad"
          hint="Paste the whole ad, with its headings"
          rows={14}
          value={ad}
          maxLength={50_000}
          onChange={(next) => {
            setAd(next);
            setHidden([]);
          }}
        />
        <div className="space-y-2">
          <TextField
            label="Your resume"
            hint={file ? `Text of ${file}` : "Paste the text, or open the file"}
            error={error || undefined}
            rows={14}
            value={resume}
            maxLength={100_000}
            onChange={(next) => {
              setResume(next);
              setFile("");
              setError("");
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => input.current?.click()}
          >
            <FolderOpen aria-hidden="true" />
            Open PDF or Word
          </Button>
          <input
            ref={input}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            aria-label="Open a resume"
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              event.target.value = "";
              if (chosen) void open(chosen);
            }}
          />
        </div>
      </div>

      <p className="text-lg font-semibold" aria-live="polite">
        {terms.length
          ? `Your resume names ${found.length} of ${terms.length} terms from the ad.`
          : "No skills were found in the ad yet."}
      </p>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <TermList
            title="Not in your resume"
            terms={missing}
            empty="Nothing is missing."
            onHide={(name) => setHidden([...hidden, name])}
          />
          {missing.length > 0 && (
            <CopyButton
              value={missing.map(({ name }) => name).join("\n")}
              label="Copy list"
            />
          )}
          <p className="text-xs leading-relaxed text-muted">
            Add only what is true. If you have done it under another name, use
            the word of the ad.
          </p>
        </div>
        <TermList
          title="In your resume"
          terms={found}
          empty="No term of the ad was found."
          onHide={(name) => setHidden([...hidden, name])}
        />
      </div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <TextField
          label="Look for another term"
          value={typed}
          maxLength={60}
          onChange={setTyped}
          className="w-64"
        />
        <Button type="submit" variant="secondary">
          <Plus aria-hidden="true" />
          Add
        </Button>
      </form>
      {conditions.length > 0 && (
        <section aria-label="Read these yourself" className="space-y-2">
          <h2 className="font-sans text-sm font-medium tracking-normal">
            Read these yourself
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {conditions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}
      <CheckList title="Can your resume be read?" checks={checks} />
    </div>
  );
};

export default ResumeKeywordChecker;
