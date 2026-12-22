"use client";

import {
  useDeferredValue,
  useMemo,
  useState,
  type ClipboardEvent,
} from "react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { plural } from "../_kit/format";
import { TextOutput } from "../_kit/text-output";
import { DEFAULT_MARKDOWN_STYLE, type MarkdownStyle } from "./options";

/** Loads turndown in the browser only, so the server bundle never carries it. */
const loadConvert = () => (import.meta.env.SSR ? null : import("./convert"));

const HEADINGS = [
  { value: "atx", label: "# Heading" },
  { value: "setext", label: "Underlined" },
] as const satisfies readonly {
  value: MarkdownStyle["headings"];
  label: string;
}[];

const BULLETS = [
  { value: "-", label: "- item" },
  { value: "*", label: "* item" },
  { value: "+", label: "+ item" },
] as const satisfies readonly {
  value: MarkdownStyle["bullet"];
  label: string;
}[];

const EMPHASIS = [
  { value: "_", label: "_italic_" },
  { value: "*", label: "*italic*" },
] as const satisfies readonly {
  value: MarkdownStyle["emphasis"];
  label: string;
}[];

const STRONG = [
  { value: "**", label: "**bold**" },
  { value: "__", label: "__bold__" },
] as const satisfies readonly {
  value: MarkdownStyle["strong"];
  label: string;
}[];

const CODE = [
  { value: "fenced", label: "``` fences" },
  { value: "indented", label: "Indented" },
] as const satisfies readonly {
  value: MarkdownStyle["codeBlocks"];
  label: string;
}[];

const LINKS = [
  { value: "inlined", label: "Inline [text](url)" },
  { value: "referenced", label: "References [text][1]" },
] as const satisfies readonly {
  value: MarkdownStyle["links"];
  label: string;
}[];

const SAMPLE = `<h1>Monsoon sale: what's new</h1>
<p>Our <strong>biggest sale</strong> of the year starts on <em>1 July</em>. Read the <a href="https://example.com/faq">delivery FAQ</a> before you order.</p>
<h2>Highlights</h2>
<ul>
  <li>Up to 40% off cotton kurtas</li>
  <li>Free delivery over ₹999</li>
  <li><s>Same-day delivery</s> Next-day delivery in 20 cities</li>
</ul>
<table>
  <tr><th>Category</th><th style="text-align:right">Discount</th></tr>
  <tr><td>Kurtas</td><td style="text-align:right">40%</td></tr>
  <tr><td>Dupattas</td><td style="text-align:right">25%</td></tr>
</table>
<blockquote><p>Orders placed before 6 pm ship the same day.</p></blockquote>
<script>trackVisit();</script>`;

/** Convert HTML, or formatted text copied from a web page, Google Docs or Word, to clean Markdown. */
const HtmlToMarkdown = () => {
  const source = useDataSource();
  const html = useDeferredValue(source.text);
  const [style, setStyle] = useState<MarkdownStyle>(DEFAULT_MARKDOWN_STYLE);
  const convert = useBrowserModule(loadConvert);

  const markdown = useMemo(
    () => (convert && html.trim() ? convert.htmlToMarkdown(html, style) : ""),
    [convert, html, style],
  );

  /** Changes part of the style. */
  const update = (change: Partial<MarkdownStyle>) =>
    setStyle((current) => ({ ...current, ...change }));

  /** Takes the formatted version of copied content, so headings, bold and links survive the paste. */
  const paste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const copied = event.clipboardData.getData("text/html");
    if (!copied) return;
    event.preventDefault();
    source.setText(copied);
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Headings"
          value={style.headings}
          options={HEADINGS}
          onChange={(headings) => update({ headings })}
        />
        <InlineSelect
          label="Bullets"
          value={style.bullet}
          options={BULLETS}
          onChange={(bullet) => update({ bullet })}
        />
        <InlineSelect
          label="Italic"
          value={style.emphasis}
          options={EMPHASIS}
          onChange={(emphasis) => update({ emphasis })}
        />
        <InlineSelect
          label="Bold"
          value={style.strong}
          options={STRONG}
          onChange={(strong) => update({ strong })}
        />
        <InlineSelect
          label="Code blocks"
          value={style.codeBlocks}
          options={CODE}
          onChange={(codeBlocks) => update({ codeBlocks })}
        />
        <InlineSelect
          label="Links"
          value={style.links}
          options={LINKS}
          onChange={(links) => update({ links })}
        />
        <Checkbox
          label="Tables as Markdown"
          checked={style.tables}
          onChange={(event) => update({ tables: event.target.checked })}
        />
        <Checkbox
          label="Keep images"
          checked={style.images}
          onChange={(event) => update({ images: event.target.checked })}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="HTML or copied text"
          accept=".html,.htm,.xhtml,.txt,text/html"
          placeholder="Paste HTML code, or copy part of a web page, an email or a Google Doc and paste it here…"
          sample={SAMPLE}
          wrapText
          onPaste={paste}
        />
        <TextOutput
          label="Markdown"
          value={markdown}
          placeholder={
            convert ? "The Markdown appears here" : "Loading the converter…"
          }
          filename="converted.md"
          mono
        />
      </div>

      <StatusLine
        success={
          markdown
            ? `${plural(markdown.split("\n").length, "line")} of Markdown`
            : undefined
        }
      />
    </div>
  );
};

export default HtmlToMarkdown;
