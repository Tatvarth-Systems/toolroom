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
  <header className="max-w-3xl space-y-4">
    <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
    {lead && <p className="text-lg leading-relaxed text-muted">{lead}</p>}
    {children}
  </header>
);
