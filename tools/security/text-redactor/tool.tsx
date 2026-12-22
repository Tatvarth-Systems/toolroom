"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatCount } from "@/tools/data/_table/format";

import { KINDS, redact, restore, type Kind, type Style } from "./logic";

const SAMPLE = `Dear Mr. Ravi Kumar,

I paid the deposit for the flat on 3 December from my account no. 50100234567890 (IFSC HDFC0001234). My PAN is ABCPE1234F. If anything is missing, call me on 98765 43210 or write to asha.rao@mail.example.

Ravi, please send the receipt soon.

Regards,
Asha Rao`;

const STYLES = [
  { value: "labels", label: "[NAME_1]" },
  { value: "blocks", label: "█████" },
] as const satisfies readonly { value: Style; label: string }[];

/** A result that can be read and copied but not changed. */
const Result = ({
  label,
  value,
  placeholder,
}: {
  label: string;
  value: string;
  placeholder: string;
}) => {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <CopyButton value={value} />
      </div>
      <Textarea
        id={id}
        value={value}
        placeholder={placeholder}
        readOnly
        rows={12}
      />
    </div>
  );
};

/** Hides personal details in letters and messages, and can put them back into an answer. */
const TextRedactor = () => {
  const [source, setSource] = useState("");
  const [words, setWords] = useState("");
  const [answer, setAnswer] = useState("");
  const [style, setStyle] = useState<Style>("labels");
  const [kinds, setKinds] = useState<ReadonlySet<Kind>>(
    () => new Set(KINDS.map(({ id }) => id)),
  );
  const id = useId();
  const text = useDeferredValue(source);
  const own = useDeferredValue(words);
  const result = useMemo(
    () => redact(text, kinds, own.split(","), style),
    [text, kinds, own, style],
  );
  const restored = useMemo(
    () => restore(answer, result.originals),
    [answer, result],
  );
  /** Switches one kind of detail on or off. */
  const toggle = (kind: Kind) => {
    const next = new Set(kinds);
    if (!next.delete(kind)) next.add(kind);
    setKinds(next);
  };

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Hide</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {KINDS.map(({ id: kind, label }) => (
            <Checkbox
              key={kind}
              label={label}
              checked={kinds.has(kind)}
              onChange={() => toggle(kind)}
            />
          ))}
        </div>
      </fieldset>
      <TextField
        label="Also hide these names and words"
        value={words}
        onChange={setWords}
        placeholder="Meera, Green Park Society, Flat 402"
        hint="Separate them with commas. Add names that weren't recognised, and addresses."
        spellCheck={false}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex min-h-9 items-center justify-between gap-3">
            <label htmlFor={id} className="text-sm font-medium">
              Your text
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSource(source ? "" : SAMPLE);
                setAnswer("");
              }}
            >
              {source ? "Clear" : "Try an example"}
            </Button>
          </div>
          <Textarea
            id={id}
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="Paste a letter, a chat or an email"
            autoComplete="off"
            rows={12}
          />
        </div>
        <Result
          label="To share"
          value={result.text}
          placeholder="The text without personal details appears here"
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SegmentedControl
          label="Replace with"
          options={STYLES}
          value={style}
          onChange={setStyle}
        />
        <StatusLine
          success={
            text.trim()
              ? result.count
                ? `${formatCount(result.count)} ${result.count === 1 ? "place" : "places"} hidden`
                : "No personal details were recognised"
              : undefined
          }
        />
      </div>
      {text.trim() && (
        <p className="text-sm text-warning">
          Read the result before you share it. Names without a clue such as
          “Dear” or “Mr”, and addresses, aren&apos;t recognised.
        </p>
      )}
      {style === "labels" && result.count > 0 && (
        <section className="space-y-3 rounded-lg border border-border p-4">
          <div>
            <h2 className="font-sans text-sm font-semibold tracking-normal">
              Got an answer with placeholders?
            </h2>
            <p className="text-sm text-muted">
              Paste it here, for example from an AI assistant, and the real
              details are put back. This works while your text is still above.
            </p>
          </div>
          <TextField
            label="Answer"
            value={answer}
            onChange={setAnswer}
            rows={5}
            placeholder="Dear [NAME_1], thank you for…"
          />
          {answer.trim() && (
            <>
              <Result
                label="With the real details"
                value={restored.text}
                placeholder=""
              />
              <StatusLine
                success={`${formatCount(restored.count)} ${restored.count === 1 ? "detail" : "details"} put back`}
              />
            </>
          )}
        </section>
      )}
    </div>
  );
};

export default TextRedactor;
