import type { ReactNode } from "react";

/** Renders a simple page heading with an optional lead paragraph. */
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
    {lead && <p className="text-lg leading-relaxed text-muted">{lead}</p>}
    {children}
  </header>
);
