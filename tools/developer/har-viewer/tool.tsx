"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Stat } from "@/components/ui/stat";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import {
  formatBytes,
  formatCount,
  renameExtension,
} from "@/tools/data/_table/format";

import { writeCurl } from "../_kit/curl";
import {
  cleanHar,
  isFailed,
  pickEntries,
  readHar,
  toRequest,
  type Entry,
  type Filter,
  type Har,
  type Kind,
  type SortKey,
} from "./logic";
import { SAMPLE } from "./sample";

const KINDS = [
  { value: "all", label: "All" },
  { value: "document", label: "Pages" },
  { value: "api", label: "API and data" },
  { value: "script", label: "Scripts" },
  { value: "style", label: "Styles" },
  { value: "image", label: "Images" },
  { value: "font", label: "Fonts" },
  { value: "media", label: "Audio and video" },
  { value: "other", label: "Other" },
] as const satisfies readonly { value: Kind | "all"; label: string }[];
const SORTS = [
  { value: "start", label: "In order" },
  { value: "time", label: "Slowest first" },
  { value: "size", label: "Largest first" },
  { value: "status", label: "Highest status first" },
  { value: "name", label: "Name" },
] as const satisfies readonly { value: SortKey; label: string }[];

/** Rows added each time. */
const PAGE = 200;
/** Characters of a body shown. */
const BODY_LENGTH = 20_000;
/** Milliseconds from which a request counts as slow. */
const SLOW = 1000;

