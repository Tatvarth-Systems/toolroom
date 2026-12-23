"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, CircleX, Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import { amountOf } from "../_kit/amount";
import { FolderDrop } from "../_kit/folder-drop";
import { Progress } from "../_kit/progress";
import { SampleButton } from "../_kit/sample-button";
import { useJob } from "../_kit/use-job";
import { dateText } from "../folder-to-file-list/logic";
import {
  betterTool,
  hex,
  letter,
  type DifferentRow,
  type FileComparison,
} from "./logic";

type Pair = { left: File; right: File };

/** Makes two texts that look the same but have different line endings. */
const samplePair = (): Pair => ({
  left: new File(
    ["Name,City\r\nAsha,Pune\r\nRavi,Goa\r\n"],
    "From Windows.csv",
  ),
  right: new File(["Name,City\nAsha,Pune\nRavi,Goa\n"], "From a Mac.csv"),
});

/** Shows sixteen bytes of one file, with the ones that differ marked. */
const Bytes = ({ own, other }: { own: number[]; other: number[] }) => (
  <>
    <td className="px-2 whitespace-nowrap">
      {own.map((byte, index) => (
        <span
          key={index}
          className={cn(
            "mr-1",
            byte !== other[index] && "rounded-sm bg-warning-soft text-warning",
          )}
        >
          {hex(byte)}
        </span>
      ))}
    </td>
    <td className="border-r border-border px-2 whitespace-pre text-muted last:border-r-0">
      {own.map(letter).join("")}
    </td>
  </>
);

/** Shows the first places where two files differ. */
const DifferentBytes = ({ rows }: { rows: readonly DifferentRow[] }) => (
  <div
    tabIndex={0}
    role="region"
    aria-label="Different bytes"
    className="max-h-96 overflow-auto rounded-md border border-border bg-surface"
  >
    <table className="font-mono text-xs leading-6">
      <thead className="sticky top-0 bg-surface-muted text-left font-sans">
        <tr>
          <th scope="col" className="px-2 font-medium">
            Place
          </th>
          <th scope="col" colSpan={2} className="px-2 font-medium">
            First file
          </th>
          <th scope="col" colSpan={2} className="px-2 font-medium">
            Second file
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ offset, left, right }) => (
          <tr key={offset} className="border-t border-border">
            <th
              scope="row"
              className="border-r border-border px-2 text-left font-normal text-muted"
            >
              {offset.toString(16).toUpperCase().padStart(8, "0")}
            </th>
            <Bytes own={left} other={right} />
            <Bytes own={right} other={left} />
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Says in a sentence how two files differ. */
const explain = (
  { first, different, common }: FileComparison,
  { left, right }: Pair,
): string => {
  const shorter = left.size < right.size ? "first" : "second";
  const gap = Math.abs(left.size - right.size);
  if (first === undefined)
    return common
      ? `The ${shorter} file is the beginning of the other one and ends ${amountOf(gap, "byte")} too early. That is typical of a download that was cut off.`
      : `The ${shorter} file is empty.`;
  const bytes = `${formatCount(different)} of ${amountOf(common, "byte")} ${different === 1 ? "is" : "are"} different, the first at place ${formatCount(first + 1)}.`;
  return gap
    ? `${bytes} The ${shorter} file is also ${amountOf(gap, "byte")} shorter.`
    : bytes;
};

/** Compare Files: says whether two files are the same, and where they differ. */
const CompareFiles = () => {
  const [left, setLeft] = useState<File | null>(null);
  const [right, setRight] = useState<File | null>(null);
  const [pair, setPair] = useState<Pair | null>(null);
  const { run, cancel, read } = useJob("compareFiles");
  const { busy, progress, output, error } = read(pair);

  /** Sets one or both files, and compares as soon as both are there. */
  const choose = (one: File | null, two: File | null) => {
    setLeft(one);
    setRight(two);
    const next = one && two ? { left: one, right: two } : null;
    setPair(next);
    if (next) void run(next);
  };

  const tool =
    pair && output && !output.same
      ? betterTool(pair.left.name, pair.right.name, output.text)
      : undefined;
  const sides = [
    {
      title: "First file",
      file: left,
      set: (file: File) => choose(file, right),
    },
    {
      title: "Second file",
      file: right,
      set: (file: File) => choose(left, file),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {sides.map(({ title, file, set }) => (
          <section key={title} aria-label={title} className="space-y-2">
            <h3 className="text-sm font-medium">{title}</h3>
            <FolderDrop
              // Two files dropped together fill both sides.
              onFiles={(files) =>
                files.length > 1
                  ? choose(files[0].file, files[1].file)
                  : set(files[0].file)
              }
              folders={false}
              title={file ? file.name : "Drop a file here"}
              hint={
                file
                  ? `${formatBytes(file.size)}, changed ${dateText(file.lastModified)}`
                  : "Any kind of file. Nothing is uploaded."
              }
              className="px-3 py-8 wrap-anywhere"
            />
          </section>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {!left && !right ? (
          <SampleButton
            onClick={() => {
              const sample = samplePair();
              choose(sample.left, sample.right);
            }}
          />
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              cancel();
              choose(null, null);
            }}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>
      {busy && (
        <Progress
          label="Comparing every byte"
          progress={progress}
          onCancel={() => choose(left, null)}
        />
      )}
      {error && <StatusLine error={error} />}
      {output && pair && (
        <div className="space-y-4">
          <div
            role="status"
            className={cn(
              "flex items-start gap-3 rounded-lg border px-4 py-3",
              output.same
                ? "border-success/40 bg-success-soft"
                : "border-warning/40 bg-warning-soft",
            )}
          >
            {output.same ? (
              <CircleCheck
                className="mt-0.5 size-5 shrink-0 text-success"
                aria-hidden="true"
              />
            ) : (
              <CircleX
                className="mt-0.5 size-5 shrink-0 text-warning"
                aria-hidden="true"
              />
            )}
            <div className="space-y-1 text-sm">
              <p className="font-medium">
                {output.same
                  ? "The files are identical."
                  : "The files are different."}
              </p>
              <p>
                {output.same
                  ? `All ${amountOf(pair.left.size, "byte")} are the same. Names and dates don't count.`
                  : explain(output, pair)}
              </p>
              {output.hidden && (
                <p>
                  As texts they look the same. They differ only in{" "}
                  {output.hidden.join(", ")}.
                </p>
              )}
              {tool && !output.hidden && (
                <p>
                  To see what changed in the content, use{" "}
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="font-medium underline underline-offset-2"
                  >
                    {tool.name}
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
          {output.rows.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-muted">
                {output.rows.length === 100
                  ? "The first places that differ, 16 bytes per row."
                  : "All places that differ, 16 bytes per row."}
              </p>
              <DifferentBytes rows={output.rows} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompareFiles;
