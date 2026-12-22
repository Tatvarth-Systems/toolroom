"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { formatNumber, plural } from "../_kit/format";
import {
  CopyFormattedButton,
  MarkdownPreview,
  PreviewBox,
} from "../_kit/markdown-preview";
import { fileNameFor, firstHeading } from "../_kit/markdown-text";
import { TextOutput } from "../_kit/text-output";
import {
  DEFAULT_HTML_OPTIONS,
  PREVIEW_ID_PREFIX,
  type HtmlOptions,
} from "./options";

/** Loads marked and DOMPurify in the browser only, so the server bundle never carries them. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

type View = "code" | "preview";

const VIEWS = [
  { value: "code", label: "HTML" },
  { value: "preview", label: "Preview" },
] as const satisfies readonly { value: View; label: string }[];

type CheckKey = keyof HtmlOptions;

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "sanitize", label: "Remove unsafe HTML" },
  { key: "headingIds", label: "Heading IDs" },
  { key: "breaks", label: "Line breaks as <br>" },
  { key: "fullPage", label: "Full HTML page" },
];

const SAMPLE = `# Monsoon sale: what's new

Our **biggest sale** of the year starts on *1 July*. Read the [delivery FAQ](https://example.com/faq) before you order.

## Highlights

- Up to 40% off cotton kurtas
- Free delivery over ₹999
- [x] Gift wrapping is back
- [ ] Same-day delivery (coming soon)

| Category | Discount |
| --- | ---: |
| Kurtas | 40% |
| Dupattas | 25% |

> Orders placed before 6 pm ship the same day.

\`\`\`html
<a href="/sale">Shop the sale</a>
\`\`\`
`;

/** Convert Markdown to clean HTML, with a live preview, as a fragment or a complete page. */
const MarkdownToHtml = () => {
  const source = useDataSource();
  const markdown = useDeferredValue(source.text);
  const [options, setOptions] = useState<HtmlOptions>(DEFAULT_HTML_OPTIONS);
  const [view, setView] = useState<View>("code");
  const logic = useBrowserModule(loadLogic);

  const result = useMemo(
    () => logic?.markdownToHtml(markdown, options),
    [logic, markdown, options],
  );
  const html = result?.html ?? "";
  const name = fileNameFor(firstHeading(markdown), "markdown");
  const switcher = (
    <SegmentedControl
      label="Show"
      options={VIEWS}
      value={view}
      onChange={setView}
    />
  );

  const unsafe = result?.unsafe ?? [];
  const summary =
    html &&
    `${plural(html.split("\n").length, "line")} of HTML, ${formatNumber(html.length)} characters${
      options.sanitize && unsafe.length
        ? `. Removed unsafe HTML: ${unsafe.join(", ")}`
        : ""
    }`;

  return (
    <div className="space-y-4">
      <OptionBar>
        {CHECKS.map(({ key, label }) => (
          <Checkbox
            key={key}
            label={label}
            checked={options[key]}
            onChange={(event) =>
              setOptions((current) => ({
                ...current,
                [key]: event.target.checked,
              }))
            }
          />
        ))}
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="Markdown"
          accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain"
          placeholder="Paste or type Markdown, or open a .md file such as a README…"
          sample={SAMPLE}
          wrapText
        />
        {view === "code" ? (
          <TextOutput
            label="HTML"
            value={html}
            placeholder={
              logic ? "The HTML appears here" : "Loading the converter…"
            }
            filename={`${name}.html`}
            mono
            controls={switcher}
          />
        ) : (
          <PreviewBox
            label="Preview"
            controls={switcher}
            actions={
              <>
                <CopyButton value={html} label="Copy HTML" variant="primary" />
                <CopyFormattedButton
                  html={result?.preview ?? ""}
                  plain={markdown}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!html}
                  onClick={() =>
                    downloadText(html, `${name}.html`, "text/html")
                  }
                >
                  <Download aria-hidden="true" />
                  Download
                </Button>
              </>
            }
          >
            <MarkdownPreview
              html={result?.preview ?? ""}
              idPrefix={PREVIEW_ID_PREFIX}
            />
          </PreviewBox>
        )}
      </div>

      <StatusLine success={source.text ? summary : undefined} />
      {!options.sanitize && unsafe.length > 0 && (
        <p className="text-sm text-warning">
          The HTML keeps code that can run in a browser ({unsafe.join(", ")}).
          Only publish it if you wrote that code yourself. The preview leaves it
          out.
        </p>
      )}
    </div>
  );
};

export default MarkdownToHtml;
