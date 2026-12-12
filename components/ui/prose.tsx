import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Applies readable long-form typography to plain HTML content (headings, paragraphs, lists, links). */
export const Prose = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    className={cn(
      "max-w-3xl space-y-5 leading-relaxed text-foreground/90",
      "[&_h2]:pt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground sm:[&_h2]:text-2xl",
      "[&_h3]:pt-2 [&_h3]:font-sans [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:tracking-normal [&_h3]:text-foreground",
      "[&_li]:marker:text-muted [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6",
      "[&_a]:font-medium [&_a]:text-accent [&_a]:underline-offset-4 hover:[&_a]:underline",
      "[&_code]:rounded [&_code]:bg-surface-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]",
      "[&_strong]:font-semibold [&_strong]:text-foreground",
      className,
    )}
    {...props}
  />
);
