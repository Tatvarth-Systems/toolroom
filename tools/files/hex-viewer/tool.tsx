"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import { amountOf } from "../_kit/amount";
import { FolderDrop } from "../_kit/folder-drop";
import { Progress } from "../_kit/progress";
import { splitName } from "../_kit/safe-path";
import { SampleButton } from "../_kit/sample-button";
import { useJob } from "../_kit/use-job";
import { HexGrid } from "./hex-grid";
import {
  MOST_HITS,
  parseRange,
  PART,
  placeText,
  readValues,
  toNeedles,
  writeBytes,
  type CopyKind,
  type Range,
  type SearchKind,
} from "./logic";

/** Largest stretch that can be copied; more would make other programs stall. */
const MOST_COPIED = 64 * 1024;

const COPY_KINDS: readonly { value: CopyKind; label: string }[] = [
  { value: "hex", label: "Hex" },
  { value: "text", label: "Text" },
  { value: "base64", label: "Base64" },
  { value: "c", label: "C array" },
];

/** Reads a stretch of a file, again whenever it changes. */
const useBytes = (file: File, from: number, to: number) => {
  const [state, setState] = useState<{
    file: File;
    from: number;
    to: number;
    bytes?: Uint8Array<ArrayBuffer>;
  }>();
  useEffect(() => {
    let live = true;
    file
      .slice(from, to)
      .arrayBuffer()
      .then(
        (data) =>
          live && setState({ file, from, to, bytes: new Uint8Array(data) }),
        () => live && setState({ file, from, to }),
      );
    return () => {
      live = false;
    };
  }, [file, from, to]);
  const fits = state?.file === file && state.from === from && state.to === to;
  return {
    bytes: fits ? state.bytes : undefined,
    failed: fits && !state.bytes,
  };
};

