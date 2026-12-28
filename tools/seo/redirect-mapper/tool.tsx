"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import { IssueList } from "@/tools/data/_table/controls";
import { writeCsv } from "@/tools/data/_table/csv";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";

import { RedirectOutput } from "../_kit/redirect-output";
import { reviewRedirects, type Redirect } from "../_kit/redirects";
import { readUrl, readUrlList } from "../_kit/urls";
import { fillRows, findUnused, mapPages, type Row, type Trust } from "./logic";

type Show = "all" | Trust;

const PAGE = 50;

const TRUST: Record<Trust, { label: string; tone: string }> = {
  same: { label: "Same path", tone: "bg-success-soft text-success" },
  strong: { label: "Good match", tone: "bg-success-soft text-success" },
  check: { label: "Please check", tone: "bg-warning-soft text-warning" },
  none: { label: "No match", tone: "bg-danger-soft text-danger" },
};

const SAMPLE_OLD = `https://old-shop.example/
https://old-shop.example/about-us.html
https://old-shop.example/products/blue-cotton-shirt.php
https://old-shop.example/shop/steel-water-bottles-1-litre
https://old-shop.example/p?id=77 Copper Tea Kettle
https://old-shop.example/careers/night-guard-2019`;

const SAMPLE_NEW = `https://new-shop.example/
https://new-shop.example/about-us
https://new-shop.example/men/shirts/blue-cotton-shirt
https://new-shop.example/kitchen/water-bottle-steel
https://new-shop.example/kitchen/copper-tea-kettle
https://new-shop.example/kitchen/steel-plates
https://new-shop.example/contact`;

/** Shows the part of an address that matters: its path. */
const shortUrl = (url: string): string => {
  const { pathname, search } = new URL(url);
  return pathname + search;
};

/** One old page with the new one it should lead to. */
const RowEditor = ({
  row,
  onChange,
}: {
  row: Row;
  onChange: (to: string) => void;
}) => {
  const id = useId();
  const { from, to, trust, reason, suggestions } = row;
  const isWrong = Boolean(to.trim()) && !readUrl(to);
  return (
    <li className="grid gap-2 px-4 py-3 md:grid-cols-2 md:gap-4">
      <div className="min-w-0 space-y-1">
        <p className="font-mono text-[13px] leading-5 break-all" title={from}>
          {shortUrl(from)}
        </p>
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 font-medium",
              TRUST[trust].tone,
            )}
          >
            {TRUST[trust].label}
          </span>
          {reason}
        </p>
      </div>
      <div className="min-w-0 space-y-1.5">
        <Input
          aria-label={`New address for ${shortUrl(from)}`}
          aria-invalid={isWrong}
          list={id}
          value={to}
          placeholder="Paste a new address, or leave empty"
          autoCapitalize="none"
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
          className="font-mono text-[13px]"
        />
        <datalist id={id}>
          {suggestions.map(({ url }) => (
            <option key={url} value={url} />
          ))}
        </datalist>
        {suggestions.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-muted">Or</span>
            {suggestions
              .filter(({ url }) => url !== to)
              .slice(0, 3)
              .map(({ url, reason: why }) => (
                <button
                  key={url}
                  type="button"
                  title={why}
                  onClick={() => onChange(url)}
                  className="max-w-full rounded-md border border-border px-1.5 py-0.5 text-left font-mono break-all hover:border-border-strong hover:bg-surface-muted"
                >
                  {shortUrl(url)}
                </button>
              ))}
          </div>
        )}
      </div>
    </li>
  );
};

