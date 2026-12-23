"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Check, ClipboardType } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Readable styles for rendered Markdown, close to how GitHub shows a README. */
const PREVIEW_STYLES = [
  "space-y-4 break-words text-base leading-relaxed text-foreground/90",
  "[&_h1]:border-b [&_h1]:border-border [&_h1]:pb-2 [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:text-foreground",
  "[&_h2]:border-b [&_h2]:border-border [&_h2]:pb-1.5 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-foreground",
  "[&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-foreground [&_h4]:text-lg [&_h4]:font-semibold [&_h5]:font-semibold [&_h6]:font-semibold [&_h6]:text-muted",
  "[&_:is(h1,h2,h3,h4,h5,h6)]:mt-6 [&>:first-child]:mt-0",
  "[&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_li:has(>input)]:list-none [&_li>input]:mr-2 [&_li>input]:-ml-5 [&_li>input]:align-middle",
  "[&_blockquote]:border-l-4 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted",
  "[&_code]:rounded [&_code]:bg-surface-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-surface-muted [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_table]:block [&_table]:overflow-x-auto [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:border-border [&_th]:bg-surface-muted [&_th]:px-3 [&_th]:py-1.5 [&_th]:font-semibold",
  "[&_img]:max-w-full [&_img]:rounded [&_hr]:border-border [&_strong]:font-semibold [&_strong]:text-foreground",
].join(" ");

type MarkdownPreviewProps = {
  /** HTML that has already been cleaned with `sanitizeHtml`. */
  html: string;
  /** The prefix given to heading IDs, so links within the document can find them. */
  idPrefix?: string;
  placeholder?: string;
  className?: string;
};

/** Keeps clicks on links from leaving the page: outside links open a new tab, anchors scroll the preview. */
export const followLink = (
  event: MouseEvent<HTMLDivElement>,
  idPrefix = "",
) => {
  const link = (event.target as HTMLElement).closest("a");
  const href = link?.getAttribute("href");
  if (!link || !href) return;
  event.preventDefault();
  if (href.startsWith("#")) {
    const target = event.currentTarget.querySelector(
      `[id="${CSS.escape(idPrefix + decodeURIComponent(href.slice(1)))}"]`,
    );
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (/^(https?:|mailto:)/i.test(href)) {
    window.open(href, "_blank", "noopener,noreferrer");
  }
};

/** Shows cleaned HTML from Markdown. Links open in a new tab, and #links scroll within the preview. */
export const MarkdownPreview = ({
  html,
  idPrefix = "",
  placeholder = "The preview appears here",
  className,
}: MarkdownPreviewProps) => {
  return html ? (
    <div
      className={cn(PREVIEW_STYLES, className)}
      onClick={(event) => followLink(event, idPrefix)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  ) : (
    <p className={cn("text-muted", className)}>{placeholder}</p>
  );
};

/** Puts HTML on the clipboard as formatted text, with a plain version, for pasting into email, Docs or Word. */
export const copyFormatted = async (html: string, plain: string) => {
  await navigator.clipboard.write([
    new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([plain], { type: "text/plain" }),
    }),
  ]);
};

/** Copies HTML as formatted text and briefly confirms it. */
export const CopyFormattedButton = ({
  html,
  plain,
}: {
  html: string;
  plain: string;
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={!html}
      aria-live="polite"
      title="Copy with formatting, to paste into Gmail, Outlook, Google Docs or Word"
      onClick={async () => {
        await copyFormatted(html, plain);
        setCopied(true);
      }}
    >
      {copied ? <Check /> : <ClipboardType />}
      {copied ? "Copied" : "Copy formatted"}
    </Button>
  );
};

type PreviewBoxProps = {
  label: string;
  /** Controls beside the label, such as a Code | Preview switch. */
  controls?: ReactNode;
  /** Buttons under the box. */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** A labelled, scrolling box the size of a result box, for a rendered preview. */
export const PreviewBox = ({
  label,
  controls,
  actions,
  children,
  className,
}: PreviewBoxProps) => (
  <div className={cn("min-w-0 space-y-2", className)}>
    <div className="flex min-h-8 flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-muted">{label}</span>
      {controls && (
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {controls}
        </div>
      )}
    </div>
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="h-[28rem] overflow-auto rounded-md border border-border bg-surface p-4 focus-visible:outline-2 focus-visible:outline-ring lg:h-[32rem]"
    >
      {children}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);
