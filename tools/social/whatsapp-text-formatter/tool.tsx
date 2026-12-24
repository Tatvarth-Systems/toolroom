"use client";

import { useMemo, useState } from "react";
import {
  Bold,
  Code,
  CodeXml,
  Italic,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

import {
  linesAt,
  replaceWith,
  wordAt,
  WritingBox,
  type FormatButton,
} from "../_kit/writing-box";
import {
  fromMarkdown,
  readMessage,
  toggleLines,
  toggleMarker,
  type Block,
  type LineKind,
  type Marker,
  type Span,
} from "./logic";

/** Makes a button that puts a marker around the selected words. */
const markerButton = (
  label: string,
  icon: FormatButton["icon"],
  marker: Marker,
): FormatButton => ({
  label,
  icon,
  run: (selection) =>
    replaceWith(wordAt(selection), (part) => toggleMarker(part, marker)),
});

/** Makes a button that changes whole lines. */
const lineButton = (
  label: string,
  icon: FormatButton["icon"],
  kind: LineKind,
): FormatButton => ({
  label,
  icon,
  run: (selection) =>
    replaceWith(linesAt(selection), (part) => toggleLines(part, kind)),
});

const BUTTONS: readonly FormatButton[] = [
  markerButton("Bold", <Bold />, "*"),
  markerButton("Italic", <Italic />, "_"),
  markerButton("Strikethrough", <Strikethrough />, "~"),
  markerButton("Inline code", <Code />, "`"),
  markerButton("Monospace block", <CodeXml />, "```"),
  lineButton("Bullet list", <List />, "bullets"),
  lineButton("Numbered list", <ListOrdered />, "numbers"),
  lineButton("Quote", <Quote />, "quote"),
];

const SAMPLE = `*Stock clearance this weekend* 🎉

Hello! Our winter range is going at half price:

- Cotton kurtas: ~₹1,200~ *₹600*
- Shawls: ~₹900~ *₹450*

> Shop open 10 am to 8 pm, Saturday and Sunday

Reply _YES_ and we keep your size aside.
Your code: \`WINTER50\``;

/** Shows the formatted parts of a line. */
const Spans = ({ spans }: { spans: readonly Span[] }) =>
  spans.map(({ text, bold, italic, strike, code }, index) => (
    <span
      key={index}
      className={cn(
        bold && "font-bold",
        italic && "italic",
        strike && "line-through",
        code && "rounded bg-surface-muted px-1 font-mono text-[0.875em]",
      )}
    >
      {text}
    </span>
  ));

/** Shows one line or block of a message. */
const MessageBlock = ({ block }: { block: Block }) => {
  if (block.kind === "code")
    return (
      <pre className="font-mono text-[0.875em] whitespace-pre-wrap">
        {block.text}
      </pre>
    );
  if (block.kind === "quote")
    return (
      <p className="border-l-3 border-border-strong pl-2 text-muted">
        <Spans spans={block.spans} />
      </p>
    );
  if (block.kind === "bullet" || block.kind === "number")
    return (
      <p className="flex gap-2 pl-2">
        <span>{block.kind === "number" ? `${block.number}.` : "•"}</span>
        <span className="min-w-0">
          <Spans spans={block.spans} />
        </span>
      </p>
    );
  return (
    <p className="min-h-6">
      <Spans spans={block.spans} />
    </p>
  );
};

/** A writing box for WhatsApp messages, with a preview of the formatting. */
const WhatsappTextFormatter = () => {
  const [text, setText] = useState("");
  const blocks = useMemo(() => readMessage(text), [text]);
  const converted = useMemo(() => fromMarkdown(text), [text]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <WritingBox
          label="Your message"
          value={text}
          onChange={setText}
          buttons={BUTTONS}
          placeholder="Write or paste a message, select some words and press B…"
          sample={SAMPLE}
          hint="The signs you see here turn into formatting once the message is sent."
        />
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            value={text}
            label="Copy message"
            variant="primary"
            size="md"
          />
          <Button
            variant="secondary"
            onClick={() => setText(converted)}
            disabled={converted === text}
          >
            <WandSparkles aria-hidden="true" />
            Convert from Markdown
          </Button>
        </div>
        <p className="text-xs text-muted">
          Text from ChatGPT, Notion or a README uses other signs, such as
          **bold**. Convert turns them into the ones WhatsApp knows.
        </p>
      </div>
      <section aria-label="Preview" className="space-y-2">
        <h2 className="flex min-h-8 items-center font-sans text-sm font-medium tracking-normal text-muted">
          Preview
        </h2>
        <div className="rounded-xl border border-border bg-surface-muted/60 p-4">
          <div className="ml-auto max-w-[22rem] rounded-xl rounded-tr-sm border border-border bg-surface px-3 py-2 text-[0.9375rem] leading-6 wrap-anywhere">
            {text.trim() ? (
              blocks.map((block, index) => (
                <MessageBlock key={index} block={block} />
              ))
            ) : (
              <span className="text-muted">Your message shows up here.</span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default WhatsappTextFormatter;
