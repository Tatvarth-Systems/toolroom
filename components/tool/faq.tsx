import { ChevronDown } from "lucide-react";

import type { FaqItem } from "@/catalog/types";

import { InlineText } from "./inline-text";

/** Renders FAQs as native disclosure widgets: accessible, no JavaScript, and fully indexable. */
export const Faq = ({
  items,
  title = "Frequently asked questions",
}: {
  items: readonly FaqItem[];
  title?: string;
}) => (
  <section aria-labelledby="faq" className="space-y-4">
    <h2 id="faq" className="scroll-mt-20 text-xl font-semibold sm:text-2xl">
      {title}
    </h2>
    <div className="divide-y divide-border rounded-card border border-border bg-surface">
      {items.map((item) => (
        <details key={item.question} className="group px-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
            {item.question}
            <ChevronDown
              className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="pb-4 leading-relaxed text-muted">
            <InlineText text={item.answer} />
          </p>
        </details>
      ))}
    </div>
  </section>
);
