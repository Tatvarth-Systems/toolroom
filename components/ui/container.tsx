import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Centers page content and applies the site's max width and side padding. */
export const Container = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}
    {...props}
  />
);
