"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CircleCheck,
  CircleX,
  Download,
  Eraser,
  RefreshCw,
  Square,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadText } from "@/lib/download";
import { OptionBar } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes } from "@/tools/data/_table/format";
import { BROKEN_HASHES } from "@/tools/developer/_kit/hash-names";
import { KeyField } from "@/tools/developer/_kit/key-field";
import { ValueList } from "@/tools/developer/_kit/value-list";

import { hashFile } from "./hash-file";
import {
  CHECKSUMS,
  judgeFile,
  parseChecksums,
  writeChecksumFile,
  type ChecksumName,
  type Checksums,
  type Expected,
} from "./logic";

type Entry = {
  id: number;
  file: File;
  state: "waiting" | "reading" | "done" | "failed" | "stopped";
  /** Bytes read so far. */
  done: number;
  checksums: Checksums;
};

/** Says whether a file matches the published checksum. */
const Verdict = ({
  entry,
  expected,
}: {
  entry: Entry;
  expected: readonly Expected[];
}) => {
  const verdict = judgeFile(entry.file.name, entry.checksums, expected);
  if (!verdict)
    return (
      expected.length > 0 && (
        <p className="text-sm text-muted">
          The pasted list has no line for this file name.
        </p>
      )
    );
  if (verdict.state === "missing")
    return (
      <p className="text-sm text-warning">
        The checksum you pasted is {verdict.type}. Tick it above and press
        Calculate again.
      </p>
    );
  return verdict.state === "match" ? (
    <p className="flex items-center gap-1.5 text-sm font-medium text-success">
      <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
      Matches the {verdict.type} checksum
    </p>
  ) : (
    <p className="flex items-center gap-1.5 text-sm font-medium text-danger">
      <CircleX className="size-4 shrink-0" aria-hidden="true" />
      Doesn&apos;t match the {verdict.type} checksum. Don&apos;t open the file;
      download it again.
    </p>
  );
};

/** One file: its progress while it is read, then its checksums and verdict. */
const FileResult = ({
  entry,
  expected,
}: {
  entry: Entry;
  expected: readonly Expected[];
}) => {
  const { file, state, done, checksums } = entry;
  const percent = file.size ? Math.floor((done / file.size) * 100) : 0;
  return (
    <li className="space-y-3 rounded-lg border border-border p-4">
      <p className="text-sm">
        <span className="font-medium break-all">{file.name}</span>{" "}
        <span className="text-muted">
          · {formatBytes(file.size)}
          {state === "waiting" && " · waiting"}
          {state === "stopped" && " · stopped"}
        </span>
      </p>
      {state === "reading" && (
        <div className="flex items-center gap-3 text-xs text-muted tabular-nums">
          <progress
            value={percent}
            max={100}
            aria-label={`Reading ${file.name}`}
            className="h-2 w-full accent-accent"
          />
          {percent}%
        </div>
      )}
      {state === "failed" && (
        <p className="text-sm text-danger">
          This file couldn&apos;t be read. It may have been moved or changed, or
          it is a folder.
        </p>
      )}
      {state === "done" && (
        <>
          <Verdict entry={entry} expected={expected} />
          <ValueList
            items={CHECKSUMS.flatMap((type) => {
              const value = checksums[type];
              return value ? [{ label: type, value }] : [];
            })}
          />
        </>
      )}
    </li>
  );
};

/** File checksum calculator for any number of files of any size, with a check against published values. */
const FileChecksum = () => {
  const [types, setTypes] = useState<ChecksumName[]>(["SHA-256"]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [expectedText, setExpectedText] = useState("");
  const job = useRef<AbortController | null>(null);
  const nextId = useRef(0);

  const expected = useMemo(() => parseChecksums(expectedText), [expectedText]);
  const finished = entries.filter((entry) => entry.state === "done");

  // Stops reading when the visitor leaves the page.
  useEffect(() => () => job.current?.abort(), []);

  /** Reads files one after another, replacing whatever was listed before. */
  const run = async (files: readonly File[]) => {
    job.current?.abort();
    const controller = new AbortController();
    job.current = controller;
    const queue = files.map((file): Entry => ({
      id: nextId.current++,
      file,
      state: "waiting",
      done: 0,
      checksums: {},
    }));
    setEntries(queue);
    setBusy(true);
    for (const { id, file } of queue) {
      /** Changes this file's entry. */
      const update = (change: Partial<Entry>) =>
        setEntries((current) =>
          current.map((item) =>
            item.id === id ? { ...item, ...change } : item,
          ),
        );
      update({ state: "reading" });
      const checksums = await hashFile(
        file,
        types,
        (done) => update({ done }),
        controller.signal,
      );
      if (controller.signal.aborted) break;
      update(checksums ? { state: "done", checksums } : { state: "failed" });
    }
    // A newer job may have started meanwhile, and it owns the busy state now.
    if (job.current === controller) setBusy(false);
  };

  /** Stops the current job and marks what wasn't finished. */
  const stop = () => {
    job.current?.abort();
    setEntries((current) =>
      current.map((entry) =>
        entry.state === "waiting" || entry.state === "reading"
          ? { ...entry, state: "stopped" }
          : entry,
      ),
    );
  };

  /** Adds or removes a type of checksum, keeping at least one. */
  const toggleType = (type: ChecksumName) =>
    setTypes((current) => {
      const next = CHECKSUMS.filter((item) =>
        item === type ? !current.includes(item) : current.includes(item),
      );
      return next.length ? next : current;
    });

  return (
    <div className="space-y-5">
      <OptionBar>
        <span className="text-sm text-muted">Calculate</span>
        {CHECKSUMS.map((type) => (
          <Checkbox
            key={type}
            label={BROKEN_HASHES.has(type) ? `${type} (older)` : type}
            checked={types.includes(type)}
            onChange={() => toggleType(type)}
          />
        ))}
      </OptionBar>

      <div className="grid gap-5 lg:grid-cols-2">
        <FileDrop
          accept=""
          multiple
          onFiles={(files) => void run(files)}
          title="Drop one or more files here"
          hint="Any type and any size. Files are read on this device, not uploaded."
        />
        <KeyField
          label="Published checksum, to check against"
          value={expectedText}
          onChange={setExpectedText}
          rows={6}
          placeholder="Paste the checksum from the download page, or a whole SHA256SUMS file"
          error={
            expectedText.trim() && !expected.length
              ? "No MD5, SHA-1, SHA-256 or SHA-512 checksum found in this text."
              : undefined
          }
        />
      </div>

      {entries.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {busy ? (
            <Button variant="secondary" size="sm" onClick={stop}>
              <Square aria-hidden="true" />
              Stop
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void run(entries.map((entry) => entry.file))}
            >
              <RefreshCw aria-hidden="true" />
              Calculate again
            </Button>
          )}
          {types.map(
            (type) =>
              finished.some((entry) => entry.checksums[type]) && (
                <Button
                  key={type}
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    downloadText(
                      writeChecksumFile(
                        finished.map(({ file, checksums }) => ({
                          name: file.name,
                          checksums,
                        })),
                        type,
                      ),
                      `${type.replace("-", "")}SUMS`,
                      "text/plain",
                    )
                  }
                >
                  <Download aria-hidden="true" />
                  Save {type.replace("-", "")}SUMS
                </Button>
              ),
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              job.current?.abort();
              setEntries([]);
            }}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      )}

      <ul className="space-y-3">
        {entries.map((entry) => (
          <FileResult key={entry.id} entry={entry} expected={expected} />
        ))}
      </ul>
    </div>
  );
};

export default FileChecksum;
