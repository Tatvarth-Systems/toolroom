"use client";

import { useMemo, useState } from "react";

import { CheckList } from "@/components/tool/check-list";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";
import { StatGrid } from "@/tools/text/_kit/stat-grid";

import { readPage } from "../_kit/page";
import { readUrl } from "../_kit/urls";
import { reviewPage } from "./logic";

const SAMPLE = `<!doctype html>
<html>
<head>
  <title>Masala chai recipe | Example Kitchen</title>
  <link rel="canonical" href="/recipes/masala-chai">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta property="og:title" content="Masala chai">
</head>
<body>
  <nav><a href="/">Home</a> <a href="/recipes">Recipes</a></nav>
  <h1>Masala chai the way my grandmother makes it</h1>
  <p>This masala chai recipe needs fresh ginger, crushed cardamom and ten patient minutes. The milk goes in last, and the tea never boils for long.</p>
  <img src="/images/chai.jpg">
  <h3>Ingredients</h3>
  <p>Two cups of water, one cup of milk, ginger, cardamom and strong Assam tea. For more about tea, <a href="https://tea.example">click here</a>.</p>
  <h2>Steps</h2>
  <p>Boil the water with ginger and cardamom. Add the tea, then the milk. Strain and serve the masala chai hot.</p>
</body>
</html>`;

/** Reviews the source of a page: tags, headings, pictures, links and words. */
const OnPageSeoChecker = () => {
  const source = useDataSource();
  const [phrase, setPhrase] = useState("");
  const [address, setAddress] = useState("");

  const page = useMemo(
    () => (source.text.trim() ? readPage(source.text) : undefined),
    [source.text],
  );
  const report = useMemo(
    () => page && reviewPage(page, { phrase, address }),
    [page, phrase, address],
  );
  const isAddress = Boolean(readUrl(source.text));

  return (
    <div className="space-y-6">
      <DataInput
        source={source}
        label="Source of the page"
        accept=".html,.htm,text/html"
        placeholder="Open your page, press Ctrl+U (Cmd+Option+U on a Mac), copy everything and paste it here…"
        sample={SAMPLE}
        compact
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Search phrase"
          hint="Optional. What should people type to find this page?"
          value={phrase}
          onChange={setPhrase}
        />
        <TextField
          label="Address of the page"
          hint="Optional. Helps to tell your own links from others."
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={address}
          onChange={setAddress}
        />
      </div>
      {isAddress ? (
        <p role="alert" className="text-sm text-warning">
          This is only the address. Your browser doesn’t let this page read
          other sites, so open the address, press Ctrl+U (Cmd+Option+U on a Mac)
          and paste what you see.
        </p>
      ) : (
        page &&
        report && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr]">
            <div className="min-w-0 space-y-6">
              {report.sections.map(({ title, checks }) => (
                <CheckList key={title} title={title} checks={checks} />
              ))}
            </div>
            <div className="min-w-0 space-y-6">
              <StatGrid
                tiles={[
                  { label: "Words", value: formatCount(report.words) },
                  { label: "Pictures", value: formatCount(page.images.length) },
                  {
                    label: "Links inside the site",
                    value: formatCount(report.links.inside),
                  },
                  {
                    label: "Links to other sites",
                    value: formatCount(report.links.outside),
                  },
                ]}
              />
              {page.headings.length > 0 && (
                <section aria-label="Outline" className="space-y-2">
                  <h2 className="font-sans text-sm font-medium tracking-normal">
                    Outline
                  </h2>
                  <ul className="max-h-80 space-y-1 overflow-y-auto rounded-lg border border-border p-3 text-sm">
                    {page.headings.map(({ level, text }, index) => (
                      <li
                        key={index}
                        className="flex gap-2"
                        style={{ paddingLeft: `${(level - 1) * 0.875}rem` }}
                      >
                        <span className="shrink-0 font-mono text-xs leading-5 text-muted">
                          h{level}
                        </span>
                        <span
                          className={cn(
                            "min-w-0 wrap-anywhere",
                            !text && "text-muted italic",
                          )}
                        >
                          {text || "no words"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {report.topWords.length > 0 && (
                <section aria-label="Words used most" className="space-y-2">
                  <h2 className="font-sans text-sm font-medium tracking-normal">
                    Words used most
                  </h2>
                  <ul className="flex flex-wrap gap-1.5 text-sm">
                    {report.topWords.map(({ word, count }) => (
                      <li
                        key={word}
                        className="rounded-md border border-border bg-surface-muted/50 px-2 py-0.5"
                      >
                        {word}{" "}
                        <span className="text-muted tabular-nums">{count}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default OnPageSeoChecker;
