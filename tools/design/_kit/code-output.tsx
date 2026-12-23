import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";

/** Finished code with a Copy button, for tools whose result is a snippet rather than a file. */
export const CodeOutput = ({
  label,
  code,
  children,
}: {
  label: string;
  code: string;
  /** Extra buttons beside Copy, such as a download. */
  children?: ReactNode;
}) => (
  <div className="overflow-hidden rounded-lg border border-border">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted px-3 py-2">
      <p className="text-sm font-medium text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {children}
        <CopyButton value={code} />
      </div>
    </div>
    <pre
      tabIndex={0}
      aria-label={label}
      className="max-h-96 overflow-auto px-3 py-3 font-mono text-[13px] leading-5"
    >
      <code>{code}</code>
    </pre>
  </div>
);
