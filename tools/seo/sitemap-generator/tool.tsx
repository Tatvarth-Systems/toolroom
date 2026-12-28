"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob } from "@/lib/download";
import { IssueList, StatusLine } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";
import { OutputPanel } from "@/tools/data/_table/output-panel";
import { createZip } from "@/tools/data/_table/zip";

import { checkSitemap, planSitemap, readSitemap, writeSitemaps } from "./logic";

type Mode = "build" | "check";

const MODES = [
  { value: "build", label: "Make a sitemap" },
  { value: "check", label: "Check a sitemap" },
] as const satisfies readonly { value: Mode; label: string }[];

const SAMPLE_LIST = `https://example.com/
https://example.com/recipes 2027-01-05
https://example.com/recipes/masala-chai 2027-01-05
https://example.com/about
https://example.com/contact`;

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://example.com/</loc><priority>1.0</priority></url>
  <url><loc>http://example.com/recipes</loc><lastmod>05/01/2027</lastmod></url>
  <url><loc>/about</loc></url>
</urlset>`;

/** Turns a list of addresses into a sitemap. */
const Build = () => {
  const source = useDataSource();
  const [site, setSite] = useState("");
  const base = useMemo(() => {
    try {
      return site.trim()
        ? new URL(
            /^https?:/i.test(site.trim())
              ? site.trim()
              : `https://${site.trim()}`,
          ).origin
        : "";
    } catch {
      return "";
    }
  }, [site]);
  const plan = useMemo(
    () => planSitemap(source.text, base),
    [source.text, base],
  );
  const files = useMemo(() => writeSitemaps(plan.entries), [plan.entries]);
  const isSplit = files.length > 1;

  return (
    <div className="space-y-4">
      <TextField
        label="Your site"
        hint="Only needed when the list has short paths such as /about."
        placeholder="https://example.com"
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        value={site}
        onChange={setSite}
        className="max-w-md"
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="Addresses, one per line"
          accept=".txt,.csv,.tsv"
          placeholder={
            "https://example.com/\nhttps://example.com/about 2027-01-05\n\nA date after an address is optional."
          }
          sample={SAMPLE_LIST}
        />
        <OutputPanel
          id="sitemap-output"
          label={isSplit ? "sitemap.xml (index)" : "sitemap.xml"}
          value={files[0]?.text ?? ""}
          filename="sitemap.xml"
          mime="application/xml"
          placeholder="The sitemap appears here"
        />
      </div>
      <StatusLine
        success={
          plan.entries.length
            ? `${formatCount(plan.entries.length)} ${plan.entries.length === 1 ? "address" : "addresses"}${plan.repeats ? `, ${formatCount(plan.repeats)} repeated ${plan.repeats === 1 ? "line" : "lines"} left out` : ""}.`
            : undefined
        }
      />
      {isSplit && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-muted/40 px-4 py-3 text-sm">
          <p className="min-w-0 flex-1">
            One file may hold 50,000 addresses, so yours became{" "}
            {files.length - 1} files and an index. Upload all of them to the top
            folder of the site.
          </p>
          <Button
            size="sm"
            onClick={() =>
              downloadBlob(
                new Blob(
                  [
                    createZip(
                      files.map(({ name, text }) => ({ name, data: text })),
                    ) as Uint8Array<ArrayBuffer>,
                  ],
                  { type: "application/zip" },
                ),
                "sitemaps.zip",
              )
            }
          >
            <Download aria-hidden="true" />
            Download all as ZIP
          </Button>
        </div>
      )}
      {plan.hosts.length > 1 && (
        <CheckList
          checks={[
            {
              level: "missing",
              text: `The list mixes ${plan.hosts.length} sites: ${plan.hosts.slice(0, 4).join(", ")}. A sitemap covers one, and http, https and www count as different sites.`,
            },
          ]}
        />
      )}
      <IssueList issues={plan.issues} />
    </div>
  );
};

/** Checks a sitemap and lists its addresses. */
const Inspect = () => {
  const source = useDataSource();
  const result = useMemo(
    () => (source.text.trim() ? readSitemap(source.text) : undefined),
    [source.text],
  );
  const sitemap = result?.sitemap;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="Your sitemap"
          accept=".xml,text/xml,application/xml"
          placeholder="Open yoursite.com/sitemap.xml, press Ctrl+U, copy everything and paste it here…"
          sample={SAMPLE_XML}
        />
        <OutputPanel
          id="sitemap-addresses"
          label="Addresses in it"
          value={sitemap?.entries.map(({ url }) => url).join("\n") ?? ""}
          filename="addresses.txt"
          mime="text/plain"
          placeholder="The addresses appear here"
        />
      </div>
      <StatusLine error={result?.error} />
      {sitemap && <CheckList checks={checkSitemap(sitemap)} />}
      {sitemap?.kind === "index" && (
        <p className="text-sm text-muted">
          This is an index. It only names other sitemaps, so open each of them
          and check it too.
        </p>
      )}
    </div>
  );
};

/** Makes an XML sitemap from a list of addresses, or checks an existing one. */
const SitemapGenerator = () => {
  const [mode, setMode] = useState<Mode>("build");
  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Task"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {/* Both stay in place, so switching keeps what was typed. */}
      <div hidden={mode !== "build"}>
        <Build />
      </div>
      <div hidden={mode !== "check"}>
        <Inspect />
      </div>
    </div>
  );
};

export default SitemapGenerator;
