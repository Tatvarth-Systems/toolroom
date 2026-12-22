"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { CLASSES, findCodes, type StatusClass, type StatusCode } from "./logic";

const TONES: Record<string, string> = {
  "1": "text-muted",
  "2": "text-success",
  "3": "text-accent",
  "4": "text-warning",
  "5": "text-danger",
};

/** One status code with its meaning, causes and what to do. */
const CodeCard = ({ item }: { item: StatusCode }) => (
  <li className="grid gap-x-6 gap-y-2 px-4 py-4 sm:grid-cols-[13rem_1fr]">
    <div>
      <p
        className={cn(
          "font-display text-2xl font-semibold tabular-nums",
          TONES[String(item.code)[0]],
        )}
      >
        {item.code}
      </p>
      <p className="font-medium">{item.name}</p>
      {item.source && <Badge className="mt-1">Only {item.source}</Badge>}
    </div>
    <div className="space-y-1.5 text-sm">
      <p>{item.meaning}</p>
      {item.causes.length > 0 && (
        <p className="text-muted">
          <span className="font-medium text-foreground">Often caused by:</span>{" "}
          {item.causes
            .map((cause, i) =>
              // Names such as POST and SSL keep their capitals.
              i && !/^[A-Z]{2}/.test(cause)
                ? cause[0].toLowerCase() + cause.slice(1)
                : cause,
            )
            .join("; ")}
          .
        </p>
      )}
      <p className="text-muted">
        <span className="font-medium text-foreground">What to do:</span>{" "}
        {item.fix}
      </p>
    </div>
  </li>
);

/** Searchable list of HTTP status codes. */
const HttpStatusCodes = () => {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<StatusClass>("all");
  const found = findCodes(query, group);

  return (
    <div className="space-y-4">
      <TextField
        label="Find a status code"
        value={query}
        onChange={setQuery}
        placeholder="404, 5xx, timeout, redirect, Cloudflare…"
        spellCheck={false}
        autoCapitalize="off"
      />
      <OptionBar>
        <InlineSelect
          label="Show"
          value={group}
          options={CLASSES}
          onChange={setGroup}
        />
        <p role="status" className="text-sm text-muted">
          {found.length} {found.length === 1 ? "code" : "codes"}
        </p>
      </OptionBar>
      {found.length ? (
        <ul className="max-h-160 divide-y divide-border overflow-auto rounded-lg border border-border">
          {found.map((item) => (
            <CodeCard key={item.code} item={item} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          No code fits. A server can send any number it likes. If yours
          isn&apos;t listed, its first digit still tells you the kind: 4 means
          the request, 5 the server.
        </p>
      )}
    </div>
  );
};

export default HttpStatusCodes;
