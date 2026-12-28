"use client";

import { useMemo, useState } from "react";

import { CheckList } from "@/components/tool/check-list";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { IssueList } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";

import { readSiteMove } from "../_kit/redirect-formats";
import { RedirectOutput } from "../_kit/redirect-output";
import { readRedirects, reviewRedirects } from "../_kit/redirects";
import { readUrl } from "../_kit/urls";

type Mode = "pages" | "site";

const MODES = [
  { value: "pages", label: "Single pages" },
  { value: "site", label: "Whole site" },
] as const satisfies readonly { value: Mode; label: string }[];

const SAMPLE = `/about-us.html /about
/products/kettle.php?id=12 /shop/copper-kettle
/blog/chai /recipes/chai
/recipes/chai /recipes/masala-chai
/old-shop https://shop.example.com/`;

/** Redirects from a list of old and new addresses. */
const Pages = () => {
  const source = useDataSource();
  const [site, setSite] = useState("");
  const origin = readUrl(site)?.origin ?? "";
  const { issues, ready, checks } = useMemo(() => {
    const read = readRedirects(source.text, origin);
    return { issues: read.issues, ...reviewRedirects(read.redirects) };
  }, [source.text, origin]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="min-w-0 space-y-4">
        <DataInput
          source={source}
          label="Old and new address on each line"
          accept=".csv,.tsv,.txt,.htaccess"
          placeholder={
            "/old-page /new-page\n/shop/tea.html /tea\n\nTwo columns from a spreadsheet work too."
          }
          sample={SAMPLE}
        />
        <TextField
          label="Your site"
          hint="Only needed for Cloudflare Bulk Redirects, which want whole addresses."
          placeholder="https://example.com"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={site}
          onChange={setSite}
        />
        {checks.length > 0 && <CheckList checks={checks} />}
        <IssueList issues={issues} />
      </div>
      <div className="min-w-0">
        <RedirectOutput redirects={ready} />
      </div>
    </div>
  );
};

/** Redirects of whole domains, with http and www. */
const Site = () => {
  const [home, setHome] = useState("https://example.com");
  const [others, setOthers] = useState("");
  const [withTwin, setWithTwin] = useState(true);
  const move = useMemo(
    () => readSiteMove(home, others, withTwin),
    [home, others, withTwin],
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="min-w-0 space-y-4">
        <TextField
          label="Address everybody should end up at"
          hint="Write it the way you want it, with or without www."
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={home}
          onChange={setHome}
          error={
            home.trim() && !move
              ? "Write a domain, such as https://example.com"
              : undefined
          }
        />
        <TextField
          label="Old domains"
          hint="Optional. One per line. Paths are kept, so /about leads to /about."
          rows={3}
          autoCapitalize="none"
          spellCheck={false}
          value={others}
          onChange={setOthers}
        />
        <Checkbox
          label="Include the other form with or without www"
          checked={withTwin}
          onChange={(event) => setWithTwin(event.target.checked)}
        />
        {move && (
          <div className="space-y-1 text-sm">
            <p className="font-medium">These lead to {move.home.origin}</p>
            <ul className="list-inside list-disc text-muted">
              {move.home.protocol === "https:" && (
                <li>http://{move.home.host}</li>
              )}
              {move.hosts.map((host) => (
                <li key={host}>{host}, with http and https</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="min-w-0">{move && <RedirectOutput move={move} />}</div>
    </div>
  );
};

/** Writes redirects for Apache, Nginx, Cloudflare, Netlify, Next.js and Shopify. */
const RedirectGenerator = () => {
  const [mode, setMode] = useState<Mode>("pages");
  return (
    <div className="space-y-6">
      <SegmentedControl
        label="What moves?"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      <div hidden={mode !== "pages"}>
        <Pages />
      </div>
      <div hidden={mode !== "site"}>
        <Site />
      </div>
    </div>
  );
};

export default RedirectGenerator;
