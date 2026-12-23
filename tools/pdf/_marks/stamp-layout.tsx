import type { ReactNode } from "react";

/** Settings on one side and the page on the other, or below each other on small screens. */
export const StampLayout = ({
  children,
  preview,
}: {
  children: ReactNode;
  preview: ReactNode;
}) => (
  <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
    <div className="space-y-4">{children}</div>
    <div className="min-w-0 lg:sticky lg:top-20">{preview}</div>
  </div>
);
