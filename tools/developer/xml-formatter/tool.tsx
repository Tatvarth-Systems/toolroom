"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";

import { describeSavings } from "../_kit/code-result";
import { CodeTool } from "../_kit/code-tool";
import { INDENTS, type Indent } from "../_kit/indent";
import { byteSize } from "../json-formatter/logic";
import { formatXml, type XmlOptions } from "./logic";

const MODES = [
  { value: "format", label: "Format" },
  { value: "minify", label: "Minify" },
] as const satisfies readonly { value: XmlOptions["mode"]; label: string }[];

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?><order id="1042" currency="INR"><!-- Paid online --><customer><name>Asha &amp; Sons</name><city>Pune</city></customer><items><item sku="TEA-250" qty="2">Assam tea</item><item sku="CUP-01" qty="6">Steel cup</item></items><note><![CDATA[Leave with <security> if closed]]></note></order>`;

/** XML formatter, validator and minifier that leaves text, comments and CDATA alone. */
const XmlFormatter = () => {
  const source = useDataSource();
  const [mode, setMode] = useState<XmlOptions["mode"]>("format");
  const [indent, setIndent] = useState<Indent>("2");
  const [wrapAttributes, setWrapAttributes] = useState(false);
  const [removeComments, setRemoveComments] = useState(false);

  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      text.trim()
        ? formatXml(text, { mode, indent, wrapAttributes, removeComments })
        : undefined,
    [text, mode, indent, wrapAttributes, removeComments],
  );
  const output = result?.ok ? result.value.output : "";
  const elements = result?.ok ? result.value.elements : 0;

  return (
    <CodeTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Mode"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          {mode === "format" && (
            <>
              <InlineSelect
                label="Indent"
                value={indent}
                options={INDENTS}
                onChange={setIndent}
              />
              <Checkbox
                label="One attribute per line"
                checked={wrapAttributes}
                onChange={(event) => setWrapAttributes(event.target.checked)}
              />
            </>
          )}
          <Checkbox
            label="Remove comments"
            checked={removeComments}
            onChange={(event) => setRemoveComments(event.target.checked)}
          />
        </>
      }
      input={{
        label: "XML input",
        accept: ".xml,.xsd,.xsl,.xslt,.svg,.rss,.wsdl,.plist,.config,text/xml",
        placeholder: "Paste XML here or drop a file",
        sample: SAMPLE,
      }}
      output={{
        label: mode === "format" ? "Formatted XML" : "Minified XML",
        value: output,
        extension: "xml",
        mime: "application/xml",
        placeholder: "The result appears here",
      }}
      error={result && !result.ok ? result.error : undefined}
      success={
        output
          ? `Well formed · ${formatCount(elements)} ${elements === 1 ? "element" : "elements"}${
              mode === "minify"
                ? ` · ${describeSavings(byteSize(text), byteSize(output))}`
                : ""
            }`
          : undefined
      }
    />
  );
};

export default XmlFormatter;
