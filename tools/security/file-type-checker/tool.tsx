"use client";

import { useRef, useState } from "react";

import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import { FindingList } from "../_kit/finding-list";
import { inspectFile, type FileReport } from "./logic";

type Entry = {
  id: number;
  name: string;
  size: number;
  report?: FileReport;
  error?: string;
};

/** Longest list of names shown from an archive. */
const SHOWN = 200;

/** What was found out about one file. */
const Report = ({ entry }: { entry: Entry }) => {
  const { name, size, report, error } = entry;
  return (
    <li className="space-y-4 rounded-lg border border-border p-4 sm:p-5">
      <div>
        <p className="text-sm break-all text-muted">
          {/* Shows hidden characters instead of obeying them. */}
          {name.replace(
            /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu,
            "�",
          )}{" "}
          · {formatBytes(size)}
        </p>
        {report && <p className="text-xl font-semibold">{report.type}</p>}
        {report && report.start && (
          <p className="mt-1 font-mono text-xs break-all text-muted">
            Starts with {report.start}
          </p>
        )}
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      {report && (
        <FindingList
          findings={report.findings}
          nothing={`${
            report.endings.length
              ? "Name and content fit together."
              : "The content has no signature that this page knows, so it can't be compared with the name."
          } This isn't a virus scan, so a harmful file can still look like this.`}
        />
      )}
      {report && report.inside.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">
            {formatCount(report.inside.length)}{" "}
            {report.inside.length === 1 ? "file" : "files"} inside
          </summary>
          <ul className="mt-2 space-y-0.5 font-mono text-xs break-all text-muted">
            {report.inside.slice(0, SHOWN).map((path, index) => (
              <li key={index}>{path}</li>
            ))}
          </ul>
          {report.inside.length > SHOWN && (
            <p className="mt-1 text-muted">
              and {formatCount(report.inside.length - SHOWN)} more
            </p>
          )}
        </details>
      )}
    </li>
  );
};

/** Compares the name of a file with its real content, without opening it. */
const FileTypeChecker = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const nextId = useRef(0);

  /** Checks files one after another; the newest are shown first. */
  const add = async (files: File[]) => {
    for (const file of files) {
      const entry: Entry = {
        id: nextId.current++,
        name: file.name,
        size: file.size,
      };
      try {
        entry.report = await inspectFile({
          name: file.name,
          size: file.size,
          read: async (start, end) =>
            new Uint8Array(await file.slice(start, end).arrayBuffer()),
        });
      } catch {
        entry.error =
          "This file couldn't be read. Folders can't be checked; for a file, try saving it again.";
      }
      setEntries((current) => [entry, ...current]);
    }
  };

  return (
    <div className="space-y-5">
      <FileDrop
        accept=""
        multiple
        onFiles={(files) => void add(files)}
        title="Drop a file that you don't trust"
        hint="Any type. Save it first, but don't open it. It is only read here, not run or uploaded."
        className={entries.length ? "py-5" : "py-12"}
      />
      <ul className="space-y-4" aria-live="polite">
        {entries.map((entry) => (
          <Report key={entry.id} entry={entry} />
        ))}
      </ul>
    </div>
  );
};

export default FileTypeChecker;