/** Pairs the pages of an old site with those of a new one and writes the redirects. */
const RedirectMapper = () => {
  const oldSource = useDataSource();
  const newSource = useDataSource();
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [show, setShow] = useState<Show>("all");
  const [shown, setShown] = useState(PAGE);
  const oldText = useDeferredValue(oldSource.text);
  const newText = useDeferredValue(newSource.text);

  const oldList = useMemo(() => readUrlList(oldText), [oldText]);
  const newList = useMemo(() => readUrlList(newText), [newText]);
  const isReady = oldList.urls.length > 0 && newList.urls.length > 0;
  const matches = useMemo(
    () => (isReady ? mapPages(oldList.urls, newList.urls) : []),
    [isReady, oldList, newList],
  );
  const rows = useMemo(() => fillRows(matches, edits), [matches, edits]);
  const unused = useMemo(
    () => findUnused(newList.urls, matches, rows),
    [newList, matches, rows],
  );
  const { ready, checks } = useMemo(
    () =>
      reviewRedirects(
        rows.flatMap(({ from, to }, index): Redirect[] => {
          const target = readUrl(to);
          return target
            ? [{ line: index + 1, from: new URL(from), to: target }]
            : [];
        }),
      ),
    [rows],
  );

  /** Counts the rows of one kind. */
  const count = (trust: Trust) =>
    rows.filter((row) => row.trust === trust).length;
  const unchanged = matches.length - rows.length;
  const visible =
    show === "all" ? rows : rows.filter((row) => row.trust === show);
  const filters: { value: Show; label: string }[] = [
    { value: "all", label: `All ${formatCount(rows.length)}` },
    { value: "none", label: `No match ${formatCount(count("none"))}` },
    { value: "check", label: `To check ${formatCount(count("check"))}` },
    { value: "strong", label: `Good ${formatCount(count("strong"))}` },
    { value: "same", label: `Same path ${formatCount(count("same"))}` },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <DataInput
            source={oldSource}
            label="Old addresses"
            accept=".txt,.csv,.tsv"
            placeholder={
              "https://old-site.com/about.html\nhttps://old-site.com/p?id=7 Copper Kettle\n\nOne per line. A page title behind it improves the match."
            }
            sample={SAMPLE_OLD}
          />
          <IssueList issues={oldList.issues} />
        </div>
        <div className="min-w-0 space-y-3">
          <DataInput
            source={newSource}
            label="New addresses"
            accept=".txt,.csv,.tsv"
            placeholder={
              "https://new-site.com/about\nhttps://new-site.com/copper-kettle"
            }
            sample={SAMPLE_NEW}
          />
          <IssueList issues={newList.issues} />
        </div>
      </div>
      {!isReady ? (
        <p className="text-sm text-muted">
          Put in both lists to see which pages belong together.
        </p>
      ) : (
        <>
          {unchanged > 0 && (
            <p className="text-sm">
              {formatCount(unchanged)}{" "}
              {unchanged === 1 ? "address stays" : "addresses stay"} the same
              and {unchanged === 1 ? "needs" : "need"} no redirect.
            </p>
          )}
          {rows.length > 0 && (
            <section aria-label="Pages" className="space-y-3">
              <SegmentedControl
                label="Show"
                options={filters}
                value={show}
                onChange={(next) => {
                  setShow(next);
                  setShown(PAGE);
                }}
                className="max-w-full flex-wrap"
              />
              <ul className="divide-y divide-border rounded-lg border border-border">
                {visible.slice(0, shown).map((row) => (
                  <RowEditor
                    key={row.from}
                    row={row}
                    onChange={(to) => setEdits({ ...edits, [row.from]: to })}
                  />
                ))}
                {!visible.length && (
                  <li className="px-4 py-3 text-sm text-muted">None.</li>
                )}
              </ul>
              <div className="flex flex-wrap gap-2">
                {visible.length > shown && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShown(shown + PAGE)}
                  >
                    Show more ({formatCount(visible.length - shown)} left)
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    downloadText(
                      writeCsv([
                        ["Old address", "New address", "Match", "Reason"],
                        ...rows.map(({ from, to, trust, reason }) => [
                          from,
                          to,
                          TRUST[trust].label,
                          reason,
                        ]),
                      ]),
                      "redirect-map.csv",
                      "text/csv",
                    )
                  }
                >
                  <Download aria-hidden="true" />
                  Table as CSV
                </Button>
              </div>
            </section>
          )}
          <CheckList
            checks={[
              ...(count("none")
                ? [
                    {
                      level: "missing" as const,
                      text: `${formatCount(count("none"))} old ${count("none") === 1 ? "page has" : "pages have"} no target. Choose one, or leave it empty if the page is gone for good.`,
                    },
                  ]
                : []),
              ...(count("check")
                ? [
                    {
                      level: "advice" as const,
                      text: `${formatCount(count("check"))} ${count("check") === 1 ? "match is a guess" : "matches are guesses"} from similar words. Look at them before you go live.`,
                    },
                  ]
                : []),
              ...checks,
            ]}
          />
          {unused.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-muted">
                {formatCount(unused.length)} new{" "}
                {unused.length === 1 ? "page has" : "pages have"} no old page
              </summary>
              <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto font-mono text-[13px] break-all">
                {unused.slice(0, 200).map((url) => (
                  <li key={url}>{shortUrl(url)}</li>
                ))}
              </ul>
            </details>
          )}
          {ready.length > 0 && (
            <section
              aria-label="Redirects"
              className="space-y-3 border-t border-border pt-6"
            >
              <h2 className="font-sans text-base font-semibold tracking-normal">
                {formatCount(ready.length)}{" "}
                {ready.length === 1 ? "redirect" : "redirects"} for your server
              </h2>
              <RedirectOutput redirects={ready} />
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default RedirectMapper;
