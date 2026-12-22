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
  DEFAULT_LINK_OPTIONS,
  extractLinks,
  linksCsv,
  type LinkOptions,
  type LinkSort,
} from "./logic";

const SORTS = [
  { value: "found", label: "As found" },
  { value: "az", label: "A to Z" },
  { value: "domain", label: "By website" },
] as const satisfies readonly { value: LinkSort; label: string }[];

type CheckKey = "unique" | "www" | "stripTracking" | "domainsOnly";

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "unique", label: "Remove duplicates" },
  { key: "www", label: "Include www. links" },
  { key: "stripTracking", label: "Remove tracking (utm_, fbclid)" },
  { key: "domainsOnly", label: "Websites only" },
];

const SAMPLE = `Monsoon sale is live! Shop at https://shop.example/sale?utm_source=newsletter&utm_medium=email.

New arrivals: https://shop.example/new (updated daily), and our size guide at www.shop.example/help/sizes.
Read the story behind our weavers on https://blog.example/weavers-of-kutch.
Follow us: https://instagram.example/shopexample?igshid=abc123

Questions? See https://shop.example/help/faq or https://shop.example/sale again.`;

/** Extract every link from text, a document or copied web content, and clean up tracking parameters. */
const UrlExtractor = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<LinkOptions>(DEFAULT_LINK_OPTIONS);
  const [separator, setSeparator] = useState<OutputSeparator>("lines");
  const result = useMemo(() => extractLinks(text, options), [text, options]);

  /** Changes some options. */
  const update = (change: Partial<LinkOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  const noun = options.domainsOnly ? "website" : "link";
  const repeats = result.found - result.distinct;
  const filtered = result.distinct - result.links.length;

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
            placeholder="e.g. shop.example"
            className="w-36"
          />
          <InlineText
            label="Leave out"
            value={options.exclude}
            onChange={(exclude) => update({ exclude })}
            placeholder="e.g. facebook"
            className="w-36"
          />
        </>
      }
      input={{
        label: "Text, HTML or web page",
        placeholder:
          "Paste text, HTML, a sitemap or an export.\nCopying from a web page or an email also finds the links behind linked words.",
        sample: SAMPLE,
      }}
      items={result.links.map((link) => link.url)}
      separator={separator}
      onSeparator={setSeparator}
      output={{
        label: options.domainsOnly ? "Websites" : "Links",
        placeholder: "Links found in your text appear here",
        filename: options.domainsOnly ? "websites" : "links",
      }}
      csv={() => linksCsv(result.links, options.domainsOnly)}
      summary={
        result.found
          ? [
              plural(result.links.length, noun),
              repeats > 0 && `${plural(repeats, "repeat")} removed`,
              options.stripTracking &&
                result.cleaned > 0 &&
                `tracking removed from ${plural(result.cleaned, "link")}`,
              filtered > 0 &&
                `${formatNumber(filtered)} left out by your filters`,
            ]
              .filter(Boolean)
              .join(", ")
          : "No links found"
      }
    />
  );
};

export default UrlExtractor;
