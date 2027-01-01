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

import {
  decodeEntities,
  encodeEntities,
  hasEntities,
  type EntityScope,
  type EntityStyle,
} from "./logic";

const DIRECTIONS = [
  { value: "encode", label: "Escape" },
  { value: "decode", label: "Unescape" },
] as const;

const SCOPES = [
  { value: "markup", label: "Only & < > \" '" },
  { value: "non-ascii", label: "Those and all non-ASCII" },
] as const satisfies readonly { value: EntityScope; label: string }[];

const STYLES = [
  { value: "named", label: "Names (&copy;)" },
  { value: "decimal", label: "Decimal (&#169;)" },
  { value: "hex", label: "Hex (&#xA9;)" },
] as const satisfies readonly { value: EntityStyle; label: string }[];

const SAMPLES = {
  encode: `<p class="note">Fish & chips © 2026, from ₹250</p>`,
  decode:
    "&lt;p&gt;Fish &amp;amp; chips &copy; 2026, from &#8377;250&hellip;&lt;/p&gt;",
};

/** Asks the browser about the newer HTML5 names; the name is letters and digits only, so no markup is parsed. */
const browserLookup = (name: string): string | null => {
  const entity = `&${name};`;
  // The letter in front keeps the parser from dropping &Tab; and &NewLine; as empty space.
  const text = new DOMParser()
    .parseFromString(`x${entity}`, "text/html")
    .body.textContent.slice(1);
  return text === entity ? null : text;
};

/** HTML entity encoder and decoder with a choice of which characters to escape and how to write them. */
const HtmlEntityEncoder = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [scope, setScope] = useState<EntityScope>("markup");
  const [style, setStyle] = useState<EntityStyle>("named");
  const encoding = direction === "encode";

  const text = useDeferredValue(source.text);
  const { output, unknown } = useMemo(
    () =>
      encoding
        ? { output: encodeEntities(text, scope, style), unknown: [] }
        : decodeEntities(text, browserLookup),
    [encoding, text, scope, style],
  );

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
        {encoding && (
          <>
            <InlineSelect
              label="Escape"
              value={scope}
              options={SCOPES}
              onChange={setScope}
            />
            <InlineSelect
              label="Write as"
              value={style}
              options={STYLES}
              onChange={setStyle}
            />
          </>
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
          label={encoding ? "Text or HTML" : "Text with entities"}
          accept=".html,.htm,.txt,.xml,text/*"
          placeholder={
            encoding
              ? "Paste text or HTML to escape"
              : "Paste text with entities such as &amp;"
          }
          sample={SAMPLES[direction]}
        />
        <OutputPanel
          id="entity-output"
          label={encoding ? "Escaped" : "Unescaped"}
          value={output}
          filename={encoding ? "escaped.txt" : "unescaped.txt"}
          mime="text/plain"
          placeholder="The result appears here"
        />
      </div>

      {!encoding && unknown.length === 0 && hasEntities(output) && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
          <p>
            The result still contains entities, so this was probably escaped
            twice.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => source.setText(output)}
          >
            Unescape again
          </Button>
        </div>
      )}

      <StatusLine
        error={
          unknown.length
            ? `Not HTML entities, so left as they were: ${unknown.slice(0, 5).join("  ")}${unknown.length > 5 ? " …" : ""}`
            : undefined
        }
      />
    </div>
  );
};

export default HtmlEntityEncoder;
