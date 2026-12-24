"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import { FileSpreadsheet, Plus, X } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { TextField } from "@/components/ui/text-field";
import { toCsv } from "@/lib/csv";
import { downloadText } from "@/lib/download";
import { InlineSelect } from "@/tools/data/_table/controls";
import { formatNumber, plural } from "@/tools/text/_kit/format";

import { LinkRow, LinkRows } from "../_kit/link-row";
import {
  buildLinks,
  channelOf,
  linkTable,
  tidyValue,
  type Place,
  type Tidy,
} from "./logic";

const PRESETS: readonly (Place & { label: string })[] = [
  {
    label: "Instagram bio",
    source: "instagram",
    medium: "social",
    content: "bio",
  },
  {
    label: "Instagram story",
    source: "instagram",
    medium: "social",
    content: "story",
  },
  {
    label: "Facebook post",
    source: "facebook",
    medium: "social",
    content: "post",
  },
  {
    label: "LinkedIn post",
    source: "linkedin",
    medium: "social",
    content: "post",
  },
  { label: "X post", source: "x", medium: "social", content: "post" },
  { label: "WhatsApp", source: "whatsapp", medium: "social", content: "" },
  {
    label: "YouTube description",
    source: "youtube",
    medium: "video",
    content: "description",
  },
  { label: "Newsletter", source: "newsletter", medium: "email", content: "" },
  {
    label: "Facebook ad",
    source: "facebook",
    medium: "paid_social",
    content: "",
  },
  { label: "Google ad", source: "google", medium: "cpc", content: "" },
  { label: "Printed QR code", source: "flyer", medium: "qr", content: "" },
];

const JOINERS = [
  { value: "-", label: "Hyphens" },
  { value: "_", label: "Underscores" },
  { value: "", label: "Leave spaces" },
] as const satisfies readonly { value: Tidy["joiner"]; label: string }[];

/** Most links shown on the page; the file has all of them. */
const MAX_ROWS = 60;

type Row = Place & { id: number };

const FIELDS = [
  ["source", "Source", "instagram"],
  ["medium", "Medium", "social"],
  ["content", "Content", "optional"],
] as const;

