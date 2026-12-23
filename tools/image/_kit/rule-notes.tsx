import { ExternalLink } from "@/components/ui/external-link";

import { RULES_CHECKED } from "./photo-rules";

/** Says what a form asks for beyond its size, and where that is written. */
export const RuleNotes = ({
  notice,
  asks,
  source,
}: {
  notice?: string;
  asks: readonly string[];
  source: { label: string; url: string };
}) => (
  <div className="space-y-2 rounded-lg border border-border bg-surface-muted/40 px-4 py-3 text-sm">
    {notice && <p className="font-medium">{notice}</p>}
    <ul className="list-disc space-y-1 pl-5">
      {asks.map((ask) => (
        <li key={ask}>{ask}</li>
      ))}
    </ul>
    <p className="text-muted">
      Source:{" "}
      <ExternalLink href={source.url} className="underline">
        {source.label}
      </ExternalLink>
      , checked on {RULES_CHECKED}. Rules change with each notice, so compare
      them with yours.
    </p>
  </div>
);