/** Shows what the marked bytes mean, and copies or saves them. */
const Marked = ({ file, range }: { file: File; range: Range }) => {
  const [little, setLittle] = useState(true);
  const [kind, setKind] = useState<CopyKind>("hex");
  const length = range.to - range.from + 1;
  const isShort = length <= MOST_COPIED;
  // Numbers need up to eight bytes, even when fewer are marked.
  const { bytes } = useBytes(
    file,
    range.from,
    range.from + Math.max(8, isShort ? length : 8),
  );
  const values = useMemo(
    () => (bytes ? readValues(bytes.subarray(0, 8), little) : []),
    [bytes, little],
  );
  const text = useMemo(
    () => (bytes && isShort ? writeBytes(bytes.subarray(0, length), kind) : ""),
    [bytes, isShort, length, kind],
  );
  const places =
    length > 1
      ? `${placeText(range.from, file.size)} to ${placeText(range.to, file.size)}`
      : placeText(range.from, file.size);
  return (
    <section
      aria-label="Marked bytes"
      className="space-y-4 rounded-lg border border-border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm">
          <span className="font-medium">{amountOf(length, "byte")} marked</span>{" "}
          <span className="font-mono text-xs text-muted">{places}</span>{" "}
          <span className="text-xs text-muted">
            (byte {formatCount(range.from)} counted from 0)
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {isShort && (
            <>
              <InlineSelect
                label="Copy as"
                value={kind}
                options={COPY_KINDS}
                onChange={setKind}
              />
              <CopyButton value={text} />
            </>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadBlob(
                file.slice(range.from, range.to + 1),
                `${splitName(file.name)[0]} ${placeText(range.from, file.size)}.bin`,
              )
            }
          >
            <Download aria-hidden="true" />
            Save these bytes
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium">Read as a number or letter</h3>
          <SegmentedControl
            label="Order of the bytes"
            options={[
              { value: "little", label: "Little endian" },
              { value: "big", label: "Big endian" },
            ]}
            value={little ? "little" : "big"}
            onChange={(value) => setLittle(value === "little")}
          />
        </div>
        <dl className="grid gap-x-6 text-sm sm:grid-cols-2">
          {values.map(({ label, value }) => (
            <div
              key={label}
              className="flex justify-between gap-3 border-b border-border py-1.5"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 text-right font-mono text-xs leading-5 break-all">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

/** The bytes of one file, with search and places to go to. */
const Viewer = ({ file }: { file: File }) => {
  const [part, setPart] = useState(0);
  const [marked, setMarked] = useState<Range | null>(null);
  const [jump, setJump] = useState(0);
  const [placeInput, setPlaceInput] = useState("");
  const [placeError, setPlaceError] = useState("");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<SearchKind>("text");
  const [matchCase, setMatchCase] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [current, setCurrent] = useState(0);
  const parts = Math.max(1, Math.ceil(file.size / PART));
  const start = part * PART;
  const { bytes, failed } = useBytes(file, start, start + PART);
  const needles = useMemo(
    () => toNeedles(query, kind, matchCase),
    [query, kind, matchCase],
  );
  const input = useMemo(
    () => (needles.length ? { file, needles } : null),
    [file, needles],
  );
  const { run, cancel, read } = useJob("findBytes");
  const { busy, progress, output, error } = read(input);
  const hits = output?.hits;
  const found = useMemo(() => {
    const places = new Set<number>();
    for (const { at, length } of hits ?? [])
      if (at + length > start && at < start + PART)
        for (let index = 0; index < length; index += 1) places.add(at + index);
    return places;
  }, [hits, start]);

  /** Marks a stretch and brings it into view. */
  const show = (range: Range) => {
    setMarked(range);
    setPart(Math.floor(range.from / PART));
    setJump((count) => count + 1);
  };
  /** Shows another part from its beginning. */
  const turn = (next: number) => {
    setMarked(null);
    setPart(Math.min(parts - 1, Math.max(0, next)));
  };
  /** Marks bytes, and turns to the part where the arrow keys led. */
  const mark = (range: Range) => {
    const outside = range.from < start || range.to >= start + PART;
    // A stretch that grows over the edge is shown at the end that moved.
    if (outside && range.from === range.to) show(range);
    else setMarked(range);
  };
  /** Goes to what was typed. */
  const go = (event: FormEvent) => {
    event.preventDefault();
    const range = parseRange(placeInput, file.size);
    setPlaceError(
      range
        ? ""
        : `Type a place below ${formatCount(file.size)}, such as 1200, 0x4B0 or 0x10-0x1F.`,
    );
    if (range) show(range);
  };
  /** Shows a find, going round at the end. */
  const showHit = (list: NonNullable<typeof hits>, index: number) => {
    const next = (index + list.length) % list.length;
    setCurrent(next);
    show({ from: list[next].at, to: list[next].at + list[next].length - 1 });
  };
  /** Searches, or goes to the next find when the search is done already. */
  const search = async (event: FormEvent) => {
    event.preventDefault();
    if (hits?.length) return showHit(hits, current + 1);
    setSearchError(
      !input && kind === "hex" && query
        ? "Type whole bytes with two digits each, such as FF D8."
        : "",
    );
    const result = input && (await run(input));
    if (result?.hits.length) showHit(result.hits, 0);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <form onSubmit={(event) => void search(event)} className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <SegmentedControl
              label="What to search for"
              options={[
                { value: "text", label: "Text" },
                { value: "hex", label: "Hex" },
              ]}
              value={kind}
              onChange={setKind}
            />
            {kind === "text" && (
              <Checkbox
                label="Match case"
                checked={matchCase}
                onChange={() => setMatchCase(!matchCase)}
              />
            )}
          </div>
          <div className="flex gap-2">
            <Input
              type="search"
              aria-label={kind === "text" ? "Text to find" : "Bytes to find"}
              placeholder={kind === "text" ? "Find text" : "FF D8 FF"}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchError("");
              }}
            />
            <Button type="submit" variant="secondary" disabled={!query || busy}>
              <Search aria-hidden="true" />
              {hits?.length ? "Next" : "Find"}
            </Button>
            {hits && hits.length > 1 && (
              <Button
                variant="ghost"
                aria-label="Previous find"
                onClick={() => showHit(hits, current - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
            )}
          </div>
          <p role="status" className="text-sm text-muted">
            {hits &&
              (hits.length
                ? `${formatCount(current + 1)} of ${output.more ? `the first ${formatCount(MOST_HITS)}` : formatCount(hits.length)}`
                : "Not in the file.")}
          </p>
          {(searchError || error) && (
            <StatusLine error={searchError || error} />
          )}
        </form>
        <form onSubmit={go} className="space-y-2">
          <label
            htmlFor="hex-place"
            className="flex h-9 items-center text-sm font-medium"
          >
            Go to a place
          </label>
          <div className="flex gap-2">
            <Input
              id="hex-place"
              placeholder="0x4B0"
              value={placeInput}
              onChange={(event) => setPlaceInput(event.target.value)}
            />
            <Button type="submit" variant="secondary" disabled={!placeInput}>
              Go
            </Button>
          </div>
          {placeError && <StatusLine error={placeError} />}
        </form>
      </div>
      {busy && (
        <Progress label="Searching" progress={progress} onCancel={cancel} />
      )}
      {failed && (
        <StatusLine error="The file can't be read any more. It may have been moved or changed. Choose it again." />
      )}
      <HexGrid
        bytes={bytes ?? new Uint8Array()}
        start={start}
        size={file.size}
        marked={marked}
        found={found}
        jump={jump}
        onMark={mark}
      />
      {parts > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={!part}
            onClick={() => turn(part - 1)}
          >
            <ChevronLeft aria-hidden="true" />
            Previous part
          </Button>
          <input
            type="range"
            min={0}
            max={parts - 1}
            value={part}
            aria-label="Part of the file"
            aria-valuetext={`Part ${part + 1} of ${parts}`}
            onChange={(event) => turn(Number(event.target.value))}
            className="min-w-24 flex-1 accent-accent"
          />
          <span className="text-sm text-muted tabular-nums">
            Part {formatCount(part + 1)} of {formatCount(parts)}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={part === parts - 1}
            onClick={() => turn(part + 1)}
          >
            Next part
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
      {marked ? (
        <Marked file={file} range={marked} />
      ) : (
        <p className="text-sm text-muted">
          Choose a byte to see it as a number, a letter or a date.
        </p>
      )}
    </div>
  );
};

/** Hex Viewer: shows the bytes of any file, however large, and finds text and bytes in it. */
const HexViewer = () => {
  const [file, setFile] = useState<File>();
  /** Opens a small picture, whose parts are easy to recognize. */
  const openSample = async () => {
    const { drawSample } = await import("@/tools/design/_kit/sample-picture");
    drawSample().toBlob(
      (blob) => blob && setFile(new File([blob], "Market.png")),
      "image/png",
    );
  };
  if (!file)
    return (
      <FolderDrop
        multiple={false}
        folders={false}
        onFiles={([first]) => setFile(first.file)}
        title="Drop any file here"
        hint="Files of many gigabytes open at once. They are read on this device, not uploaded."
        className="py-12"
      >
        <SampleButton onClick={() => void openSample()} />
      </FolderDrop>
    );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
        <p className="min-w-0 text-sm">
          <span className="font-medium break-all">{file.name}</span>{" "}
          <span className="text-muted">
            {file.size < 1024
              ? amountOf(file.size, "byte")
              : `${formatBytes(file.size)}, ${amountOf(file.size, "byte")}`}
          </span>
        </p>
        <Button variant="ghost" size="sm" onClick={() => setFile(undefined)}>
          <RotateCcw aria-hidden="true" />
          Another file
        </Button>
      </div>
      {file.size ? (
        <Viewer file={file} />
      ) : (
        <StatusLine error="This file is empty. It holds no bytes at all." />
      )}
    </div>
  );
};

export default HexViewer;
