import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { fieldClasses } from "./input";

/** Renders a multi-line text field; tools use it for their main input and output. */
export const Textarea = ({
  className,
  ...props
}: ComponentProps<"textarea">) => (
  <textarea
    className={cn(
      fieldClasses,
      "min-h-40 resize-y py-2.5 leading-relaxed",
      className,
    )}
    {...props}
  />
);
