import { Plus } from "lucide-react";

import type { FaqItem } from "@/catalog/types";

import { InlineText } from "./inline-text";

/** Renders FAQs as native disclosure widgets: accessible, no JavaScript, and fully indexable. */
export const FaqList = ({ items }: { items: readonly FaqItem[] }) => (
  <div className="divide-y divide-border rounded-card border border-border bg-surface">
    {items.map((item) => (
      <details key={item.question} className="group px-4 sm:px-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
          {item.question}
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border text-muted transition-[rotate,color,border-color] group-open:rotate-45 group-open:border-accent-bright group-open:text-accent">
            <Plus className="size-3.5" aria-hidden="true" />
          </span>
        </summary>
        <p className="pb-5 leading-relaxed text-muted">
          <InlineText text={item.answer} />
        </p>
      </details>
    ))}
  </div>
);

/** Renders a titled FAQ section, as on tool and collection pages. */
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
    <FaqList items={items} />
  </section>
);
