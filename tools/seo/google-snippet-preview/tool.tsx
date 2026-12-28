"use client";

import { useMemo, useState } from "react";
import { Globe } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { parseCsv, writeCsv } from "@/tools/data/_table/csv";
import { DataGrid } from "@/tools/data/_table/data-grid";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";
import { toTable } from "@/tools/data/_table/table";
import { ProseInput } from "@/tools/text/_kit/prose-input";
import { TextOutput } from "@/tools/text/_kit/text-output";

import { readPage } from "../_kit/page";
import {
  checkPages,
  checkSnippet,
  cutToWidth,
  markWords,
  ROOM,
  trailOf,
  writeHead,
  type Device,
  type Measure,
  type Snippet,
} from "./logic";
import { useMeasure } from "./use-measure";

type Mode = "fill" | "paste" | "many";

const MODES = [
  { value: "fill", label: "Fill in" },
  { value: "paste", label: "Paste page source" },
  { value: "many", label: "Many pages" },
] as const satisfies readonly { value: Mode; label: string }[];

const DEVICES = [
  { value: "desktop", label: "Computer" },
  { value: "mobile", label: "Phone" },
] as const satisfies readonly { value: Device; label: string }[];

const EXAMPLE: Snippet = {
  title: "Masala Chai Recipe: Ready in 10 Minutes | Example Kitchen",
  description:
    "Make masala chai at home with fresh ginger, crushed cardamom and strong tea. Exact amounts for two cups and tips for less bitter tea.",
  url: "https://example.com/recipes/masala-chai",
};

const SAMPLE_SOURCE = `<head>
  <title>Masala Chai Recipe: Ready in 10 Minutes | Example Kitchen</title>
  <meta name="description" content="Fresh ginger, crushed cardamom and strong tea.">
  <link rel="canonical" href="https://example.com/recipes/masala-chai">
</head>`;

const SAMPLE_PAGES = `url,title,description
https://example.com/,Example Kitchen,Simple Indian recipes that work the first time.
https://example.com/chai,Masala Chai Recipe: Ready in 10 Minutes | Example Kitchen,"Fresh ginger, crushed cardamom and strong tea."
https://example.com/coffee,South Indian Filter Coffee at Home: Beans and Grind and Brewing Time Explained | Example Kitchen,
https://example.com/chai-2,Masala Chai Recipe: Ready in 10 Minutes | Example Kitchen,Our second chai recipe.`;

/** Bar that shows how much of the room a text takes. */
const RoomBar = ({
  label,
  width,
  room,
  length,
}: {
  label: string;
  width: number;
  room: number;
  length: number;
}) => (
  <div className="space-y-1">
    <div className="flex justify-between gap-3 text-xs text-muted">
      <span>{label}</span>
      <span className="tabular-nums">
        {Math.round(width)} of about {room} pixels · {length} characters
      </span>
    </div>
    <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
      <div
        className={cn(
          "h-full rounded-full",
          width > room ? "bg-warning" : "bg-success",
        )}
        style={{ width: `${Math.min(100, (width / room) * 100)}%` }}
      />
    </div>
  </div>
);

/** A result as Google shows it, in the light colors of its page. */
const Result = ({
  snippet,
  search,
  device,
  measure,
}: {
  snippet: Snippet;
  search: string;
  device: Device;
  measure: Measure;
}) => {
  const room = ROOM[device];
  const { host, trail } = trailOf(snippet.url);
  const title = cutToWidth(snippet.title, room.title, (text) =>
    measure(text, room.titleSize),
  );
  const description = cutToWidth(
    snippet.description,
    room.description,
    (text) => measure(text, room.descriptionSize),
  );
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-white p-4 text-left text-[#4d5156]",
        device === "mobile" ? "max-w-[24rem]" : "max-w-[40.5rem]",
      )}
      style={{ fontFamily: 'Arial, "Liberation Sans", Helvetica, sans-serif' }}
    >
      <div className="mb-1.5 flex items-center gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#dadce0] bg-[#f1f3f4] text-[#5f6368]">
          <Globe className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm text-[#202124]">{host}</p>
          <p className="truncate text-xs">{trail}</p>
        </div>
      </div>
      <p
        className="leading-[1.3] wrap-anywhere text-[#1a0dab]"
        style={{ fontSize: room.titleSize }}
      >
        {title || "Your title"}
      </p>
      <p className="mt-1 text-sm leading-[1.58] wrap-anywhere">
        {description
          ? markWords(description, search).map(({ text, match }, index) =>
              match ? (
                <b key={index} className="font-bold">
                  {text}
                </b>
              ) : (
                text
              ),
            )
          : "Without a description, Google picks a passage from the page."}
      </p>
    </div>
  );
};

