"use client";

import { useMemo, useState } from "react";
import { CornerDownRight, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";

import { NoteList } from "../_kit/note-list";
import { PairRows } from "../_kit/pair-rows";
import { ValueList } from "../_kit/value-list";
import {
  innerUrl,
  isTracking,
  paramsToJson,
  parseUrl,
  withParams,
  type Param,
} from "./logic";

const SAMPLE =
  "https://shop.example/shoes/running?size=9&colour=dark+blue&utm_source=newsletter&utm_campaign=diwali&gclid=abc123#reviews";

/** URL parser that shows each part, edits the query and removes tracking parameters. */
const UrlParser = () => {
  const [text, setText] = useState(SAMPLE);
  /** Rows being edited; a new, still empty row isn't part of the address yet. */
  const [draft, setDraft] = useState<{ text: string; params: Param[] } | null>(
    null,
  );
  const result = useMemo(
    () => (text.trim() ? parseUrl(text) : undefined),
    [text],
  );
  const parts = result?.ok ? result.value : undefined;
  const params = draft?.text === text ? draft.params : (parts?.params ?? []);
  const tracking = params.filter(({ key }) => isTracking(key));

  /** Writes changed parameters into the address. */
  const update = (next: Param[]) => {
    if (!parts) return;
    const edited = next.map((param) => {
      const before = params.find(({ raw }) => raw && raw === param.raw);
      return before?.key === param.key && before.value === param.value
        ? param
        : { ...param, raw: undefined };
    });
    const address = withParams(parts.href, edited);
    setText(address);
    setDraft({ text: address, params: edited });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <TextField
          label="Web address"
          value={text}
          onChange={setText}
          rows={3}
          placeholder="https://example.com/page?name=value"
          error={result && !result.ok ? result.error : undefined}
          spellCheck={false}
          autoCapitalize="off"
          className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
        />
        <div className="flex flex-wrap gap-2">
          <CopyButton value={parts?.href ?? ""} label="Copy address" />
          <Button
            variant="secondary"
            size="sm"
            disabled={!tracking.length}
            onClick={() => update(params.filter(({ key }) => !isTracking(key)))}
          >
            <ShieldCheck aria-hidden="true" />
            {tracking.length
              ? `Remove ${tracking.length} tracking ${tracking.length === 1 ? "parameter" : "parameters"}`
              : "No tracking parameters"}
          </Button>
        </div>
      </div>

      {parts && (
        <>
          <NoteList notes={parts.notes} />
          <ValueList
            items={[
              { label: "Scheme", value: parts.protocol },
              { label: "User name", value: parts.username },
              { label: "Password", value: parts.password },
              { label: "Domain", value: parts.unicodeHost ?? parts.host },
              {
                label: "Domain as sent",
                value: parts.unicodeHost ? parts.host : "",
              },
              { label: "Port", value: parts.port },
              { label: "Path", value: parts.path },
              { label: "Fragment", value: parts.hash },
            ].filter(({ value }) => value)}
          />
          <section className="space-y-3" aria-labelledby="query">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="query" className="font-display text-lg font-semibold">
                Query parameters
              </h3>
              {params.length > 0 && (
                <CopyButton value={paramsToJson(params)} label="Copy as JSON" />
              )}
            </div>
            <PairRows<Param>
              label="Query parameters"
              rows={params}
              onChange={update}
              empty={{ key: "", value: "" }}
              addLabel="Add parameter"
              note={({ key, value }) => {
                const inner = innerUrl(value);
                return (
                  (isTracking(key) || inner) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {isTracking(key) && (
                        <Badge tone="warning">Tracking</Badge>
                      )}
                      {inner && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setText(inner)}
                        >
                          <CornerDownRight aria-hidden="true" />
                          Look into this address
                        </Button>
                      )}
                    </div>
                  )
                );
              }}
            />
          </section>
        </>
      )}
    </div>
  );
};

export default UrlParser;
