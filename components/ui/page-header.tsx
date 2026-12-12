import type { ReactNode } from "react";

/** Renders a page heading with a short orange rule, an optional lead paragraph and extra content. */
export const PageHeader = ({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) => (
  <header className="max-w-3xl space-y-3">
    <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
    <span
      aria-hidden="true"
      className="block h-1 w-12 rounded-full bg-accent-bright"
    />
    {lead && <p className="text-lg leading-relaxed text-muted">{lead}</p>}
    {children}
  </header>
);
