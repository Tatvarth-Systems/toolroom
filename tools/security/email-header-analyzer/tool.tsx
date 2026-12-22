"use client";

import { useDeferredValue, useMemo } from "react";
import { CircleCheck, CircleMinus, CircleX } from "lucide-react";

import { cn } from "@/lib/utils";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { ValueList } from "@/tools/developer/_kit/value-list";

import { FindingList } from "../_kit/finding-list";
import {
  formatDelay,
  readEmail,
  type Check,
  type EmailReport,
  type Mailbox,
} from "./logic";
import { SAMPLE } from "./sample";

/** Says in plain words what each check looks at. */
const QUESTIONS: Record<Check["method"], string> = {
  SPF: "Was the sending server allowed to?",
  DKIM: "Is the signature valid?",
  DMARC: "Does it match the visible sender?",
};

/** Writes a name and address the way mail programs do. */
const writeMailbox = ({ name, address }: Mailbox) =>
  name ? `${name} <${address}>` : address;

/** One of the three checks as a small card. */
const CheckCard = ({ check }: { check: Check }) => {
  const { method, result, domain } = check;
  const passed = result === "pass" || result === "bestguesspass";
  const failed = /fail/.test(result);
  const Icon = passed ? CircleCheck : failed ? CircleX : CircleMinus;
  return (
    <li className="rounded-lg border border-border px-4 py-3">
      <p className="flex items-center gap-2 font-semibold">
        <Icon
          className={cn(
            "size-4 shrink-0",
            passed ? "text-success" : failed ? "text-danger" : "text-muted",
          )}
          aria-hidden="true"
        />
        {method}: {result}
      </p>
      <p className="text-sm text-muted">{QUESTIONS[method]}</p>
      {domain && <p className="mt-1 font-mono text-xs break-all">{domain}</p>}
    </li>
  );
};

/** Everything that was read from the headers. */
const Report = ({ report }: { report: EmailReport }) => {
  const { from, replyTo, returnPath, subject, date, checks, hops, checkedBy } =
    report;
  const facts = [
    { label: "From", value: from ? writeMailbox(from) : "" },
    { label: "Reply to", value: replyTo ? writeMailbox(replyTo) : "" },
    { label: "Errors go to", value: returnPath?.address ?? "" },
    { label: "Subject", value: subject },
    { label: "Date", value: date },
  ].filter(({ value }) => value);
  return (
    <div className="space-y-6">
      <FindingList
        findings={report.findings}
        nothing="Nothing in the headers looks wrong. The email can still be a scam, so think about what it asks you to do."
      />
      <section className="space-y-2">
        <h2 className="font-sans text-sm font-medium tracking-normal">
          Checks by {checkedBy || "your mail server"}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {checks.map((check) => (
            <CheckCard key={check.method} check={check} />
          ))}
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="font-sans text-sm font-medium tracking-normal">
          The email
        </h2>
        <ValueList items={facts} />
      </section>
      {hops.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-sans text-sm font-medium tracking-normal">
            The way it took
          </h2>
          <ol className="divide-y divide-border rounded-lg border border-border">
            {hops.map(({ from: sender, by, ip, delay }, index) => (
              <li key={index} className="flex gap-3 px-4 py-2.5 text-sm">
                <span className="w-5 shrink-0 text-muted tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1 break-all">
                  {sender || "Same server"}
                  {ip && <span className="text-muted"> ({ip})</span>}
                  {by && <span className="block text-muted">to {by}</span>}
                </div>
                {delay !== undefined && (
                  <span
                    className={cn(
                      "shrink-0 tabular-nums",
                      delay > 300 ? "text-warning" : "text-muted",
                    )}
                  >
                    {formatDelay(delay)}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted">
            Only the last steps were written by your own mail server. The first
            ones can be made up by the sender.
          </p>
        </section>
      )}
      <details className="rounded-lg border border-border px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium">
          All {report.headers.length} header lines
        </summary>
        <dl className="mt-3 space-y-2">
          {report.headers.map(({ name, value }, index) => (
            <div key={index}>
              <dt className="font-medium">{name}</dt>
              <dd className="font-mono text-xs break-all text-muted">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
};

/** Explains the headers of an email: who sent it, whether that was checked and the way it took. */
const EmailHeaderAnalyzer = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const report = useMemo(() => readEmail(text), [text]);

  return (
    <div className="space-y-5">
      <DataInput
        source={source}
        label="Email headers, or a saved email (.eml)"
        accept=".eml,.txt,message/rfc822,text/plain"
        placeholder="In Gmail: open the email, press ⋮ and Show original, then copy it and paste it here"
        sample={SAMPLE}
      />
      <div aria-live="polite">
        {text.trim() && !report && (
          <p className="text-sm text-danger">
            These don&apos;t look like email headers. They have lines such as
            “From: …” and “Received: …”.
          </p>
        )}
        {report && <Report report={report} />}
      </div>
    </div>
  );
};

export default EmailHeaderAnalyzer;