/** Tags many pages for many places at once and tells which channel Analytics files them under. */
const UtmBuilder = () => {
  const id = useId();
  const [addresses, setAddresses] = useState("https://example.com/diwali");
  const [shared, setShared] = useState({
    campaign: "Diwali Sale",
    term: "",
    id: "",
  });
  const [places, setPlaces] = useState<Row[]>([
    { id: 1, source: "instagram", medium: "social", content: "bio" },
    { id: 2, source: "newsletter", medium: "email", content: "" },
  ]);
  const [tidy, setTidy] = useState<Tidy>({ lower: true, joiner: "-" });
  const text = useDeferredValue(addresses);
  const { rows, problems } = useMemo(
    () => buildLinks(text, places, shared, tidy),
    [text, places, shared, tidy],
  );
  const links = rows.flatMap(({ link }) => link ?? []);

  /** Adds a place at the end of the list. */
  const add = (place: Place) =>
    setPlaces((current) => [
      ...current,
      {
        id: Math.max(0, ...current.map((row) => row.id)) + 1,
        source: place.source,
        medium: place.medium,
        content: place.content,
      },
    ]);

  /** Changes one box of a place. */
  const change = (rowId: number, key: keyof Place, value: string) =>
    setPlaces((current) =>
      current.map((row) => (row.id === rowId ? { ...row, [key]: value } : row)),
    );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <TextField
          label="Pages, one per line"
          rows={4}
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://example.com/offer"
          value={addresses}
          onChange={setAddresses}
          hint="Parameters that are already there stay. Old UTM tags are replaced."
        />
        <div className="space-y-4">
          <TextField
            label="Campaign"
            placeholder="diwali-sale"
            value={shared.campaign}
            onChange={(campaign) => setShared({ ...shared, campaign })}
            hint="The same name for everything that belongs together"
          />
          <details className="text-sm">
            <summary className="cursor-pointer text-muted">
              Campaign ID and keyword
            </summary>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <TextField
                label="Campaign ID"
                value={shared.id}
                onChange={(value) => setShared({ ...shared, id: value })}
              />
              <TextField
                label="Paid keyword"
                value={shared.term}
                onChange={(term) => setShared({ ...shared, term })}
              />
            </div>
          </details>
        </div>
      </div>

      <section aria-labelledby={`${id}-places`} className="space-y-3">
        <h2
          id={`${id}-places`}
          className="font-sans text-sm font-medium tracking-normal"
        >
          Where the links go
        </h2>
        <ul className="space-y-3">
          {places.map((place, index) => (
            <li
              key={place.id}
              className="space-y-2 rounded-lg border border-border p-3"
            >
              <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
                {FIELDS.map(([key, label, placeholder]) => (
                  <label key={key} className="space-y-1 text-xs text-muted">
                    {label}
                    <Input
                      value={place[key]}
                      onChange={(event) =>
                        change(place.id, key, event.target.value)
                      }
                      placeholder={placeholder}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      className="text-foreground"
                    />
                  </label>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="justify-self-end"
                  aria-label={`Remove place ${index + 1}`}
                  onClick={() =>
                    setPlaces(places.filter((row) => row.id !== place.id))
                  }
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              <p className="text-xs text-muted">
                Google Analytics channel:{" "}
                <span className="font-medium text-foreground">
                  {channelOf({
                    source: tidyValue(place.source, tidy),
                    medium: tidyValue(place.medium, tidy),
                    campaign: tidyValue(shared.campaign, tidy),
                  })}
                </span>
              </p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Add</span>
          {PRESETS.map((preset) => (
            <Button
              key={preset.label}
              variant="secondary"
              size="sm"
              onClick={() => add(preset)}
            >
              {preset.label}
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => add({ source: "", medium: "", content: "" })}
          >
            <Plus aria-hidden="true" />
            Another place
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
        <Checkbox
          label="Small letters only"
          checked={tidy.lower}
          onChange={(event) =>
            setTidy({ ...tidy, lower: event.target.checked })
          }
        />
        <InlineSelect
          label="Spaces become"
          value={tidy.joiner}
          options={JOINERS}
          onChange={(joiner) => setTidy({ ...tidy, joiner })}
        />
      </div>

      {problems.length > 0 && (
        <ul role="status" className="space-y-1 text-sm text-warning">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}

      {rows.length ? (
        <section aria-label="Your links" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm font-medium">
              {plural(links.length, "link")}
            </p>
            <div className="flex gap-2">
              <CopyButton value={links.join("\n")} label="Copy all" />
              <Button
                variant="secondary"
                size="sm"
                disabled={!links.length}
                onClick={() =>
                  downloadText(
                    toCsv(linkTable(rows)),
                    "utm-links.csv",
                    "text/csv",
                  )
                }
              >
                <FileSpreadsheet aria-hidden="true" />
                CSV
              </Button>
            </div>
          </div>
          <LinkRows>
            {rows
              .slice(0, MAX_ROWS)
              .map(({ address, link, error, tags, channel }, index) =>
                link ? (
                  <LinkRow
                    key={index}
                    name={
                      [tags.source, tags.medium, tags.content]
                        .filter(Boolean)
                        .join(" · ") || address
                    }
                    link={link}
                    note={channel}
                  />
                ) : (
                  <li key={index} className="px-4 py-3 text-sm text-danger">
                    <span className="break-all">{address}</span>: {error}
                  </li>
                ),
              )}
          </LinkRows>
          {rows.length > MAX_ROWS && (
            <p className="text-center text-sm text-muted">
              Showing the first {MAX_ROWS} of {formatNumber(rows.length)}. Copy
              all and CSV include the rest.
            </p>
          )}
        </section>
      ) : (
        <ResultEmpty>Enter a page and at least one place</ResultEmpty>
      )}
    </div>
  );
};

export default UtmBuilder;
