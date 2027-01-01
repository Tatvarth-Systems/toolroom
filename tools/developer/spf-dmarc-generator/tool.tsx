"use client";

import { useState } from "react";

import { CheckList } from "@/components/tool/check-list";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";

import { ValueList } from "../_kit/value-list";
import {
  buildDmarc,
  buildSpf,
  checkDmarc,
  checkSpf,
  findRecords,
  isDomain,
  mergeSpf,
  readDmarc,
  readSpf,
  SENDERS,
  type DmarcPlan,
  type Ending,
  type Policy,
  type SpfPlan,
} from "./logic";

type Mode = "spf" | "dmarc" | "check";

const MODES = [
  { value: "spf", label: "SPF record" },
  { value: "dmarc", label: "DMARC record" },
  { value: "check", label: "Check records" },
] as const satisfies readonly { value: Mode; label: string }[];

const ENDINGS = [
  { value: "~all", label: "Treat them as suspicious (~all)" },
  { value: "-all", label: "Refuse them (-all)" },
  { value: "?all", label: "Say nothing (?all)" },
] as const satisfies readonly { value: Ending; label: string }[];

const POLICIES = [
  { value: "none", label: "Only watch (none)" },
  { value: "quarantine", label: "Send it to spam (quarantine)" },
  { value: "reject", label: "Refuse it (reject)" },
] as const satisfies readonly { value: Policy; label: string }[];

const SAMPLE = `example.com.        300 IN TXT "v=spf1 include:_spf.google.com ~all"
example.com.        300 IN TXT "v=spf1 mx ip:203.0.113.7 include:zohomail.com -all"
_dmarc.example.com. 300 IN TXT "v=DMARC1; p=none; pct=50; rua=dmarc@example.com"`;

/** The record as the boxes of a DNS panel ask for it. */
const DnsEntry = ({ host, value }: { host: string; value: string }) => (
  <section aria-label="DNS entry" className="space-y-2">
    <h2 className="font-sans text-sm font-medium tracking-normal">
      Enter this at your domain provider
    </h2>
    <ValueList
      items={[
        { label: "Type", value: "TXT" },
        { label: "Name or host", value: host },
      ]}
    />
    <div className="space-y-2 rounded-lg border border-border bg-success-soft px-3 py-2">
      <div className="flex items-center justify-between gap-3 text-sm text-muted">
        Value
        <CopyButton value={value} variant="ghost" />
      </div>
      <p className="font-mono text-[13px] leading-5 wrap-anywhere">{value}</p>
    </div>
  </section>
);

/** Form for an SPF record. */
const SpfForm = () => {
  const [plan, setPlan] = useState<SpfPlan>({
    includes: ["_spf.google.com"],
    others: "",
    a: false,
    mx: false,
    ending: "~all",
  });
  const { record, unread } = buildSpf(plan);

  /** Adds or removes a sender. */
  const toggle = (include: string, isOn: boolean) =>
    setPlan({
      ...plan,
      includes: SENDERS.map((sender) => sender.include).filter((name) =>
        name === include ? isOn : plan.includes.includes(name),
      ),
    });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="min-w-0 space-y-5">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">
            Who sends mail with your address?
          </legend>
          <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
            {SENDERS.map(({ name, include }) => (
              <Checkbox
                key={include}
                label={name}
                checked={plan.includes.includes(include)}
                onChange={(event) => toggle(include, event.target.checked)}
              />
            ))}
            <Checkbox
              label="The server of the website"
              checked={plan.a}
              onChange={(event) =>
                setPlan({ ...plan, a: event.target.checked })
              }
            />
            <Checkbox
              label="The servers that receive mail"
              checked={plan.mx}
              onChange={(event) =>
                setPlan({ ...plan, mx: event.target.checked })
              }
            />
          </div>
        </fieldset>
        <TextField
          label="Others"
          hint="One per line: the domain your service tells you to include, or the IP address of a server."
          rows={3}
          autoCapitalize="none"
          spellCheck={false}
          value={plan.others}
          onChange={(others) => setPlan({ ...plan, others })}
          error={
            unread.length
              ? `Not a domain or IP address: ${unread.join(", ")}`
              : undefined
          }
        />
        <SelectField
          label="Mail from anybody else"
          options={ENDINGS}
          value={plan.ending}
          onChange={(ending) => setPlan({ ...plan, ending: ending as Ending })}
        />
      </div>
      <div className="min-w-0 space-y-5">
        <DnsEntry host="@" value={record} />
        <p className="text-sm text-muted">
          @ stands for the domain itself. A domain may have only one SPF record,
          so change the one you have instead of adding a second.
        </p>
        <CheckList checks={checkSpf(record)} />
      </div>
    </div>
  );
};