/** Writes milliseconds as ms or s. */
const formatTime = (ms: number): string =>
  ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`;

/** Foldable text of a request or an answer. */
const Body = ({ title, text }: { title: string; text: string }) => (
  <details>
    <summary className="cursor-pointer py-1 font-medium">{title}</summary>
    <pre className="max-h-80 overflow-auto rounded-md bg-surface-muted p-3 font-mono text-xs break-all whitespace-pre-wrap">
      {text.slice(0, BODY_LENGTH)}
      {text.length > BODY_LENGTH && "\n…"}
    </pre>
  </details>
);

/** Foldable list of headers. */
const Headers = ({
  title,
  headers,
}: {
  title: string;
  headers: Entry["requestHeaders"];
}) =>
  headers.length > 0 && (
    <details>
      <summary className="cursor-pointer py-1 font-medium">
        {title} ({headers.length})
      </summary>
      <dl className="space-y-1 rounded-md bg-surface-muted p-3 font-mono text-xs">
        {headers.map(({ name, value }, index) => (
          <div key={index} className="break-all">
            <dt className="inline text-muted">{name}: </dt>
            <dd className="inline">{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );

/** Everything about one request. */
const Details = ({ entry }: { entry: Entry }) => (
  <div className="space-y-3 border-t border-border bg-surface px-4 py-3 text-sm">
    <p className="font-mono text-xs break-all">{entry.url}</p>
    {entry.error && <p className="text-danger">{entry.error}</p>}
    {entry.timings.length > 0 && (
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-muted">
        {entry.timings.map(({ label, ms }) => (
          <li key={label}>
            {label}{" "}
            <span className="font-medium text-foreground tabular-nums">
              {formatTime(ms)}
            </span>
          </li>
        ))}
      </ul>
    )}
    <Headers title="Request headers" headers={entry.requestHeaders} />
    {entry.requestBody && <Body title="Sent data" text={entry.requestBody} />}
    <Headers title="Response headers" headers={entry.responseHeaders} />
    {entry.responseBody && <Body title="Answer" text={entry.responseBody} />}
    {entry.binary && (
      <p className="text-muted">The answer is a file, not text.</p>
    )}
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton
        value={writeCurl(toRequest(entry), { shell: "bash", multiline: true })}
        label="Copy as cURL"
      />
      <span className="text-xs text-muted">
        Includes cookies and tokens, so don&apos;t share it.
      </span>
    </div>
  </div>
);

/** One request in the list, with its bar on the time line; a click opens the details. */
const EntryRow = ({
  entry,
  duration,
  open,
  onToggle,
}: {
  entry: Entry;
  duration: number;
  open: boolean;
  onToggle: () => void;
}) => (
  <li>
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="grid w-full cursor-pointer grid-cols-[3rem_1fr_auto] items-center gap-x-3 gap-y-1 px-3 py-2 text-left text-sm hover:bg-surface-muted sm:grid-cols-[3rem_1fr_5rem_5rem_8rem]"
    >
      <span
        className={cn(
          "font-medium tabular-nums",
          isFailed(entry) ? "text-danger" : "text-muted",
        )}
      >
        {entry.status || "✕"}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">
          {entry.method !== "GET" && (
            <span className="text-muted">{entry.method} </span>
          )}
          {entry.name}
        </span>
        <span className="block truncate text-xs text-muted">{entry.host}</span>
      </span>
      <span className="hidden text-right text-muted tabular-nums sm:block">
        {entry.size === undefined
          ? "–"
          : entry.size
            ? formatBytes(entry.size)
            : "cached"}
      </span>
      <span
        className={cn(
          "text-right tabular-nums",
          entry.time >= SLOW && "font-medium text-warning",
        )}
      >
        {formatTime(entry.time)}
      </span>
      <span
        aria-hidden="true"
        className="relative hidden h-2 rounded-full bg-surface-muted sm:block"
      >
        <span
          className={cn(
            "absolute h-full min-w-0.5 rounded-full",
            isFailed(entry) ? "bg-danger" : "bg-accent",
          )}
          style={{
            left: `${duration ? Math.min(99, (entry.start / duration) * 100) : 0}%`,
            width: `${duration ? Math.min(100, (entry.time / duration) * 100) : 0}%`,
          }}
        />
      </span>
    </button>
    {open && <Details entry={entry} />}
  </li>
);

/** Saves a copy of the file without private values. */
const CleanCopy = ({ har, name }: { har: Har; name: string }) => {
  const [bodies, setBodies] = useState(true);
  const [removed, setRemoved] = useState<number | null>(null);
  return (
    <section
      className="space-y-3 rounded-lg border border-border p-4"
      aria-labelledby="share"
    >
      <h3 id="share" className="font-display text-lg font-semibold">
        Make a copy that is safer to share
      </h3>
      <p className="text-sm text-muted">
        A HAR file holds your cookies and login tokens. Anyone who gets it may
        be able to use your account. This copy has cookies, logins, tokens and
        known kinds of keys removed.
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Checkbox
          label="Remove sent data and answers too"
          checked={bodies}
          onChange={(event) => setBodies(event.target.checked)}
        />
        <Button
          size="sm"
          onClick={() => {
            const clean = cleanHar(har.raw, { bodies });
            downloadText(
              clean.text,
              renameExtension(name, "clean.har", "requests"),
              "application/json",
            );
            setRemoved(clean.removed);
          }}
        >
          <Download aria-hidden="true" />
          Download clean copy
        </Button>
      </div>
      <p role="status" className="text-sm">
        {removed !== null &&
          `${formatCount(removed)} private ${removed === 1 ? "value" : "values"} removed. Look through the copy before you send it, because names and addresses can still be in it.`}
      </p>
    </section>
  );
};

/** Opens a HAR file, lists its requests and writes a cleaned copy. */
const HarViewer = () => {
  const [file, setFile] = useState<{ name: string; har: Har } | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>({
    text: "",
    kind: "all",
    failedOnly: false,
    sort: "start",
  });
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const entries = file?.har.entries;
  const wanted = useDeferredValue(filter);
  const picked = useMemo(
    () => (entries ? pickEntries(entries, wanted) : []),
    [entries, wanted],
  );
  const slowest = useMemo(
    () => entries?.reduce((most, { time }) => Math.max(most, time), 0) ?? 0,
    [entries],
  );

  /** Shows the contents of a file. */
  const load = (name: string, text: string) => {
    const result = readHar(text);
    setError(result.ok ? "" : result.error);
    setFile(result.ok ? { name, har: result.value } : null);
    setOpen(null);
    setShown(PAGE);
  };
  /** Changes the filter and starts the list from the top. */
  const change = (next: Partial<Filter>) => {
    setFilter((current) => ({ ...current, ...next }));
    setShown(PAGE);
  };

  return (
    <div className="space-y-5">
      <FileDrop
        accept=".har,.json,application/json"
        title="Drop a HAR file here"
        hint="It is opened by your browser and never uploaded."
        className={cn(file && "py-4")}
        onFiles={async ([chosen]) => {
          try {
            load(chosen.name, await chosen.text());
          } catch {
            setError(`${chosen.name} couldn't be read. It may be too large.`);
          }
        }}
      />
      {!file && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => load("sample.har", JSON.stringify(SAMPLE))}
        >
          Try it with a sample
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {file && entries && (
        <>
          <p className="text-sm font-medium break-all">
            {file.name}
            {file.har.creator && (
              <span className="text-muted"> from {file.har.creator}</span>
            )}
          </p>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Requests" value={formatCount(entries.length)} />
            <Stat
              label="Failed"
              value={formatCount(entries.filter(isFailed).length)}
            />
            <Stat
              label="Sent over the network"
              value={formatBytes(
                entries.reduce((sum, { size = 0 }) => sum + size, 0),
              )}
            />
            <Stat label="Slowest request" value={formatTime(slowest)} />
          </dl>

          <div className="space-y-3">
            <TextField
              label="Search"
              value={filter.text}
              onChange={(text) => change({ text })}
              placeholder="Part of an address, POST, 404…"
              spellCheck={false}
              autoCapitalize="off"
            />
            <OptionBar>
              <InlineSelect
                label="Type"
                value={filter.kind}
                options={KINDS}
                onChange={(kind) => change({ kind })}
              />
              <InlineSelect
                label="Sort"
                value={filter.sort}
                options={SORTS}
                onChange={(sort) => change({ sort })}
              />
              <Checkbox
                label="Only failed"
                checked={filter.failedOnly}
                onChange={(event) =>
                  change({ failedOnly: event.target.checked })
                }
              />
            </OptionBar>
          </div>

          {picked.length ? (
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
              {picked.slice(0, shown).map((entry) => (
                <EntryRow
                  key={entry.index}
                  entry={entry}
                  duration={file.har.duration}
                  open={open === entry.index}
                  onToggle={() =>
                    setOpen((current) =>
                      current === entry.index ? null : entry.index,
                    )
                  }
                />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No request fits this search.</p>
          )}
          {picked.length > shown && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShown((count) => count + PAGE)}
            >
              Show {formatCount(Math.min(PAGE, picked.length - shown))} more of{" "}
              {formatCount(picked.length)}
            </Button>
          )}

          <CleanCopy key={file.name} har={file.har} name={file.name} />
        </>
      )}
    </div>
  );
};

export default HarViewer;
