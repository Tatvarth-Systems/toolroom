import type { ToolContent } from "@/catalog";
import type { ContentTable } from "@/catalog/types";

import { InlineText } from "./inline-text";
import { sectionId } from "./on-this-page";

/** Renders formulas as a quiet monospace block. */
const Formula = ({ lines }: { lines: readonly string[] }) => (
  <div className="space-y-1.5 rounded-md border [border-left-width:3px] border-border border-l-accent-bright bg-surface-muted px-4 py-3 font-mono text-sm leading-relaxed wrap-anywhere">
    {lines.map((line) => (
      <p key={line}>{line}</p>
    ))}
  </div>
);

/** Renders a reference table that scrolls sideways on its own when the screen is narrow. */
const ArticleTable = ({ table }: { table: ContentTable }) => (
  <div
    role="region"
    aria-label={table.caption}
    tabIndex={0}
    className="overflow-x-auto rounded-md border border-border bg-surface"
  >
    <table className="w-full text-left text-sm tabular-nums">
      <caption className="border-b border-border px-4 py-2.5 text-left text-xs text-muted">
        {table.caption}
      </caption>
      <thead className="bg-surface-muted">
        <tr>
          {table.head.map((cell) => (
            <th key={cell} scope="col" className="px-4 py-2.5 font-semibold">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {table.rows.map((row) => (
          <tr key={row.join("|")}>
            {row.map((cell, index) => (
              <td key={index} className="px-4 py-2.5 align-top">
                <InlineText text={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Renders the explanatory article sections that give the page its search depth. */
export const ToolArticle = ({
  sections,
}: {
  sections: ToolContent["sections"];
}) => (
  <div className="space-y-10">
    {sections.map((section) => (
      <section
        key={section.heading}
        aria-labelledby={sectionId(section.heading)}
        className="space-y-3"
      >
        <h2
          id={sectionId(section.heading)}
          className="scroll-mt-20 text-xl font-semibold sm:text-2xl"
        >
          {section.heading}
        </h2>
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-foreground/90">
            <InlineText text={paragraph} />
          </p>
        ))}
        {section.formula && <Formula lines={section.formula} />}
        {section.table && <ArticleTable table={section.table} />}
      </section>
    ))}
  </div>
);
