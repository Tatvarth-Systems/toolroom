"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useHydrated } from "@/lib/use-hydrated";
import { useAsyncValue } from "@/tools/developer/_kit/use-async-value";

import { describe } from "./logic";
import { readBrowser } from "./read-browser";

/** Shows what every website can read from this browser without asking. */
const BrowserPrivacyCheck = () => {
  const hydrated = useHydrated();
  // A new function starts a new reading.
  const [task, setTask] = useState(() => () => readBrowser());
  const result = useAsyncValue(hydrated ? task : null);

  if (!result)
    return (
      <p className="py-12 text-center text-sm text-muted" role="status">
        Reading your browser…
      </p>
    );

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-lg border border-border bg-surface-muted/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-sm font-medium tracking-normal text-muted">
              Your fingerprint code
            </h2>
            <p className="font-mono text-2xl font-semibold" data-testid="code">
              {result.code}
            </p>
          </div>
          <div className="flex gap-2">
            <CopyButton value={result.code} />
            <Button
              variant="ghost"
              onClick={() => setTask(() => () => readBrowser())}
            >
              <RotateCw aria-hidden="true" />
              Read again
            </Button>
          </div>
        </div>
        <p className="text-sm">
          Try this: open this page in a private window and compare the code. If
          it is the same, a website can know you again there too, without any
          cookie. If it changes each time, your browser protects you by giving
          false answers.
        </p>
        <p className="text-sm text-muted">
          The code is made on your device from the values below. It isn&apos;t
          sent or saved.
        </p>
      </section>
      {describe(result.reading).map(({ title, items }) => (
        <section key={title} className="space-y-2">
          <h2 className="font-sans text-sm font-medium tracking-normal">
            {title}
          </h2>
          <dl className="divide-y divide-border rounded-lg border border-border">
            {items.map(({ label, value, why }) => (
              <div key={label} className="px-4 py-2.5 text-sm sm:flex sm:gap-4">
                <dt className="shrink-0 text-muted sm:w-44">{label}</dt>
                <dd className="min-w-0">
                  <span className="font-medium break-words">{value}</span>
                  <span className="block text-muted">{why}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
};

export default BrowserPrivacyCheck;
