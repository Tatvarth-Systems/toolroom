"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { decodeUrl, encodeUrl, mapLines, type EncodeMode } from "./logic";

const DIRECTIONS = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
] as const;

const MODES = [
  { value: "component", label: "One value (encodeURIComponent)" },
  { value: "url", label: "A whole URL (encodeURI)" },
  { value: "form", label: "Form data (space as +)" },
] as const satisfies readonly { value: EncodeMode; label: string }[];

const SAMPLES = {
  encode: "tea & coffee/₹50",
  decode:
    "https://example.com/search?q=caf%C3%A9%20%26%20bar&city=%E0%A4%AA%E0%A5%81%E0%A4%A3%E0%A5%87",
};

/** URL encoder and decoder with a choice of what is being encoded, and warnings for broken or doubled codes. */
const UrlEncoder = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [mode, setMode] = useState<EncodeMode>("component");
  const [strict, setStrict] = useState(false);
  const [perLine, setPerLine] = useState(true);
  const [plusAsSpace, setPlusAsSpace] = useState(false);
  const encoding = direction === "encode";

  const text = useDeferredValue(source.text);
  const encoded = useMemo(
    () =>
      encoding
        ? mapLines(text, perLine, (part) => encodeUrl(part, mode, strict))
        : "",
    [encoding, text, perLine, mode, strict],
  );
  const decoded = useMemo(
    () => !encoding && decodeUrl(text, plusAsSpace),
    [encoding, text, plusAsSpace],
  );
  const output = decoded ? decoded.output : encoded;

  /** Flips the direction and uses the current result as the new input. */
  const swap = () => {
    setDirection(encoding ? "decode" : "encode");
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
        {encoding ? (
          <>
            <InlineSelect
              label="Encode"
              value={mode}
              options={MODES}
              onChange={setMode}
            />
            {mode === "component" && (
              <Checkbox
                label="Also encode ! ' ( ) *"
                checked={strict}
                onChange={(event) => setStrict(event.target.checked)}
              />
            )}
            <Checkbox
              label="Each line separately"
              checked={perLine}
              onChange={(event) => setPerLine(event.target.checked)}
            />
          </>
        ) : (
          <Checkbox
            label="Read + as a space"
            checked={plusAsSpace}
            onChange={(event) => setPlusAsSpace(event.target.checked)}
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
          label={encoding ? "Text or URL" : "Encoded URL or text"}
          accept="text/*,.txt,.csv"
          placeholder={
            encoding
              ? "Paste text to encode"
              : "Paste a URL with %20-style codes"
          }
          sample={SAMPLES[direction]}
        />
        <OutputPanel
          id="url-output"
          label={encoding ? "Encoded" : "Decoded"}
          value={output}
          filename={encoding ? "encoded.txt" : "decoded.txt"}
          mime="text/plain"
          placeholder="The result appears here"
        />
      </div>

      {decoded && decoded.twice && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
          <p>
            The result still contains percent codes, so this was probably
            encoded twice.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => source.setText(decoded.output)}
          >
            Decode again
          </Button>
        </div>
      )}
      <StatusLine
        error={
          decoded && decoded.broken.length
            ? `Left as they were because they aren't valid codes: ${decoded.broken.slice(0, 5).join("  ")}${decoded.broken.length > 5 ? " …" : ""}`
            : undefined
        }
      />
    </div>
  );
};

export default UrlEncoder;