/** Form for a DMARC record. */
const DmarcForm = () => {
  const [domain, setDomain] = useState("example.com");
  const [plan, setPlan] = useState<DmarcPlan>({
    policy: "none",
    subdomains: "",
    unknown: "",
    reports: "dmarc@example.com",
    strictDkim: false,
    strictSpf: false,
    testing: false,
  });
  const { record, unread } = buildDmarc(plan);
  const isWrong = Boolean(domain.trim()) && !isDomain(domain.trim());
  /** Options for a policy that may follow the main one. */
  const follow = (label: string) => [{ value: "", label }, ...POLICIES];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="min-w-0 space-y-5">
        <TextField
          label="Your domain"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={domain}
          onChange={setDomain}
          error={
            isWrong ? "Write only the domain, such as example.com" : undefined
          }
        />
        <SelectField
          label="Mail that fails the check"
          options={POLICIES}
          value={plan.policy}
          onChange={(policy) => setPlan({ ...plan, policy: policy as Policy })}
          hint="Start with watching. Raise it when the reports show that your own mail passes."
        />
        <TextField
          label="Send daily reports to"
          hint="Several addresses with commas between them. Reports are XML files, so many people use a report service."
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          value={plan.reports}
          onChange={(reports) => setPlan({ ...plan, reports })}
          error={
            unread.length
              ? `Not a mail address: ${unread.join(", ")}`
              : undefined
          }
        />
        <details className="space-y-4">
          <summary className="cursor-pointer text-sm font-medium">
            More settings
          </summary>
          <SelectField
            label="Subdomains"
            options={follow("Same as the domain")}
            value={plan.subdomains}
            onChange={(value) =>
              setPlan({ ...plan, subdomains: value as Policy | "" })
            }
          />
          <SelectField
            label="Subdomains that don't exist"
            options={follow("Same as subdomains")}
            value={plan.unknown}
            onChange={(value) =>
              setPlan({ ...plan, unknown: value as Policy | "" })
            }
            hint="Strangers like to invent these. Refusing them is usually safe."
          />
          <div className="flex flex-col gap-2">
            <Checkbox
              label="DKIM must name exactly this domain"
              checked={plan.strictDkim}
              onChange={(event) =>
                setPlan({ ...plan, strictDkim: event.target.checked })
              }
            />
            <Checkbox
              label="SPF must name exactly this domain"
              checked={plan.strictSpf}
              onChange={(event) =>
                setPlan({ ...plan, strictSpf: event.target.checked })
              }
            />
            <Checkbox
              label={
                plan.policy === "reject"
                  ? "Still testing, send failing mail to spam for now"
                  : "Still testing, please don't apply the policy"
              }
              disabled={plan.policy === "none"}
              checked={plan.testing && plan.policy !== "none"}
              onChange={(event) =>
                setPlan({ ...plan, testing: event.target.checked })
              }
            />
          </div>
        </details>
      </div>
      <div className="min-w-0 space-y-5">
        <DnsEntry host="_dmarc" value={record} />
        <p className="text-sm text-muted">
          Some providers want the full name, _dmarc.
          {isWrong || !domain.trim() ? "example.com" : domain.trim()}.
        </p>
        <CheckList checks={checkDmarc(record, isWrong ? "" : domain)} />
      </div>
    </div>
  );
};

