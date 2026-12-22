"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useDataSource } from "@/tools/data/_table/data-input";

import { TextTool } from "../_kit/text-tool";
import { convertCase, isCodeCase, type CaseId } from "./logic";

const WRITING: readonly { id: CaseId; label: string }[] = [
  { id: "sentence", label: "Sentence case" },
  { id: "lower", label: "lower case" },
  { id: "upper", label: "UPPER CASE" },
  { id: "capitalized", label: "Capitalized Case" },
  { id: "title", label: "Title Case" },
  { id: "alternating", label: "aLtErNaTiNg" },
  { id: "inverse", label: "iNVERSE cASE" },
];

const CODE: readonly { id: CaseId; label: string }[] = [
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
  { id: "constant", label: "CONSTANT_CASE" },
  { id: "dot", label: "dot.case" },
  { id: "path", label: "path/case" },
];

/** Cases where words written in capitals on purpose can be kept. */
const KEEPS_ACRONYMS = new Set<CaseId>(["sentence", "capitalized", "title"]);

const SAMPLE = `HOW TO FILE YOUR GST RETURN ON TIME
the GST deadline is the 20th of every month. if you miss it, a late fee applies.`;

/** A row of case buttons; the pressed one is the case in use. */
const CaseButtons = ({
  label,
  cases,
  value,
  onChange,
}: {
  label: string;
  cases: readonly { id: CaseId; label: string }[];
  value: CaseId;
  onChange: (id: CaseId) => void;
}) => (
  <div
    role="group"
    aria-label={label}
    className="flex flex-wrap items-center gap-1.5"
  >
    <span className="mr-1 w-full text-xs font-medium text-muted sm:w-auto">
      {label}
    </span>
    {cases.map((item) => (
      <button
        key={item.id}
        type="button"
        aria-pressed={item.id === value}
        onClick={() => onChange(item.id)}
        className={cn(
          "h-8 cursor-pointer rounded-md border px-3 text-sm transition-colors",
          item.id === value
            ? "border-accent bg-accent-soft font-medium text-foreground"
            : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
          CODE.includes(item) && "font-mono text-[13px]",
        )}
      >
        {item.label}
      </button>
    ))}
  </div>
);

/** Case converter: sentence, lower, upper, title and more, plus programming cases such as camelCase and snake_case. */
const CaseConverter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [caseId, setCaseId] = useState<CaseId>("sentence");
  const [keepAcronyms, setKeepAcronyms] = useState(true);

  const output = useMemo(
    () => convertCase(text, caseId, { keepAcronyms }),
    [text, caseId, keepAcronyms],
  );
  const label = [...WRITING, ...CODE].find((item) => item.id === caseId)?.label;

  return (
    <TextTool
      source={source}
      options={
        <div className="w-full space-y-2.5">
          <CaseButtons
            label="Writing"
            cases={WRITING}
            value={caseId}
            onChange={setCaseId}
          />
          <CaseButtons
            label="Code"
            cases={CODE}
            value={caseId}
            onChange={setCaseId}
          />
          {KEEPS_ACRONYMS.has(caseId) && (
            <Checkbox
              label="Keep words like GST, NASA and iPhone as written"
              checked={keepAcronyms}
              onChange={(event) => setKeepAcronyms(event.target.checked)}
            />
          )}
        </div>
      }
      input={{
        label: "Your text",
        placeholder: "Type or paste text to convert…",
        sample: SAMPLE,
      }}
      output={{
        label: `Result: ${label}`,
        value: output,
        placeholder: "The converted text appears here",
        filename: "converted.txt",
        mono: isCodeCase(caseId),
      }}
    >
      {caseId === "title" && (
        <p className="text-sm text-muted">
          Title Case here follows the Chicago style. For APA, AP or MLA rules,
          use the{" "}
          <Link
            href="/tools/title-case-converter"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Title Case Converter
          </Link>
          .
        </p>
      )}
      {isCodeCase(caseId) && (
        <p className="text-sm text-muted">
          Each line becomes one name, so you can convert a whole list of column
          names or variables at once.
        </p>
      )}
    </TextTool>
  );
};

export default CaseConverter;
