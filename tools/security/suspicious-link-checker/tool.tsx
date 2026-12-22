"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { NoteList } from "@/tools/developer/_kit/note-list";

import { FindingList } from "../_kit/finding-list";
import { checkLink, findLinks, MAX_LINKS, type LinkReport } from "./logic";

const SAMPLE =
  "Dear customer, your SBI YONO account will be blocked today. Update your KYC now: https://onlinesbi.sbi.kyc-update.top/login?id=8812 or install the app from http://203.0.113.24/SBI-Update.apk";

/** The address with the part that counts made to stand out. */
const Address = ({ report }: { report: LinkReport }) => {
  const { link, site, rest } = report;
  if (!site)
    return <p className="font-mono text-sm break-all">{link.slice(0, 500)}</p>;
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted">This link opens a page on</p>
      <p className="text-xl font-semibold break-all">{site.domain}</p>
      <p className="font-mono text-xs break-all text-muted">
        {site.before && `${site.before}.`}
        <mark className="rounded bg-accent-soft px-0.5 font-semibold text-foreground">
          {site.domain}
        </mark>
        {rest.slice(0, 500)}
        {rest.length > 500 && "…"}
      </p>
    </div>
  );
};

/** What was found in one link, and in the link it leads on to. */
const Report = ({ report }: { report: LinkReport }) => (
  <div className="space-y-4">
    <Address report={report} />
    <FindingList
      findings={report.findings}
      nothing="Nothing in the address itself looks wrong. The page behind it can still be a scam, because this check doesn't open it."
    />
    {report.next && (
      <div className="border-l-2 border-border-strong pl-4">
        <p className="mb-3 text-sm font-medium">The link inside</p>
        <Report report={report.next} />
      </div>
    )}
  </div>
);

/** Explains where a link leads and what is suspicious about it, without opening it. */
const SuspiciousLinkChecker = () => {
  const [text, setText] = useState("");
  const source = useDeferredValue(text);
  const links = useMemo(() => findLinks(source), [source]);
  const reports = useMemo(
    () => links.slice(0, MAX_LINKS).map((link) => checkLink(link)),
    [links],
  );

  return (
    <div className="space-y-5">
      <TextField
        label="Link, or the whole message"
        value={text}
        onChange={setText}
        rows={4}
        placeholder="Hold or right-click the link, copy it and paste it here"
        hint="The link is only read, never opened."
        spellCheck={false}
      />
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setText(text ? "" : SAMPLE)}
      >
        {text ? "Clear" : "Try an example"}
      </Button>
      <div aria-live="polite" className="space-y-5">
        {source.trim() && !links.length && (
          <p className="text-sm text-muted">No link was found in this text.</p>
        )}
        {reports.map((report) => (
          <section
            key={report.link}
            className="rounded-lg border border-border p-4 sm:p-5"
          >
            <Report report={report} />
          </section>
        ))}
        {links.length > MAX_LINKS && (
          <p className="text-sm text-muted">
            Only the first {MAX_LINKS} links are checked.
          </p>
        )}
        {reports.length > 0 && (
          <NoteList
            notes={[
              "Not sure? Don't use the link. Open the company's app, or type its address yourself.",
            ]}
          />
        )}
      </div>
    </div>
  );
};

export default SuspiciousLinkChecker;
