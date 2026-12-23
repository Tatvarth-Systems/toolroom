"use client";

import { useMemo, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CopyButton } from "@/components/ui/copy-button";
import { cn, pluralize } from "@/lib/utils";
import { formatBytes } from "@/tools/data/_table/format";

import { AutoTask } from "../_kit/auto-task";
import { stem } from "../_kit/file-name";
import { SinglePdf } from "../_kit/pdf-input";
import { readPages } from "../_kit/read-pages";
import { RunBar } from "../_kit/run-bar";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import {
  describeFile,
  describeFont,
  findAdvice,
  writeReport,
  type Subject,
} from "./describe";
import { listPages, siteOf } from "./report";

/** Most rows that are shown of a list. */
const LISTED = 15;

/** Looks into a file, then reads its pages to see where there is text. */
const inspect: Task<OpenPdf, Subject> = async (pdf, options) => {
  const [inspection, pages] = await Promise.all([
    runJob(
      "inspect",
      { source: { file: pdf.file, password: pdf.password } },
      { signal: options.signal },
    ),
    readPages(pdf, {}, options),
  ]);
  return {
    name: pdf.name,
    bytes: pdf.file.size,
    sizes: pdf.sizes,
    letters: pages.map(({ layers }) =>
      layers.reduce(
        (sum, { pieces }) =>
          sum + pieces.reduce((count, { text }) => count + text.length, 0),
        0,
      ),
    ),
    inspection,
  };
};

/** Heading with a block below it. */
const Block = ({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) => (
  <section className={cn("space-y-2", className)}>
    <h3 className="text-sm font-semibold">{title}</h3>
    {children}
  </section>
);

/** Says how many rows were left out. */
const More = ({ count }: { count: number }) =>
  count > LISTED && (
    <p className="text-sm text-muted">
      and {count - LISTED} more, all of them in the copied report
    </p>
  );

/** What was found, grouped. */
const Findings = ({ pdf, subject }: { pdf: OpenPdf; subject: Subject }) => {
  const { fonts, attachments, links } = subject.inspection;
  const sections = useMemo(() => describeFile(subject), [subject]);
  const advice = useMemo(() => findAdvice(subject), [subject]);
  const report = useMemo(() => writeReport(subject), [subject]);
  const input = useMemo(
    () => ({ source: { file: pdf.file, password: pdf.password } }),
    [pdf],
  );
  return (
    <div className="space-y-6">
      <CopyButton value={report} label="Copy report" />
      {advice.length > 0 && (
        <Block title="Good to know">
          <ul className="space-y-2">
            {advice.map(({ text, slug, label }) => (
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
      )}
      <div className="grid items-start gap-6 md:grid-cols-2">
        {sections.map(({ title, facts }) => (
          <Block key={title} title={title}>
            <dl className="divide-y divide-border rounded-lg border border-border text-sm">
              {facts.map(({ label, value }, index) => (
                <div
                  key={index}
                  className="flex justify-between gap-4 px-3 py-2"
                >
                  <dt className="shrink-0 text-muted">{label}</dt>
                  <dd className="min-w-0 text-right wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </Block>
        ))}
      </div>
      {fonts.length > 0 && (
        <Block title={pluralize(fonts.length, "font")}>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted text-muted">
                <tr>
                  {["Name", "Kind", "Letters", "Page"].map((head) => (
                    <th key={head} className="px-3 py-2 font-medium">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {fonts.slice(0, LISTED).map((font, index) => (
                  <tr key={index}>
                    <td className="px-3 py-2 wrap-anywhere">{font.name}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{font.kind}</td>
                    <td
                      className={cn(
                        "px-3 py-2",
                        font.state === "missing" && "text-warning",
                      )}
                    >
                      {describeFont(font)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {listPages(font.pages)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <More count={fonts.length} />
        </Block>
      )}
      {attachments.length > 0 && (
        <Block title={pluralize(attachments.length, "attached file")}>
          <ul className="divide-y divide-border rounded-lg border border-border text-sm">
            {attachments.slice(0, LISTED).map(({ name, size }, index) => (
              <li key={index} className="flex justify-between gap-4 px-3 py-2">
                <span className="min-w-0 truncate">{name}</span>
                <span className="shrink-0 text-muted tabular-nums">
                  {size === undefined ? "" : formatBytes(size)}
                </span>
              </li>
            ))}
          </ul>
          <More count={attachments.length} />
          <RunBar
            job="detach"
            input={input}
            label={
              attachments.length > 1
                ? "Save attached files"
                : "Save attached file"
            }
            busyLabel="Taking out files"
            zipName={`${stem(pdf.name)}-attachments.zip`}
            hint="Open them only if you trust the sender."
          />
        </Block>
      )}
      {links.length > 0 && (
        <Block
          title={pluralize(
            links.length,
            "address behind links",
            "addresses behind links",
          )}
        >
          <ul className="divide-y divide-border rounded-lg border border-border text-sm">
            {links.slice(0, LISTED).map(({ address, count }) => (
              <li key={address} className="px-3 py-2">
                <span className="font-medium">{siteOf(address)}</span>
                {count > 1 && (
                  <span className="text-muted tabular-nums">
                    {" "}
                    · {count} times
                  </span>
                )}
                <span className="block text-xs wrap-anywhere text-muted">
                  {address}
                </span>
              </li>
            ))}
          </ul>
          <More count={links.length} />
        </Block>
      )}
    </div>
  );
};

/** PDF Inspector: reports what a file is made of, from fonts to attachments. */
const PdfInspector = () => (
  <SinglePdf title="Drop the PDF to inspect" sample="draft" warn={false}>
    {(pdf) => (
      <AutoTask
        key={pdf.id}
        task={inspect}
        input={pdf}
        label="Looking into the file"
      >
        {(subject) => <Findings pdf={pdf} subject={subject} />}
      </AutoTask>
    )}
  </SinglePdf>
);

export default PdfInspector;
