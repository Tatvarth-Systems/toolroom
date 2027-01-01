"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";

import {
  errorText,
  InlineSelect,
  Notes,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { parseExactJson, repeatedNote, writeExact } from "../_table/exact-json";
import { formatCount } from "../_table/format";
import { API_RESPONSE_JSON } from "../_table/samples";
import {
  changeReport,
  countChanges,
  diffJson,
  diffPath,
  suggestKey,
  type ArrayMode,
  type ChangeKind,
} from "./logic";

const PAGE = 300;

const ARRAY_OPTIONS = [
  { value: "key", label: "Match items by a key field" },
  { value: "position", label: "Compare by position" },
  { value: "unordered", label: "Ignore order" },
] as const satisfies readonly { value: ArrayMode; label: string }[];

const KINDS = {
  added: { label: "Added", className: "bg-success-soft text-success" },
  removed: { label: "Removed", className: "bg-danger-soft text-danger" },
  changed: { label: "Changed", className: "bg-warning-soft text-warning" },
} as const satisfies Record<ChangeKind, unknown>;

/** The sample response after a day of edits: one total changed, a coupon dropped, an order replaced, keys reordered. */
const CHANGED_SAMPLE = (() => {
  const sample = JSON.parse(API_RESPONSE_JSON);
  sample.page.total = 43;
  sample.data[0] = { ...sample.data[0], total: 2600, status: "shipped" };
  sample.data[0].items[1].qty = 12;
  delete sample.data[1].coupon;
  sample.data[1] = { paid: true, total: 899, ...sample.data[1] };
  sample.data.splice(2, 1, {
    id: "ord_1004",
    placed_at: "2026-11-04T12:30:00+05:30",
    customer: {
      name: "Ravi Kumar",
      email: "ravi@example.com",
      address: { city: "Chennai", state: "Tamil Nadu", pin: "600001" },
    },
    items: [{ sku: "NB-A5", name: "Notebook", qty: 4, price: 450 }],
    total: 450,
    paid: false,
    coupon: null,
  });
  return JSON.stringify({ currency: "INR", ...sample }, null, 2);
})();

/** Shows a value compactly: short JSON on one line, longer JSON indented. */
const ValueBlock = ({ value, tone }: { value: unknown; tone: string }) => {
  const short = writeExact(value);
  const text = short.length > 80 ? writeExact(value, 2) : short;
  return (
    <pre
      className={cn(
        "max-h-40 min-w-0 overflow-auto rounded px-2 py-1 font-mono text-[13px] leading-5 break-all whitespace-pre-wrap",
        tone,
      )}
    >
      {text.length > 4000 ? `${text.slice(0, 4000)}\n…` : text}
    </pre>
  );
};

/** JSON diff: compares two JSON documents by structure and lists every added, removed and changed value. */
const JsonDiff = () => {
  const left = useDataSource();
  const right = useDataSource();
  const [arrays, setArrays] = useState<ArrayMode>("key");
  const [keyInput, setKeyInput] = useState("");
  const [filter, setFilter] = useState<ChangeKind | "all">("all");
  const [shown, setShown] = useState(PAGE);

  const leftText = useDeferredValue(left.text);
  const rightText = useDeferredValue(right.text);
  const parsedLeft = useMemo(
    () => (leftText.trim() ? parseExactJson(leftText) : null),
    [leftText],
  );
  const parsedRight = useMemo(
    () => (rightText.trim() ? parseExactJson(rightText) : null),
    [rightText],
  );
  const both = useMemo(
    () =>
      parsedLeft?.ok && parsedRight?.ok
        ? { before: parsedLeft.value, after: parsedRight.value }
        : null,
    [parsedLeft, parsedRight],
  );

  const suggested = useMemo(
    () => both && suggestKey(both.before, both.after),
    [both],
  );
  const key = keyInput.trim() || suggested || "";
  const changes = useMemo(
    () => both && diffJson(both.before, both.after, { arrays, key }),
    [both, arrays, key],
  );
  const counts = changes && countChanges(changes);
  const visible =
    changes?.filter((change) => filter === "all" || change.kind === filter) ??
    [];

  /** Swaps the two documents. */
  const swap = () => {
    const before = left.text;
    left.setText(right.text);
    right.setText(before);
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Lists"
          value={arrays}
          options={ARRAY_OPTIONS}
          onChange={setArrays}
        />
        {arrays === "key" && (
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Key field</span>
            <Input
              value={keyInput}
              onChange={(event) => setKeyInput(event.target.value)}
              placeholder={suggested ?? "id"}
              className="h-9 w-32"
              spellCheck={false}
            />
          </label>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={swap}
          disabled={!left.text && !right.text}
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap sides
        </Button>
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <DataInput
            source={left}
            label="Original JSON"
            accept=".json,application/json,text/plain"
            placeholder="Paste the original JSON, or drop a file"
            sample={API_RESPONSE_JSON}
          />
          {parsedLeft && !parsedLeft.ok && (
            <StatusLine error={`Original: ${errorText(parsedLeft.error)}`} />
          )}
        </div>
        <div className="space-y-2">
          <DataInput
            source={right}
            label="Changed JSON"
            accept=".json,application/json,text/plain"
            placeholder="Paste the changed JSON, or drop a file"
            sample={CHANGED_SAMPLE}
          />
          {parsedRight && !parsedRight.ok && (
            <StatusLine error={`Changed: ${errorText(parsedRight.error)}`} />
          )}
          <Notes
            notes={repeatedNote([
              ...(parsedLeft?.ok ? parsedLeft.repeated : []),
              ...(parsedRight?.ok ? parsedRight.repeated : []),
            ])}
          />
        </div>
      </div>

      {changes && counts && (
        <section aria-label="Differences" className="space-y-3">
          <div className="flex flex-wrap items-center gap-2" role="status">
            {changes.length === 0 ? (
              <StatusLine success="The two documents are the same (key order is ignored)" />
            ) : (
              <>
                {(["all", "changed", "added", "removed"] as const).map(
                  (kind) => (
                    <Button
                      key={kind}
                      variant={filter === kind ? "secondary" : "ghost"}
                      size="sm"
                      aria-pressed={filter === kind}
                      onClick={() => {
                        setFilter(kind);
                        setShown(PAGE);
                      }}
                    >
                      {kind === "all" ? "All" : KINDS[kind].label}{" "}
                      {formatCount(
                        kind === "all" ? changes.length : counts[kind],
                      )}
                    </Button>
                  ),
                )}
                {arrays === "key" && key && (
                  <span className="text-sm text-muted">
                    Lists of objects matched by “{key}”
                  </span>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  className="ml-auto"
                  onClick={() =>
                    downloadText(
                      changeReport(changes),
                      "json-diff.json",
                      "application/json",
                    )
                  }
                >
                  <Download aria-hidden="true" />
                  Download changes
                </Button>
              </>
            )}
          </div>

          {visible.length > 0 && (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {visible.slice(0, shown).map((change, index) => {
                const path = diffPath(change.path);
                return (
                  <li
                    key={`${path}-${index}`}
                    className="space-y-1.5 px-3 py-2.5"
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-xs font-medium",
                          KINDS[change.kind].className,
                        )}
                      >
                        {KINDS[change.kind].label}
                      </span>
                      <code
                        className="min-w-0 flex-1 font-mono text-[13px] break-all"
                        title={path}
                      >
                        {path}
                      </code>
                      <CopyButton
                        value={path}
                        label="Copy path"
                        variant="ghost"
                      />
                    </div>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {change.kind !== "added" && (
                        <ValueBlock
                          value={change.before}
                          tone="bg-danger-soft"
                        />
                      )}
                      {change.kind !== "removed" && (
                        <ValueBlock
                          value={change.after}
                          tone="bg-success-soft"
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {visible.length > shown && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShown(shown + PAGE)}
            >
              Show {formatCount(Math.min(PAGE, visible.length - shown))} more
            </Button>
          )}
        </section>
      )}
    </div>
  );
};

export default JsonDiff;
