"use client";

import {
  useDeferredValue,
  useMemo,
  useState,
  type ClipboardEvent,
} from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";

import { plural } from "../_kit/format";
import { splitLines } from "../_kit/lines";
import { TextOutput } from "../_kit/text-output";
import { htmlToText, type LinkStyle } from "./logic";

const LINK_STYLES = [
  { value: "text", label: "Link text only" },
  { value: "with-url", label: "Text and address" },
] as const satisfies readonly { value: LinkStyle; label: string }[];

const SAMPLE = `<article>
  <h2>Monsoon offer</h2>
  <p>Get <strong>20% off</strong> all umbrellas &amp; raincoats until 31 July.<br>
  Free delivery in Mumbai, Pune &amp; Goa.</p>
  <ul>
    <li>Compact umbrellas from &#8377;299</li>
    <li>Kids' raincoats from &#8377;499</li>
  </ul>
  <p>See the <a href="https://example.com/monsoon">full range</a>.</p>
  <script>trackVisit();</script>
</article>`;

/** Asks the browser about HTML5 entity names the built-in list lacks; the name is letters and digits only, so no markup is parsed. */
const browserLookup = (name: string): string | null => {
  const entity = `&${name};`;
  // The letter in front keeps the parser from dropping &Tab; and &NewLine; as empty space.
  const text = new DOMParser()
    .parseFromString(`x${entity}`, "text/html")
    .body.textContent.slice(1);
  return text === entity ? null : text;
};

/** HTML to plain text: strips tags but keeps paragraphs, lists, tables and, if wanted, link addresses. */
const HtmlToText = () => {
  const source = useDataSource();
  const html = useDeferredValue(source.text);
  const [links, setLinks] = useState<LinkStyle>("text");
  const [imageText, setImageText] = useState(true);

  const output = useMemo(
    () =>
      html ? htmlToText(html, { links, imageText, lookup: browserLookup }) : "",
    [html, links, imageText],
  );

  /** Takes the HTML version of content copied from a web page or document, when there is one. */
  const paste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const copied = event.clipboardData.getData("text/html");
    if (!copied) return;
    event.preventDefault();
    source.setText(copied);
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Links"
          options={LINK_STYLES}
          value={links}
          onChange={setLinks}
        />
        <Checkbox
          label="Use image descriptions (alt text)"
          checked={imageText}
          onChange={(event) => setImageText(event.target.checked)}
        />
      </OptionBar>
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="HTML, or paste from a web page"
          accept=".html,.htm,.xhtml,.txt,.eml,text/html"
          placeholder={
            "Paste HTML code, or copy part of a web page or email and paste it here.\nYou can also open a saved .html file."
          }
          sample={SAMPLE}
          onPaste={paste}
          wrapText
        />
        <TextOutput
          label="Plain text"
          value={output}
          placeholder="The plain text appears here"
          filename={
            source.file
              ? source.file.name.replace(/\.[^.]+$/, ".txt")
              : "page.txt"
          }
          onUse={() => source.setText(output)}
        />
      </div>
      <StatusLine
        success={
          output
            ? `${plural(splitLines(output).length, "line")} of plain text`
            : undefined
        }
      />
    </div>
  );
};

export default HtmlToText;
