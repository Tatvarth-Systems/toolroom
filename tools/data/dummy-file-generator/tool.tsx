"use client";

import { useMemo, useState } from "react";
import { FilePlus2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes, formatCount } from "@/tools/data/_table/format";
import { MadeFiles } from "@/tools/files/_kit/made-files";
import { Progress } from "@/tools/files/_kit/progress";
import { useJob } from "@/tools/files/_kit/use-job";

import {
  largest,
  planDummies,
  readSize,
  SMALLEST,
  type Around,
  type DummyKind,
  type Unit,
} from "./logic";

const KINDS: readonly { value: DummyKind; label: string }[] = [
  { value: "pdf", label: "PDF document" },
  { value: "jpg", label: "JPG picture" },
  { value: "png", label: "PNG picture" },
  { value: "zip", label: "ZIP archive" },
  { value: "txt", label: "Text file" },
  { value: "bin", label: "Plain data (.bin)" },
];

/** Limits that forms and services often have. */
const PRESETS: readonly (readonly [size: string, unit: Unit])[] = [
  ["100", "KB"],
  ["200", "KB"],
  ["1", "MB"],
  ["5", "MB"],
  ["10", "MB"],
  ["25", "MB"],
  ["100", "MB"],
  ["1", "GB"],
];

/** Dummy File Generator: makes files of an exact size, for testing upload limits. */
const DummyFileGenerator = () => {
  const [kind, setKind] = useState<DummyKind>("pdf");
  const [text, setText] = useState("5");
  const [unit, setUnit] = useState<Unit>("MB");
  const [thousand, setThousand] = useState<"1024" | "1000">("1024");
  const [around, setAround] = useState<Around>("exact");
  const [zeros, setZeros] = useState(false);
  const { run, cancel, read } = useJob("dummy");

  const size = readSize(text, unit, thousand === "1024" ? 1024 : 1000);
  const files = useMemo(
    () =>
      size === undefined
        ? []
        : planDummies(kind, size, `${text.trim()}${unit}`, around),
    [kind, size, text, unit, around],
  );
  const sizes = files.map((file) => file.size);
  const error =
    size === undefined
      ? "Enter a size, such as 5 or 2.5."
      : Math.min(...sizes) < SMALLEST[kind]
        ? `A working file of this kind has at least ${formatCount(SMALLEST[kind])} bytes.`
        : Math.max(...sizes) > largest(kind)
          ? `The most for this kind is ${kind === "bin" || kind === "txt" ? formatBytes(largest(kind)) : "just under 2 GB"}.`
          : undefined;
  const input = useMemo(
    () => (error ? null : { kind, files, zeros: zeros && kind === "bin" }),
    [error, kind, files, zeros],
  );
  const { busy, progress, output, error: failure } = read(input);

  /** Makes the files, and saves a single one right away. */
  const start = async () => {
    if (!input) return;
    const made = await run(input);
    if (made?.length === 1) downloadBlob(made[0].data, made[0].name);
  };

  return (
    <div className="space-y-5">
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <SelectField
          label="Kind of file"
          value={kind}
          onChange={(value) => setKind(value as DummyKind)}
          options={KINDS}
          hint={
            kind === "bin"
              ? "Has no format, so programs can't open it."
              : "Opens in normal programs, so checks of the file type let it through."
          }
        />
        <div className="grid grid-cols-[1fr_auto] items-start gap-2">
          <NumberField
            label="Size"
            value={text}
            onChange={setText}
            error={error}
            hint={size !== undefined && `${formatCount(size)} bytes`}
          />
          <SelectField
            label="Unit"
            value={unit}
            onChange={(value) => setUnit(value as Unit)}
            options={(["bytes", "KB", "MB", "GB"] as const).map((value) => ({
              value,
              label: value,
            }))}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map(([value, one]) => (
          <Button
            key={`${value}${one}`}
            variant="secondary"
            size="sm"
            aria-pressed={text === value && unit === one}
            onClick={() => {
              setText(value);
              setUnit(one);
            }}
          >
            {value} {one}
          </Button>
        ))}
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <SelectField
          label="Around the limit"
          value={around}
          onChange={(value) => setAround(value as Around)}
          options={[
            { value: "exact", label: "Exactly this size" },
            { value: "below", label: "One byte less" },
            { value: "above", label: "One byte more" },
            { value: "all", label: "All three" },
          ]}
          hint="A limit of 5 MB should accept the first two and refuse one byte more."
        />
        <div className="space-y-1.5">
          <p className="text-sm font-medium">One KB is</p>
          <SegmentedControl
            label="One KB is"
            options={[
              { value: "1024", label: "1,024 bytes" },
              { value: "1000", label: "1,000 bytes" },
            ]}
            value={thousand}
            onChange={setThousand}
          />
        </div>
        {kind === "bin" && (
          <Checkbox
            label="Fill with zeros instead of random bytes"
            checked={zeros}
            onChange={() => setZeros(!zeros)}
          />
        )}
      </div>
      {busy ? (
        <Progress
          label="Making the files"
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        <Button size="lg" disabled={!input} onClick={() => void start()}>
          <FilePlus2 aria-hidden="true" />
          {around === "all" ? "Make three files" : "Make the file"}
        </Button>
      )}
      {failure && <StatusLine error={failure} />}
      {output && (
        <MadeFiles
          files={output}
          saved={output.length === 1}
          summary={output
            .map(({ data }) => `${formatCount(data.size)} bytes`)
            .join(", ")}
        />
      )}
    </div>
  );
};

export default DummyFileGenerator;
