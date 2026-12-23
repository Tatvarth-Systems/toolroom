"use client";

import {
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type DragEvent,
} from "react";
import { Eraser, FolderOpen, Printer, Sparkles } from "lucide-react";
import { createPortal } from "react-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";
import { cn } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";
import { PreviewBox } from "@/tools/text/_kit/markdown-preview";
import { firstHeading } from "@/tools/text/_kit/markdown-text";

import { safeName } from "../_kit/file-name";
import { PAPERS } from "../_kit/paper";
import { arrangeDocument, forPreview, PRINT_PREFIX } from "./arrange";
import {
  markBreaks,
  pictureKey,
  splitFrontMatter,
  type PrintSettings,
} from "./logic";
import { PaperPreview } from "./paper-preview";
import { SAMPLE } from "./sample";
import { documentStyles, paperOf } from "./styles";
import { useMarkdownFiles } from "./use-markdown-files";

/** Loads marked and DOMPurify in the browser only. */
const loadMarkdown = () =>
  import.meta.env.SSR ? null : import("@/tools/text/_kit/markdown");

const ACCEPT =
  ".md,.markdown,.mdown,.txt,text/markdown,text/plain,image/png,image/jpeg,image/gif,image/webp,image/svg+xml";

const DIRECTIONS = [
  { value: "portrait", label: "Upright" },
  { value: "landscape", label: "Sideways" },
] as const;

const MARGINS = [
  { value: "narrow", label: "Narrow" },
  { value: "normal", label: "Normal" },
  { value: "wide", label: "Wide" },
] as const;

const FONTS = [
  { value: "sans", label: "Modern" },
  { value: "serif", label: "Book" },
  { value: "mono", label: "Typewriter" },
] as const;

const SIZES = [
  { value: "small", label: "Small" },
  { value: "normal", label: "Normal" },
  { value: "large", label: "Large" },
] as const;

const START: PrintSettings = {
  paper: "a4",
  isLandscape: false,
  margin: "normal",
  font: "sans",
  size: "normal",
  hasPageNumbers: true,
  hasChapters: false,
};

/** Whether this browser can write page numbers into the edge of a page. */
const canNumberPages = (): boolean => {
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('@page { @bottom-center { content: "1" } }');
    return sheet.cssRules[0].cssText.includes("bottom-center");
  } catch {
    return false;
  }
};

