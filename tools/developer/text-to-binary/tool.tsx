"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { utf8Encode } from "../_kit/bytes";
import {
  bytesToText,
  describeCharacters,
  readBytes,
  writeBytes,
  type ByteFormat,
} from "./logic";

const SHOWN_CHARACTERS = 24;
const SAMPLE = "Hi ₹5 👋";

const DIRECTIONS = [
  { value: "write", label: "Text → bytes" },
  { value: "read", label: "Bytes → text" },
] as const;

const FORMATS = [
  { value: "binary", label: "Binary" },
  { value: "hex", label: "Hex" },
  { value: "decimal", label: "Decimal" },
  { value: "octal", label: "Octal" },
  { value: "base32", label: "Base32" },
] as const satisfies readonly { value: ByteFormat; label: string }[];

const SEPARATORS = [
  { value: " ", label: "Space" },
  { value: ", ", label: "Comma" },
  { value: "\n", label: "New line" },
  { value: "", label: "None" },
] as const;

/** Text and bytes converter with five number formats and a table of the bytes behind each character. */
const TextToBinary = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<"write" | "read">("write");
  const [format, setFormat] = useState<ByteFormat>("binary");
  const [separator, setSeparator] =
    useState<(typeof SEPARATORS)[number]["value"]>(" ");
  const writing = direction === "write";

  const input = useDeferredValue(source.text);
  const written = useMemo(
    () => (writing ? writeBytes(utf8Encode(input), format, separator) : ""),
    [writing, input, format, separator],
  );
  const read = useMemo(
    () => !writing && Boolean(input.trim()) && readBytes(input, format),
    [writing, input, format],
  );
  const decoded = useMemo(
    () => read && read.ok && bytesToText(read.value),
    [read],
  );
  const output = writing ? written : decoded ? decoded.text : "";
  const characters = useMemo(
    () =>
      describeCharacters(
        writing ? input : (decoded && decoded.utf8 && decoded.text) || "",
        format,
        SHOWN_CHARACTERS,
      ),
    [writing, input, decoded, format],
  );

  /** Flips the direction and uses the current result as the new input. */
  const swap = () => {
    setDirection(writing ? "read" : "write");
    source.setText(output);
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Direction"
          options={DIRECTIONS}
          value={direction}
          onChange={setDirection}
        />
        <InlineSelect
          label="Format"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        {writing && format !== "base32" && (
          <InlineSelect
            label="Between bytes"
            value={separator}
            options={
              format === "decimal"
                ? SEPARATORS.filter((option) => option.value)
                : SEPARATORS
            }
            onChange={setSeparator}
          />
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={swap}
          disabled={!output}
          className="ml-auto"
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap
        </Button>
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label={writing ? "Text" : "Bytes"}
          accept="text/*,.txt"
          placeholder={
            writing
              ? "Type or paste text"
              : "Paste bytes, with or without spaces"
          }
          sample={
            writing ? SAMPLE : writeBytes(utf8Encode(SAMPLE), format, " ")
          }
        />
        <OutputPanel
          id="bytes-output"
          label={writing ? "Bytes" : "Text"}
          value={output}
          filename={writing ? `${format}.txt` : "text.txt"}
          mime="text/plain"
          placeholder="The result appears here"
        />
      </div>

      <StatusLine
        error={
          read && !read.ok
            ? read.error
            : decoded && !decoded.utf8
              ? "These bytes aren't valid UTF-8 text, so each byte is shown as one character."
              : undefined
        }
      />

      {characters.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <caption className="px-3 py-2 text-left text-xs text-muted">
              Bytes behind each character
              {characters.length === SHOWN_CHARACTERS &&
                ` (first ${SHOWN_CHARACTERS})`}
            </caption>
            <thead className="bg-surface-muted text-xs text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Character</th>
                <th className="px-3 py-2 font-medium">Code point</th>
                <th className="px-3 py-2 font-medium">
                  UTF-8 bytes{format === "base32" && " (hex)"}
                </th>
              </tr>
            </thead>
            <tbody className="font-mono text-[13px]">
              {characters.map((row, index) => (
                <tr key={index} className="border-t border-border">
                  <td className="px-3 py-1.5">
                    {row.char === " "
                      ? "space"
                      : row.char === "\n"
                        ? "new line"
                        : row.char}
                  </td>
                  <td className="px-3 py-1.5">{row.codePoint}</td>
                  <td className="px-3 py-1.5">{row.bytes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TextToBinary;
