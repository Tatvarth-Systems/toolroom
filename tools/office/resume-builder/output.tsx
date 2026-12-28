"use client";

import { useCallback, useState } from "react";
import { FileText, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { downloadBlob } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";
import { cn } from "@/lib/utils";

import type { Design, Item, Written } from "./logic";

/** Loads the Word writer in the browser only, which keeps it out of the server. */
const loadWriter = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Word files are made in the browser."))
    : import("./resume-docx");

/** Margins of the paper in millimetres. */
const EDGE = { side: 18, top: 15 };
/** Height of the text on A4 in CSS pixels. */
const PAGE_HEIGHT = ((297 - 2 * EDGE.top) * 96) / 25.4;

type Look = { design: Design; color: string };

/** Draws points as a list. */
const Points = ({ points }: { points: readonly string[] }) => (
  <ul className="list-disc space-y-0.5 pl-[1.2em]">
    {points.map((point, index) => (
      <li key={index}>{point}</li>
    ))}
  </ul>
);

/** Draws one item of a section. */
const ItemView = ({ item }: { item: Item }) => {
  switch (item.kind) {
    case "entry":
      return (
        <div className="space-y-0.5">
          <p className="flex break-inside-avoid break-after-avoid items-baseline justify-between gap-x-4">
            <span className="min-w-0">
              <b className="font-semibold">{item.title}</b>
              {item.title && item.place && ", "}
              {item.place}
            </span>
            <span className="shrink-0 text-stone-600">{item.dates}</span>
          </p>
          {item.points.length > 0 && <Points points={item.points} />}
        </div>
      );
    case "point":
      return <Points points={[item.text]} />;
    case "pair":
      return (
        <p>
          <b className="font-semibold">{item.label}:</b> {item.text}
        </p>
      );
    case "text":
      return <p>{item.text}</p>;
  }
};

/** Draws a resume on white paper. All sizes follow the size of the text. */
const Sheet = ({
  written: { name, headline, contacts, sections },
  look: { design, color },
}: {
  written: Written;
  look: Look;
}) => {
  const accent = design === "classic" ? "#1c1917" : color;
  return (
    <div
      className={cn(
        "wrap-anywhere text-stone-900",
        design === "compact"
          ? "text-[9.5pt] leading-snug"
          : "text-[10.5pt] leading-normal",
      )}
    >
      <header
        className={cn("mb-[1em]", design === "classic" && "text-center")}
        style={
          design === "modern"
            ? { borderLeft: `4px solid ${accent}`, paddingLeft: "0.9em" }
            : undefined
        }
      >
        <p
          className="text-[2em] leading-tight font-semibold"
          style={{ color: accent }}
        >
          {name || "Your name"}
        </p>
        {headline && <p className="text-[1.1em]">{headline}</p>}
        <p className="text-stone-700">
          {contacts.map(({ text, href }, index) => (
            <span key={index}>
              {index > 0 && " | "}
              {/* eslint-disable-next-line no-restricted-syntax -- part of the document, where a link carries no icon */}
              {href ? <a href={href}>{text}</a> : text}
            </span>
          ))}
        </p>
      </header>
      {sections.map(({ title, items }) => (
        <section key={title} className="mt-[0.9em]">
          <h3
            className={cn(
              "mb-[0.35em] break-after-avoid border-b pb-[0.1em] font-sans text-[1.12em] font-semibold tracking-normal",
              design === "modern" && "border-b-2",
            )}
            style={{ color: accent, borderColor: accent }}
          >
            {title}
          </h3>
          <div className="space-y-[0.4em]">
            {items.map((item, index) => (
              <ItemView key={index} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

/** Writes a resume as plain text, for application forms with a text box. */
export const plainText = ({
  name,
  headline,
  contacts,
  sections,
}: Written): string =>
  [
    [name, headline, contacts.map(({ text }) => text).join(" | ")]
      .filter(Boolean)
      .join("\n"),
    ...sections.map(({ title, items }) =>
      [
        title.toUpperCase(),
        ...items.map((item) => {
          if (item.kind === "point") return `- ${item.text}`;
          if (item.kind === "pair") return `${item.label}: ${item.text}`;
          if (item.kind === "text") return item.text;
          return [
            [
              [item.title, item.place].filter(Boolean).join(", "),
              item.dates && `(${item.dates})`,
            ]
              .filter(Boolean)
              .join(" "),
            ...item.points.map((point) => `- ${point}`),
          ].join("\n");
        }),
      ].join("\n"),
    ),
  ].join("\n\n");

/** Shows a resume with its number of pages and offers it as PDF, Word and text. */
export const ResumeOutput = ({
  written,
  look,
  filename,
}: {
  written: Written;
  look: Look;
  filename: string;
}) => {
  const hydrated = useHydrated();
  const [hasFailed, setHasFailed] = useState(false);
  const [height, setHeight] = useState(0);
  usePrintTitle(filename);
  // Watches a hidden copy that is as wide as the paper, to count the pages.
  const measure = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(() => setHeight(node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const pages = Math.max(1, Math.ceil(height / PAGE_HEIGHT));
  const share = Math.round((height / PAGE_HEIGHT - pages + 1) * 100);

  /** Makes the Word file and saves it. */
  const saveWord = async () => {
    try {
      const { writeResumeFile } = await loadWriter();
      downloadBlob(await writeResumeFile(written, look), `${filename}.docx`);
      setHasFailed(false);
    } catch {
      setHasFailed(true);
    }
  };

  return (
    <section aria-label="Resume" className="space-y-3">
      {hydrated &&
        createPortal(
          <div className="print-only resume-sheet font-sans">
            <style>
              {`@page resume-sheet { size: A4; margin: ${EDGE.top}mm ${EDGE.side}mm; }
                .print-only.resume-sheet { page: resume-sheet; }`}
            </style>
            <Sheet written={written} look={look} />
          </div>,
          document.body,
        )}
      <div className="h-0 overflow-hidden" aria-hidden="true" inert>
        <div ref={measure} style={{ width: `${210 - 2 * EDGE.side}mm` }}>
          <Sheet written={written} look={look} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Print or save PDF
        </Button>
        <Button variant="secondary" onClick={() => void saveWord()}>
          <FileText aria-hidden="true" />
          Word
        </Button>
        <CopyButton value={plainText(written)} label="Copy text" />
      </div>
      {hasFailed && (
        <p role="alert" className="text-sm text-danger">
          The Word file couldn’t be made. Check your connection, reload the page
          and try again.
        </p>
      )}
      {height > 0 && (
        <p className="text-sm text-muted" aria-live="polite">
          About {pages} {pages === 1 ? "page" : "pages"} of A4.
          {pages > 1 &&
            share < 25 &&
            " The last one is nearly empty: shorten a few points or choose Compact."}
          {pages > 2 && " Two pages are enough for most jobs."}
        </p>
      )}
      <div
        className="max-h-[64rem] overflow-y-auto rounded-lg border border-border bg-white p-5 sm:p-10"
        // A box that scrolls has to be reachable with the keyboard.
        tabIndex={0}
        role="group"
        aria-label="Preview of the resume"
      >
        <Sheet written={written} look={look} />
      </div>
    </section>
  );
};
