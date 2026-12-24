import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";

/** One finished link with Copy and Try it buttons. */
export const LinkRow = ({
  name,
  link,
  note,
  warning,
  canOpen = true,
}: {
  name: ReactNode;
  link: string;
  note?: ReactNode;
  warning?: string;
  /** Links that only make sense in a mail app or on a site have nothing to try. */
  canOpen?: boolean;
}) => (
  <li className="space-y-1.5 px-4 py-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-medium">{name}</span>
      <span className="flex items-center gap-3">
        {canOpen && (
          <ExternalLink
            href={link}
            showIcon
            className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Try it
          </ExternalLink>
        )}
        <CopyButton value={link} />
      </span>
    </div>
    <p className="max-h-24 overflow-y-auto font-mono text-[13px] leading-5 break-all">
      {link}
    </p>
    {note && <p className="text-xs text-muted">{note}</p>}
    {warning && <p className="text-xs text-warning">{warning}</p>}
  </li>
);

/** Frame around rows of links. */
export const LinkRows = ({ children }: { children: ReactNode }) => (
  <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
    {children}
  </ul>
);