/** Table with the titles and descriptions of many pages and what to look at. */
const ManyPages = ({ measure }: { measure: Measure }) => {
  const source = useDataSource();
  const pages = useMemo(() => {
    if (!source.text.trim()) return undefined;
    const { headers, rows } = toTable(parseCsv(source.text).rows, true);
    return { list: checkPages(headers, rows, measure) };
  }, [source.text, measure]);
  const list = pages?.list ?? [];
  const flagged = list.filter(({ notes }) => notes.length).length;
  const headers = [
    "Page",
    "To check",
    "Title",
    "Title px",
    "Description",
    "Description px",
  ];
  const rows = list.map((page) => [
    page.url,
    page.notes.join(", "),
    page.title,
    String(page.titleWidth),
    page.description,
    String(page.descriptionWidth),
  ]);

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="List with a header row"
        accept=".csv,.tsv,.txt"
        placeholder="Paste rows from a spreadsheet or a crawler export with the columns url, title and description…"
        sample={SAMPLE_PAGES}
        compact
      />
      <StatusLine
        error={
          pages && !pages.list
            ? 'No column is called "title" or "description". Name them in the first row.'
            : undefined
        }
        success={
          list.length
            ? `${formatCount(list.length)} pages, ${formatCount(flagged)} to look at.`
            : undefined
        }
      />
      {list.length > 0 && (
        <>
          <DataGrid
            headers={headers}
            rows={rows}
            caption="Titles and descriptions with their widths"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadText(
                writeCsv([headers, ...rows]),
                "titles-checked.csv",
                "text/csv",
              )
            }
          >
            Download as CSV
          </Button>
        </>
      )}
    </div>
  );
};

/** Shows how a title and description may look in Google's results, and measures them. */
const GoogleSnippetPreview = () => {
  const source = useDataSource();
  const measure = useMeasure();
  const [mode, setMode] = useState<Mode>("fill");
  const [device, setDevice] = useState<Device>("desktop");
  const [filled, setFilled] = useState(EXAMPLE);
  const [search, setSearch] = useState("masala chai");

  const read = useMemo<Snippet | undefined>(() => {
    if (mode !== "paste" || !source.text.trim()) return undefined;
    const page = readPage(source.text);
    return {
      title: page.titles[0] ?? "",
      description: page.descriptions[0] ?? "",
      url: page.canonicals[0] ?? "",
    };
  }, [mode, source.text]);
  const snippet = mode === "paste" ? read : filled;

  /** Prepares the props of one box. */
  const field = (key: keyof Snippet) => ({
    value: filled[key],
    onChange: (value: string) => setFilled({ ...filled, [key]: value }),
  });

  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Start from"
        options={MODES}
        value={mode}
        onChange={setMode}
        className="max-w-full flex-wrap"
      />
      {mode === "many" ? (
        <ManyPages measure={measure} />
      ) : (
        <>
          <div className="space-y-4">
            <SegmentedControl
              label="Device"
              options={DEVICES}
              value={device}
              onChange={setDevice}
            />
            {snippet && (
              <Result
                snippet={snippet}
                search={search}
                device={device}
                measure={measure}
              />
            )}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
            <div className="min-w-0 space-y-4">
              {mode === "paste" ? (
                <>
                  <ProseInput
                    source={source}
                    label="Source of the page"
                    placeholder="Open your page, press Ctrl+U, copy everything and paste it here…"
                    sample={SAMPLE_SOURCE}
                    accept=".html,.htm,text/html"
                  />
                  {read && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setFilled(read);
                        setMode("fill");
                      }}
                    >
                      Edit these texts
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <TextField label="Title" {...field("title")} />
                  <TextField
                    label="Meta description"
                    rows={4}
                    {...field("description")}
                  />
                  <TextField
                    label="Address of the page"
                    inputMode="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    {...field("url")}
                  />
                </>
              )}
              <TextField
                label="What people search for"
                hint="Optional. Matching words appear in bold, as they do on Google."
                value={search}
                onChange={setSearch}
              />
              {mode === "fill" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFilled({ title: "", description: "", url: "" });
                    setSearch("");
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
            <div className="min-w-0 space-y-5">
              {snippet ? (
                <>
                  <div className="space-y-3">
                    <RoomBar
                      label="Title"
                      width={measure(
                        snippet.title.trim(),
                        ROOM[device].titleSize,
                      )}
                      room={ROOM[device].title}
                      length={snippet.title.trim().length}
                    />
                    <RoomBar
                      label="Description"
                      width={measure(
                        snippet.description.trim(),
                        ROOM[device].descriptionSize,
                      )}
                      room={ROOM[device].description}
                      length={snippet.description.trim().length}
                    />
                  </div>
                  <CheckList checks={checkSnippet(snippet, search, measure)} />
                </>
              ) : (
                <p className="text-sm text-muted">
                  Paste the source to see its result.
                </p>
              )}
            </div>
          </div>
          {snippet && (
            <TextOutput
              label="Tags for the head of your page"
              value={writeHead(snippet)}
              placeholder="Fill in a title to see the tags"
              filename="search-tags.html"
              mono
            />
          )}
        </>
      )}
    </div>
  );
};

export default GoogleSnippetPreview;
