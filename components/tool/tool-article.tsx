import type { ToolContent } from "@/catalog";

import { InlineText } from "./inline-text";

/** Renders the explanatory article sections that give the page its search depth. */
export const ToolArticle = ({
  sections,
}: {
  sections: ToolContent["sections"];
}) => (
  <div className="space-y-10">
    {sections.map((section) => (
      <section key={section.heading} className="space-y-3">
        <h2 className="text-2xl font-bold">{section.heading}</h2>
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-foreground/90">
            <InlineText text={paragraph} />
          </p>
        ))}
      </section>
    ))}
  </div>
);
