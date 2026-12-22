"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/textarea";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatCount } from "@/tools/data/_table/format";

import { cleanText } from "./logic";

const SAMPLE = `Is this the mixer you meant? https://www.amazon.in/Mixer-Grinder/dp/B0EXAMPLE1/ref=sr_1_3?crid=2K9&qid=1766480000&sr=8-3&th=1
The video: https://youtu.be/dQw4w9WgXcQ?si=Qm9kZ2U&t=42
https://l.facebook.com/l.php?u=https%3A%2F%2Fshop.example%2Fsale%3Fid%3D7%26utm_source%3Dfb&h=AT0x`;

/** Longest list of changes shown, so thousands of links don't slow the page down. */
const SHOWN = 100;

/** Takes tracking out of all links in a text. */
const TrackingLinkCleaner = () => {
  const [source, setSource] = useState("");
  const [affiliate, setAffiliate] = useState(false);
  const id = useId();
  const text = useDeferredValue(source);
  const result = useMemo(() => cleanText(text, affiliate), [text, affiliate]);
  const changed = result.links.filter(({ before, after }) => before !== after);
  const listed = result.links.filter(
    ({ before, after, short }) => before !== after || short,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex min-h-9 items-center justify-between gap-3">
            <label htmlFor={id} className="text-sm font-medium">
              Links, or a message with links
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSource(source ? "" : SAMPLE)}
            >
              {source ? "Clear" : "Try an example"}
            </Button>
          </div>
          <Textarea
            id={id}
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="https://…"
            autoComplete="off"
            spellCheck={false}
            rows={9}
            className="break-all"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex min-h-9 items-center justify-between gap-3">
            <label htmlFor={`${id}-clean`} className="text-sm font-medium">
              Clean
            </label>
            <CopyButton value={result.text} />
          </div>
          <Textarea
            id={`${id}-clean`}
            value={result.text}
            placeholder="The same text with short, clean links appears here"
            readOnly
            rows={9}
            className="break-all"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Checkbox
          label="Also remove affiliate codes"
          checked={affiliate}
          onChange={() => setAffiliate(!affiliate)}
        />
        <StatusLine
          error={
            text.trim() && !result.links.length
              ? "No link found. Links start with https:// or http://."
              : undefined
          }
          success={
            result.links.length
              ? changed.length
                ? `${formatCount(changed.length)} of ${formatCount(result.links.length)} ${result.links.length === 1 ? "link" : "links"} cleaned`
                : "No known tracking in these links"
              : undefined
          }
        />
      </div>
      {listed.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-sans text-sm font-medium tracking-normal">
            What was found
          </h2>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {listed.slice(0, SHOWN).map((link, index) => (
              <li key={index} className="space-y-1 px-4 py-3 text-sm">
                <p className="font-mono text-xs break-all">{link.after}</p>
                {link.skipped.length > 0 && (
                  <p className="text-muted">
                    Goes there directly, not through {link.skipped.join(", ")}
                  </p>
                )}
                {link.removed.length > 0 && (
                  <p className="break-words text-muted">
                    Removed: {link.removed.join(", ")}
                  </p>
                )}
                {link.short && (
                  <p className="text-warning">
                    Short link. Its service counts the click, and only opening
                    it shows where it leads.
                  </p>
                )}
              </li>
            ))}
          </ul>
          {listed.length > SHOWN && (
            <p className="text-sm text-muted">
              and {formatCount(listed.length - SHOWN)} more.
            </p>
          )}
        </section>
      )}
    </div>
  );
};

export default TrackingLinkCleaner;
