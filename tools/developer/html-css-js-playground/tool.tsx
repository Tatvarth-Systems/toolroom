"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eraser, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { downloadText } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

import {
  buildPage,
  buildPreview,
  readMessage,
  type Code,
  type ConsoleLine,
} from "./logic";

const START: Code = {
  html: `<main>
  <h1>Hello</h1>
  <p>Pressed <b id="count">0</b> times</p>
  <button id="add">Press me</button>
</main>`,
  css: `body {
  font-family: system-ui, sans-serif;
  display: grid;
  place-items: center;
  min-height: 90vh;
}

button {
  padding: 8px 16px;
  border-radius: 8px;
}`,
  js: `let count = 0;

document.querySelector("#add").addEventListener("click", () => {
  count += 1;
  document.querySelector("#count").textContent = count;
  console.log("Pressed", count);
});`,
};
const EMPTY: Code = { html: "", css: "", js: "" };

const EDITORS = [
  { key: "html", label: "HTML" },
  { key: "css", label: "CSS" },
  { key: "js", label: "JavaScript" },
] as const satisfies readonly { key: keyof Code; label: string }[];

/** Wait after the last key before the preview follows. */
const TYPING_PAUSE = 500;

/** Code the preview is showing, with a name that marks messages from this run. */
type Run = { code: Code; channel: string };

/** Playground with three editors, a sandboxed preview and a console. */
const HtmlCssJsPlayground = () => {
  const [code, setCode] = useState<Code>(START);
  const [run, setRun] = useState<Run>({ code: START, channel: "1" });
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const frame = useRef<HTMLIFrameElement>(null);
  const hydrated = useHydrated();
  const pending = code.js !== run.code.js;

  /** Starts the preview again with some code and an empty console. */
  const start = (next: Code) => {
    setLines([]);
    setRun((current) => ({
      code: next,
      channel: String(Number(current.channel) + 1),
    }));
  };

  // Markup and styles follow the typing. A half-written loop could hang the page, so scripts wait for Run.
  useEffect(() => {
    if (pending || (code.html === run.code.html && code.css === run.code.css))
      return;
    const timer = setTimeout(() => start(code), TYPING_PAUSE);
    return () => clearTimeout(timer);
  }, [code, run, pending]);

  useEffect(() => {
    /** Adds a console line, accepting messages from the preview only. */
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const line = readMessage(event.data, run.channel);
      if (line) setLines((current) => [...current, line]);
    };
    addEventListener("message", listen);
    return () => removeEventListener("message", listen);
  }, [run.channel]);

  return (
    <div
      className="space-y-4"
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          start(code);
        }
      }}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {EDITORS.map(({ key, label }) => (
          <div key={key} className="space-y-2">
            <label
              htmlFor={`editor-${key}`}
              className="text-sm font-medium text-muted"
            >
              {label}
            </label>
            <Textarea
              id={`editor-${key}`}
              value={code[key]}
              onChange={(event) => {
                const { value } = event.target;
                setCode((current) => ({ ...current, [key]: value }));
              }}
              className="min-h-56 font-mono text-[13px] leading-5"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              wrap="off"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => start(code)}>
          <Play aria-hidden="true" />
          Run
        </Button>
        <p className="text-sm text-muted">
          {pending
            ? "Press Run or Ctrl + Enter (⌘ + Enter) to run your script."
            : "HTML and CSS update as you type."}
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="ml-auto"
          onClick={() =>
            downloadText(buildPage(code), "page.html", "text/html")
          }
        >
          <Download aria-hidden="true" />
          Download page
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setCode(EMPTY);
            start(EMPTY);
          }}
        >
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted">Preview</p>
          {/* Without allow-same-origin the code can't reach this site, its storage or its cookies. */}
          <iframe
            key={run.channel}
            ref={frame}
            title="Preview of your page"
            sandbox="allow-scripts allow-forms"
            // The preview script is made from compiled code, which differs on the server.
            srcDoc={hydrated ? buildPreview(run.code, run.channel) : undefined}
            className="h-80 w-full resize-y rounded-md border border-border bg-white"
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted">Console</p>
          <ol
            aria-live="polite"
            className="h-80 overflow-auto rounded-md border border-border bg-surface-muted/50 p-2 font-mono text-[13px] leading-5"
          >
            {lines.length ? (
              lines.map((line, index) => (
                <li
                  key={index}
                  className={cn(
                    "border-b border-border px-1 py-1 break-words whitespace-pre-wrap",
                    line.level === "error" && "text-danger",
                    line.level === "warn" && "text-warning",
                  )}
                >
                  {line.text}
                  {line.line && (
                    <span className="text-muted"> (line {line.line})</span>
                  )}
                </li>
              ))
            ) : (
              <li className="px-1 py-1 text-muted">
                console.log and errors appear here
              </li>
            )}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default HtmlCssJsPlayground;
