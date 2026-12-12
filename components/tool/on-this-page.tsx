import Link from "next/link";

import { slugify, type ToolContent } from "@/catalog";

/** Returns the in-page anchor for an article section heading. */
export const sectionId = (heading: string): string => `s-${slugify(heading)}`;

/** A small table of contents for the long-form copy below a tool. */
export const OnThisPage = ({ content }: { content: ToolContent }) => {
  const items = [
    { id: "how-to", label: "How to use" },
    ...content.sections.map((section) => ({
      id: sectionId(section.heading),
      label: section.heading,
    })),
    { id: "use-cases", label: "Common uses" },
    { id: "faq", label: "FAQ" },
  ];

  return (
    <nav aria-labelledby="on-this-page" className="space-y-2">
      <h2
        id="on-this-page"
        className="font-display text-sm font-semibold tracking-normal text-foreground"
      >
        On this page
      </h2>
      <ul className="space-y-1.5 border-l border-border text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`#${item.id}`}
              className="-ml-px block border-l border-transparent pl-3 text-muted transition-colors hover:border-accent-bright hover:text-foreground"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
