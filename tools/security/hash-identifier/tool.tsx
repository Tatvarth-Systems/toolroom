"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Eraser, FlaskConical } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { KeyField } from "@/tools/developer/_kit/key-field";

import {
  identifyAll,
  MOST_LINES,
  SAMPLE,
  type Candidate,
  type Identified,
} from "./logic";

const LIKELIHOODS: Record<
  Candidate["likelihood"],
  { label: string; className: string }
> = {
  certain: { label: "Certain", className: "text-success" },
  likely: { label: "Most likely", className: "text-foreground" },
  possible: { label: "Possible", className: "text-muted" },
};

const USES: Record<Candidate["use"], string> = {
  password: "Password hash",
  checksum: "Fingerprint of data",
  other: "Other use",
};

/** One pasted hash with what it may be, the best guess first. */
const HashResult = ({ item }: { item: Identified }) => (
  <li className="space-y-3 rounded-lg border border-border p-4">
    <p className="line-clamp-2 font-mono text-[13px] leading-5 break-all text-muted">
      {item.text}
    </p>
    {item.notHash && <p className="text-sm">{item.notHash}</p>}
    {item.candidates.length > 0 && (
      <ul className="space-y-3">
        {item.candidates.map(({ name, likelihood, note, use }) => (
          <li key={name}>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-semibold">{name}</span>
              <span
                className={`text-sm font-medium ${LIKELIHOODS[likelihood].className}`}
              >
                {LIKELIHOODS[likelihood].label}
              </span>
              <span className="text-sm text-muted">{USES[use]}</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">{note}</p>
          </li>
        ))}
      </ul>
    )}
  </li>
);

/** Hash identifier: names the likely type of each pasted hash and says why. */
const HashIdentifier = () => {
  const [text, setText] = useState("");
  const typed = useDeferredValue(text);
  const items = useMemo(() => identifyAll(typed), [typed]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-3">
        <KeyField
          label="Hashes, one per line"
          value={text}
          onChange={setText}
          rows={8}
          placeholder="Paste a hash, a line from .htpasswd or a checksum"
          hint={`Up to ${MOST_LINES} lines. User names and file names around the hash are ignored.`}
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setText(SAMPLE)}>
            <FlaskConical aria-hidden="true" />
            Sample
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!text}
            onClick={() => setText("")}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      <div className="min-w-0" aria-live="polite">
        {items.length ? (
          <ul className="space-y-3">
            {items.map((item, index) => (
              <HashResult key={index} item={item} />
            ))}
          </ul>
        ) : (
          <ResultEmpty>Paste a hash to see what it may be</ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default HashIdentifier;
