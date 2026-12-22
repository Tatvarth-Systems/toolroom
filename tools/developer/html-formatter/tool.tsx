"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { CodeTool } from "../_kit/code-tool";
import { INDENTS, type Indent } from "../_kit/indent";
import type { HtmlOptions } from "./logic";

/** Loads the beautifier in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const LENGTHS = [
  { value: "0", label: "Don't wrap" },
  { value: "80", label: "80 characters" },
  { value: "120", label: "120 characters" },
] as const;

const ATTRIBUTES = [
  { value: "auto", label: "On one line" },
  { value: "force", label: "One per line" },
  { value: "preserve", label: "As written" },
] as const satisfies readonly {
  value: HtmlOptions["attributes"];
  label: string;
}[];

const SAMPLE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Shop</title><style>.card{padding:16px;border:1px solid #ddd}.card h2{margin:0}</style></head><body><main><div class="card"><h2>Assam tea</h2><p>Strong and <b>fresh</b>, from ₹250.</p><ul><li>250 g</li><li>500 g</li></ul><button id="buy">Buy</button></div></main><script>document.querySelector("#buy").addEventListener("click",()=>{if(confirm("Buy?")){location.href="/cart"}})</script></body></html>`;

/** HTML formatter that also lays out the CSS and JavaScript inside the page. */
const HtmlFormatter = () => {
  const source = useDataSource();
  const [indent, setIndent] = useState<Indent>("2");
  const [lineLength, setLineLength] =
    useState<(typeof LENGTHS)[number]["value"]>("0");
  const [attributes, setAttributes] =
    useState<HtmlOptions["attributes"]>("auto");
  const [indentPage, setIndentPage] = useState(true);
  const [keepBlankLines, setKeepBlankLines] = useState(true);

  const logic = useBrowserModule(loadLogic);
  const text = useDeferredValue(source.text);
  const output = useMemo(
    () =>
      logic && text.trim()
        ? logic.formatHtml(text, {
            indent,
            lineLength: Number(lineLength),
            attributes,
            indentPage,
            keepBlankLines,
          })
        : "",
    [logic, text, indent, lineLength, attributes, indentPage, keepBlankLines],
  );

  return (
    <CodeTool
      source={source}
      options={
        <>
          <InlineSelect
            label="Indent"
            value={indent}
            options={INDENTS}
            onChange={setIndent}
          />
          <InlineSelect
            label="Long lines"
            value={lineLength}
            options={LENGTHS}
            onChange={setLineLength}
          />
          <InlineSelect
            label="Attributes"
            value={attributes}
            options={ATTRIBUTES}
            onChange={setAttributes}
          />
          <Checkbox
            label="Indent head and body"
            checked={indentPage}
            onChange={(event) => setIndentPage(event.target.checked)}
          />
          <Checkbox
            label="Keep blank lines"
            checked={keepBlankLines}
            onChange={(event) => setKeepBlankLines(event.target.checked)}
          />
        </>
      }
      input={{
        label: "HTML input",
        accept: ".html,.htm,.vue,.hbs,.ejs,.php,text/html,text/plain",
        placeholder: "Paste HTML here or drop a file",
        sample: SAMPLE,
      }}
      output={{
        label: "Formatted HTML",
        value: output,
        extension: "html",
        mime: "text/html",
        placeholder: "The result appears here",
        name: "page",
      }}
    />
  );
};

export default HtmlFormatter;
