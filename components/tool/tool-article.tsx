import type { ToolContent } from "@/catalog";

import { InlineText } from "./inline-text";
import { sectionId } from "./on-this-page";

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
      </section>
    ))}
  </div>
);