/** One record with its parts explained. */
const Explained = ({
  title,
  record,
  parts,
}: {
  title: string;
  record: string;
  parts: readonly { text: string; meaning: string }[];
}) => (
  <div className="space-y-2">
    <h2 className="font-sans text-base font-semibold tracking-normal">
      {title}
    </h2>
    <p className="rounded-lg bg-surface-muted/60 px-3 py-2 font-mono text-[13px] leading-5 break-all">
      {record}
    </p>
    <dl className="divide-y divide-border rounded-lg border border-border text-sm">
      {parts.map(({ text, meaning }, index) => (
        <div key={index} className="gap-4 px-3 py-2 sm:flex">
          <dt className="font-mono text-[13px] leading-5 break-all sm:w-1/2">
            {text}
          </dt>
          <dd className="break-words text-muted sm:w-1/2">{meaning}</dd>
        </div>
      ))}
    </dl>
  </div>
);

/** Reads pasted records, explains them and names mistakes. */
const Inspect = () => {
  const source = useDataSource();
  const [domain, setDomain] = useState("");
  const { spf, dmarc } = findRecords(source.text);
  const isEmpty = !source.text.trim();

  return (
    <div className="space-y-6">
      <DataInput
        source={source}
        label="Records of your domain"
        accept=".txt"
        placeholder="Copy the TXT records from your domain provider, or the answer of dig or nslookup, and paste them here…"
        sample={SAMPLE}
        compact
        wrapText
      />
      <TextField
        label="Your domain"
        hint="Optional. Shows whether another domain has to agree to receive your reports."
        className="max-w-md"
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        value={domain}
        onChange={setDomain}
      />
      <details className="text-sm">
        <summary className="cursor-pointer text-muted">
          How do I find my records?
        </summary>
        <div className="mt-2 space-y-2">
          <p>
            Open the DNS settings at your domain provider and look for TXT
            records. Or type this into a terminal, with your own domain. It
            works on Windows, Mac and Linux:
          </p>
          <pre className="overflow-x-auto rounded-md bg-surface-muted p-3 text-[13px]">
            {`nslookup -type=txt ${domain.trim() || "example.com"}\nnslookup -type=txt _dmarc.${domain.trim() || "example.com"}`}
          </pre>
        </div>
      </details>
      {!isEmpty && !spf.length && !dmarc.length && (
        <p role="alert" className="text-sm text-danger">
          There is no record that starts with v=spf1 or v=DMARC1 in this text.
        </p>
      )}
      {spf.length > 1 && (
        <section className="space-y-3 rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm">
          <p>
            <strong className="font-medium">
              These are {spf.length} SPF records.
            </strong>{" "}
            A domain may have only one, and receivers treat several as broken.
            If they belong to the same domain, delete them and enter this one
            instead:
          </p>
          <ValueList
            items={[{ label: "Joined record", value: mergeSpf(spf) }]}
          />
          <CheckList
            title="Checks of the joined record"
            checks={checkSpf(mergeSpf(spf))}
          />
        </section>
      )}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {spf.map((record, index) => (
          <div key={`spf-${index}`} className="min-w-0 space-y-4">
            <Explained
              title={spf.length > 1 ? `SPF ${index + 1}` : "SPF"}
              record={record}
              parts={readSpf(record)}
            />
            <CheckList checks={checkSpf(record)} />
          </div>
        ))}
        {dmarc.map((record, index) => (
          <div key={`dmarc-${index}`} className="min-w-0 space-y-4">
            <Explained
              title="DMARC"
              record={record}
              parts={readDmarc(record).map(({ name, value, about }) => ({
                text: `${name}=${value}`,
                meaning: about,
              }))}
            />
            <CheckList checks={checkDmarc(record, domain)} />
          </div>
        ))}
      </div>
    </div>
  );
};

/** Writes SPF and DMARC records and checks existing ones. */
const SpfDmarcGenerator = () => {
  const [mode, setMode] = useState<Mode>("spf");
  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Task"
        options={MODES}
        value={mode}
        onChange={setMode}
        className="max-w-full flex-wrap"
      />
      <div hidden={mode !== "spf"}>
        <SpfForm />
      </div>
      <div hidden={mode !== "dmarc"}>
        <DmarcForm />
      </div>
      <div hidden={mode !== "check"}>
        <Inspect />
      </div>
    </div>
  );
};

export default SpfDmarcGenerator;