/** Names a few files in a sentence. */
const listNames = (names: readonly string[]): string =>
  names.length > 3
    ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more`
    : names.join(", ");

/** The copy that goes to the printer. It is the only thing on the page that prints. */
const PrintCopy = ({ html, title }: { html: string; title: string }) => {
  usePrintTitle(title);
  return createPortal(
    <div
      className="print-only md-sheet"
      dangerouslySetInnerHTML={{ __html: html }}
    />,
    document.body,
  );
};

/** Markdown to PDF: sets Markdown on pages and hands them to the browser's print window. */
const MarkdownToPdf = () => {
  const id = useId();
  const { text, setText, pictures, fileName, problem, open, replace } =
    useMarkdownFiles();
  const [settings, setSettings] = useState(START);
  const [hasContents, setHasContents] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const markdown = useDeferredValue(text);
  const lib = useBrowserModule(loadMarkdown);
  const isHydrated = useHydrated();
  const canNumber = useMemo(
    () => !isHydrated || canNumberPages(),
    [isHydrated],
  );

  /** Changes some of the settings. */
  const change = (changes: Partial<PrintSettings>) =>
    setSettings((current) => ({ ...current, ...changes }));

  const { body, title } = useMemo(() => splitFrontMatter(markdown), [markdown]);
  const page = useMemo(() => {
    if (!lib || !body.trim()) return undefined;
    const html = lib.sanitizeHtml(
      lib.renderMarkdown(markBreaks(body), {
        breaks: false,
        headingIds: true,
        idPrefix: PRINT_PREFIX,
      }),
    );
    const arranged = arrangeDocument(html, { pictures, hasContents });
    return { ...arranged, preview: forPreview(arranged.html) };
  }, [lib, body, pictures, hasContents]);
  const name =
    safeName(title ?? firstHeading(body) ?? fileName ?? "") || "document";

  /** Opens dropped files. */
  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const files = [...event.dataTransfer.files];
    if (files.length) void open(files);
  };

  return (
    <div className="space-y-4">
      <style>{documentStyles(settings)}</style>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <div className="flex min-h-8 flex-wrap items-center gap-1">
            <label htmlFor={id} className="text-sm font-medium text-muted">
              Markdown
            </label>
            <div className="ml-auto flex flex-wrap items-center gap-1">
              <label
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
                )}
              >
                <FolderOpen aria-hidden="true" />
                Open files
                <input
                  type="file"
                  multiple
                  accept={ACCEPT}
                  className="sr-only"
                  onChange={(event) => {
                    void open([...(event.target.files ?? [])]);
                    event.target.value = "";
                  }}
                />
              </label>
              <Button variant="ghost" size="sm" onClick={() => replace(SAMPLE)}>
                <Sparkles aria-hidden="true" />
                Sample
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={!text}
                onClick={() => replace("")}
              >
                <Eraser aria-hidden="true" />
                Clear
              </Button>
            </div>
          </div>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={drop}
            className={cn(
              "rounded-md",
              isDragging &&
                "ring-2 ring-ring ring-offset-2 ring-offset-surface",
            )}
          >
            <Textarea
              id={id}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Paste Markdown here, or drop a .md file together with its pictures"
              className="h-72 resize-y font-mono text-[13px] leading-5 lg:h-[32rem]"
              spellCheck
            />
          </div>
        </div>
        <PreviewBox label="On paper">
          {page ? (
            <PaperPreview html={page.preview} width={paperOf(settings).width} />
          ) : (
            <p className="text-muted">
              {body.trim()
                ? "Loading the preview"
                : "Your pages appear here as you write."}
            </p>
          )}
        </PreviewBox>
      </div>

      <OptionBar>
        <InlineSelect
          label="Paper"
          value={settings.paper}
          options={PAPERS}
          onChange={(paper) => change({ paper })}
        />
        <InlineSelect
          label="Direction"
          value={settings.isLandscape ? "landscape" : "portrait"}
          options={DIRECTIONS}
          onChange={(value) => change({ isLandscape: value === "landscape" })}
        />
        <InlineSelect
          label="Edges"
          value={settings.margin}
          options={MARGINS}
          onChange={(margin) => change({ margin })}
        />
        <InlineSelect
          label="Font"
          value={settings.font}
          options={FONTS}
          onChange={(font) => change({ font })}
        />
        <InlineSelect
          label="Letters"
          value={settings.size}
          options={SIZES}
          onChange={(size) => change({ size })}
        />
        <Checkbox
          label="Page numbers"
          checked={settings.hasPageNumbers}
          onChange={(event) => change({ hasPageNumbers: event.target.checked })}
        />
        <Checkbox
          label="Contents list"
          checked={hasContents}
          onChange={(event) => setHasContents(event.target.checked)}
        />
        <Checkbox
          label="New page for each main heading"
          checked={settings.hasChapters}
          onChange={(event) => change({ hasChapters: event.target.checked })}
        />
      </OptionBar>

      {problem && <StatusLine error={problem} />}
      {page && page.missing.length > 0 && (
        <p className="text-sm text-muted">
          Not shown yet: {listNames(page.missing)}. Open{" "}
          {page.missing.length === 1 ? "this picture" : "these pictures"} too,
          with Open files.
        </p>
      )}
      {page && page.web.length > 0 && (
        <p className="text-sm text-muted">
          Pictures from other sites aren&apos;t loaded, so nobody learns what
          you are working on: {listNames(page.web.map(pictureKey))}. Save them,
          then open them here under the same name.
        </p>
      )}
      {settings.hasPageNumbers && !canNumber && (
        <p className="text-sm text-muted">
          This browser can&apos;t add page numbers by itself. Chrome and Edge
          can, or turn on headers and footers in the print window.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={!page} onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Save as PDF
        </Button>
        <p className="min-w-0 flex-1 basis-64 text-sm text-muted">
          Your browser&apos;s print window opens with the finished pages. Choose
          Save as PDF there instead of a printer.
        </p>
      </div>
      {isHydrated && page && <PrintCopy html={page.html} title={name} />}
    </div>
  );
};

export default MarkdownToPdf;
