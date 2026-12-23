"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn, pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { writeRanges } from "../_kit/page-ranges";
import { SinglePdf } from "../_kit/pdf-input";
import { JobProgress } from "../_kit/run-bar";
import { Thumbnail } from "../_kit/thumbnail";
import type { OpenPdf } from "../_kit/types";
import { useJob } from "../_kit/use-job";
import { advise, PLENTY, type PartKind, type SizeReport } from "./report";

/** What each kind is called, what it means and its color in the bar. */
const KINDS: Record<PartKind, { label: string; hint: string; color: string }> =
  {
    pictures: {
      label: "Pictures",
      hint: "Photos, scans and screenshots",
      color: "bg-orange-500",
    },
    fonts: {
      label: "Fonts",
      hint: "Letter shapes stored in the file",
      color: "bg-sky-500",
    },
    content: {
      label: "Text and drawings",
      hint: "Instructions for words, lines and shapes",
      color: "bg-emerald-500",
    },
    attachments: {
      label: "Attached files",
      hint: "Other files carried inside this one",
      color: "bg-violet-500",
    },
    programs: {
      label: "Program data",
      hint: "Notes that programs keep for themselves",
      color: "bg-pink-500",
    },
    profiles: {
      label: "Color profiles",
      hint: "Descriptions of printers and screens",
      color: "bg-yellow-500",
    },
    leftovers: {
      label: "Leftovers",
      hint: "Parts that no page uses any more",
      color: "bg-red-500",
    },
    structure: {
      label: "Page list, links and the rest",
      hint: "What holds the file together",
      color: "bg-stone-400",
    },
  };

/** Most rows that are listed for pictures, fonts and pages. */
const LISTED = 12;

/** Writes a share as a percentage, without claiming zero for something that is there. */
const percent = (share: number): string =>
  share > 0 && share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`;

/** Heading with a block below it. */
const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-2">
    <h3 className="text-sm font-semibold">{title}</h3>
    {children}
  </section>
);

/** Says how many rows were left out. */
const More = ({ count }: { count: number }) =>
  count > LISTED && (
    <p className="text-sm text-muted">and {count - LISTED} smaller ones</p>
  );

/** Shows where the bytes of a file are. */
const Findings = ({ pdf, report }: { pdf: OpenPdf; report: SizeReport }) => {
  const { total, parts, pictures, fonts, pages } = report;
  const heaviest = pages
    .map((bytes, page) => ({ bytes, page }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, LISTED);
  return (
    <div className="space-y-6">
      <Block title={`${formatBytes(total)} in all`}>
        <div
          className="flex h-4 overflow-hidden rounded-full"
          aria-hidden="true"
        >
          {parts.map(({ kind, bytes }) => (
            <span
              key={kind}
              className={KINDS[kind].color}
              style={{ width: `${(bytes / total) * 100}%` }}
            />
          ))}
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {parts.map(({ kind, bytes }) => (
            <li
              key={kind}
              className="flex items-center gap-3 border-b border-border py-2 text-sm"
            >
              <span
                className={cn("size-3 shrink-0 rounded-sm", KINDS[kind].color)}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{KINDS[kind].label}</span>
                <span className="block text-xs text-muted">
                  {KINDS[kind].hint}
                </span>
              </span>
              <span className="text-right tabular-nums">
                {percent(bytes / total)}
                <span className="block text-xs text-muted">
                  {formatBytes(bytes)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="What would help">
        <ul className="space-y-2">
          {advise(report).map(({ text, slug, label }) => (
            <li
              key={text}
              className="rounded-lg border border-border bg-surface-muted/40 px-4 py-3 text-sm"
            >
              {text}
              {slug && (
                <Link
                  href={`/tools/${slug}`}
                  className="mt-1 flex items-center gap-1 font-medium text-accent hover:underline"
                >
                  {label}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </Block>

      {pages.length > 1 && (
        <Block title="Heaviest pages">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-3">
            {heaviest.map(({ page, bytes }) => (
              <li
                key={page}
                className="rounded-md border border-border bg-surface-muted/50 pb-1.5 text-center text-xs"
              >
                <Thumbnail document={pdf.document} page={page} />
                <span className="block font-medium">Page {page + 1}</span>
                <span className="text-muted tabular-nums">
                  {formatBytes(bytes)}
                </span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {pictures.length > 0 && (
        <Block title={pluralize(pictures.length, "picture")}>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted text-muted">
                <tr>
                  {["Size", "Pixels", "Shown at", "Format", "Page"].map(
                    (head) => (
                      <th key={head} className="px-3 py-2 font-medium">
                        {head}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                {pictures.slice(0, LISTED).map((picture) => (
                  <tr key={picture.id}>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {formatBytes(picture.bytes)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {picture.width} × {picture.height}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-2 whitespace-nowrap",
                        (picture.dpi ?? 0) > PLENTY && "text-warning",
                      )}
                    >
                      {picture.dpi ? `${picture.dpi} dpi` : "unknown"}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {picture.format}
                    </td>
                    <td className="max-w-40 truncate px-3 py-2">
                      {writeRanges(picture.pages) || "–"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <More count={pictures.length} />
        </Block>
      )}

      {fonts.length > 0 && (
        <Block title={pluralize(fonts.length, "stored font")}>
          <ul className="divide-y divide-border rounded-lg border border-border text-sm">
            {fonts.slice(0, LISTED).map(({ name, bytes }, index) => (
              <li key={index} className="flex justify-between gap-4 px-3 py-2">
                <span className="min-w-0 truncate">{name}</span>
                <span className="shrink-0 text-muted tabular-nums">
                  {formatBytes(bytes)}
                </span>
              </li>
            ))}
          </ul>
          <More count={fonts.length} />
        </Block>
      )}
    </div>
  );
};

/** Measures one opened file as soon as it is there. */
const Analyzer = ({ pdf }: { pdf: OpenPdf }) => {
  const { run, cancel, read } = useJob("analyze");
  const input = useMemo(
    () => ({ source: { file: pdf.file, password: pdf.password } }),
    [pdf],
  );
  useEffect(() => {
    void run(input);
  }, [run, input]);
  const { output, error } = read(input);
  if (error) return <StatusLine error={error} />;
  return output ? (
    <Findings pdf={pdf} report={output} />
  ) : (
    <JobProgress label="Measuring" onCancel={cancel} />
  );
};

/** PDF size analyzer: shows what makes a file large and what would help. */
const PdfSizeAnalyzer = () => (
  <SinglePdf title="Drop the PDF to look into" sample="photos" warn={false}>
    {(pdf) => <Analyzer key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfSizeAnalyzer;
