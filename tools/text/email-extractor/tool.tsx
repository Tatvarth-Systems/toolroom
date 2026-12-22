"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import type { OutputSeparator } from "../_kit/extract";
import { ExtractTool } from "../_kit/extract-tool";
import { formatNumber, plural } from "../_kit/format";
import { InlineText } from "../_kit/inline-text";
import {
  DEFAULT_EMAIL_OPTIONS,
  emailsCsv,
  extractEmails,
  type EmailOptions,
  type EmailSort,
} from "./logic";

const SORTS = [
  { value: "found", label: "As found" },
  { value: "az", label: "A to Z" },
  { value: "domain", label: "By domain" },
] as const satisfies readonly { value: EmailSort; label: string }[];

type CheckKey = "unique" | "lowercase" | "writtenOut";

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "unique", label: "Remove duplicates" },
  { key: "lowercase", label: "Lower case" },
  { key: "writtenOut", label: "Read name [at] site [dot] com" },
];

const SAMPLE = `From: Meera Iyer <meera.iyer@sunrise-exports.example>
To: orders@acmetraders.example; Rahul.Verma@AcmeTraders.example
Cc: accounts@sunrise-exports.example

Hi Rahul,

Please send the revised quote to me and copy our accounts team (accounts@sunrise-exports.example).
For delivery questions, our warehouse lead is vikram [at] sunrise-exports [dot] example.

Do not reply to noreply@notifications.example.`;

/** Extract every email address from text, a document or copied web content, without duplicates. */
const EmailExtractor = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<EmailOptions>(DEFAULT_EMAIL_OPTIONS);
  const [separator, setSeparator] = useState<OutputSeparator>("lines");
  const result = useMemo(() => extractEmails(text, options), [text, options]);

  /** Changes some options. */
  const update = (change: Partial<EmailOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  const repeats = result.found - result.distinct;
  const filtered = result.distinct - result.emails.length;

  return (
    <ExtractTool
      source={source}
      readCopiedHtml
      options={
        <>
          {CHECKS.map(({ key, label }) => (
            <Checkbox
              key={key}
              label={label}
              checked={options[key]}
              onChange={(event) => update({ [key]: event.target.checked })}
            />
          ))}
          <InlineSelect
            label="Order"
            value={options.sort}
            options={SORTS}
            onChange={(sort) => update({ sort })}
          />
          <InlineText
            label="Only with"
            value={options.include}
            onChange={(include) => update({ include })}
            placeholder="e.g. gmail.com"
            className="w-36"
          />
          <InlineText
            label="Leave out"
            value={options.exclude}
            onChange={(exclude) => update({ exclude })}
            placeholder="e.g. noreply"
            className="w-36"
          />
        </>
      }
      input={{
        label: "Text, email or web page",
        placeholder:
          "Paste an email thread, a web page, a document or an export.\nCopying from a page or an email also finds addresses behind links.",
        sample: SAMPLE,
      }}
      items={result.emails.map((email) => email.address)}
      separator={separator}
      onSeparator={setSeparator}
      output={{
        label: "Email addresses",
        placeholder: "Addresses found in your text appear here",
        filename: "email-addresses",
      }}
      csv={() => emailsCsv(result.emails)}
      summary={
        result.found
          ? [
              `${plural(result.emails.length, "address", "addresses")} from ${plural(result.domains, "domain")}`,
              repeats > 0 && `${plural(repeats, "repeat")} removed`,
              filtered > 0 &&
                `${formatNumber(filtered)} left out by your filters`,
            ]
              .filter(Boolean)
              .join(", ")
          : "No email addresses found"
      }
    />
  );
};

export default EmailExtractor;
