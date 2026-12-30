"use client";

import { useMemo, useRef, useState } from "react";
import { Eraser, Printer, Split } from "lucide-react";
import { createPortal } from "react-dom";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { QrCode } from "@/components/ui/qr-code";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { siteConfig } from "@/lib/site-config";
import { InlineSelect } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { KeyField } from "@/tools/developer/_kit/key-field";
import type { Result } from "@/tools/developer/_kit/result";

import {
  collectShares,
  combineShares,
  MOST_SHARES,
  splitSecret,
} from "./logic";

/** Loads the QR reader when a picture is opened. */
const loadDecoder = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Browser only"))
    : import("@/tools/business/qr-code-scanner/decode");

const MODES = [
  { value: "split", label: "Split a secret" },
  { value: "combine", label: "Combine shares" },
] as const;

const PAGE = `${siteConfig.url}/tools/secret-splitter`;

/** Lists whole numbers as choices for a select. */
const numbers = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => ({
    value: String(from + index),
    label: String(from + index),
  }));

type Made = { shares: string[]; needed: number };

/** One page per share for the printer, each saying what it is and how to use it. */
const PrintShares = ({ made, title }: { made: Made; title: string }) =>
  createPortal(
    <div className="print-only text-[11pt] text-black">
      {made.shares.map((share, index) => (
        <section key={share} className="space-y-5 not-first:break-before-page">
          <h1 className="text-[18pt] font-semibold">
            {title.trim() || "Secret"}: share {index + 1} of{" "}
            {made.shares.length}
          </h1>
          <p>
            Keep this page safe. Any {made.needed} of the {made.shares.length}{" "}
            shares together bring the secret back. This one alone reveals
            nothing about it except its rough length.
          </p>
          <QrCode
            value={share}
            label={`Share ${index + 1}`}
            className="w-[8cm]"
          />
          <p className="font-mono text-[12pt] leading-relaxed break-words">
            {share}
          </p>
          <p>
            To use it, collect {made.needed} shares, open {PAGE}, choose Combine
            shares and scan or type them in.
          </p>
        </section>
      ))}
    </div>,
    document.body,
  );

/** Form that splits a secret and lists the shares. */
const SplitForm = () => {
  const [secret, setSecret] = useState("");
  const [title, setTitle] = useState("");
  const [count, setCount] = useState("5");
  const [needed, setNeeded] = useState("3");
  const [made, setMade] = useState<Result<Made>>();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          const result = splitSecret(secret, Number(count), Number(needed));
          setMade(
            result.ok
              ? {
                  ok: true,
                  value: { shares: result.value, needed: Number(needed) },
                }
              : result,
          );
        }}
      >
        <KeyField
          label="Secret"
          value={secret}
          onChange={(value) => {
            setSecret(value);
            setMade(undefined);
          }}
          rows={4}
          placeholder="A master password, recovery code or safe combination"
          hint="It stays on this page and is forgotten when you close it."
        />
        <div className="flex flex-wrap gap-x-5 gap-y-3">
          <InlineSelect
            label="Make"
            value={count}
            options={numbers(2, MOST_SHARES).map((option) => ({
              ...option,
              label: `${option.label} shares`,
            }))}
            onChange={(value) => {
              setCount(value);
              if (Number(needed) > Number(value)) setNeeded(value);
              setMade(undefined);
            }}
          />
          <InlineSelect
            label="Needed to open"
            value={needed}
            options={numbers(2, Number(count))}
            onChange={(value) => {
              setNeeded(value);
              setMade(undefined);
            }}
          />
        </div>
        <p className="text-sm text-muted">
          Any {needed} of the {count} shares bring the secret back
          {Number(count) > Number(needed)
            ? `, so you can lose ${Number(count) - Number(needed)}.`
            : ". Losing a single one loses the secret."}
        </p>
        <TextField
          label="Title on the printed pages (optional)"
          value={title}
          onChange={setTitle}
          placeholder="e.g. Asha's password manager"
        />
        <Button type="submit" size="lg" disabled={!secret}>
          <Split aria-hidden="true" />
          Split the secret
        </Button>
      </form>

      <div className="min-w-0 space-y-4" aria-live="polite">
        {!made ? (
          <ResultEmpty>The shares appear here</ResultEmpty>
        ) : !made.ok ? (
          <p className="text-sm text-danger">{made.error}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer aria-hidden="true" />
                Print, one share per page
              </Button>
              <span className="text-sm text-muted">
                Each page has a QR code and the text.
              </span>
            </div>
            <ul className="space-y-3">
              {made.value.shares.map((share, index) => (
                <li
                  key={share}
                  className="space-y-2 rounded-lg border border-border p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Share {index + 1}</p>
                    <CopyButton
                      value={share}
                      label={`Copy share ${index + 1}`}
                    />
                  </div>
                  <p
                    data-testid="share"
                    className="font-mono text-[13px] leading-5 break-words text-muted"
                  >
                    {share}
                  </p>
                </li>
              ))}
            </ul>
            <PrintShares made={made.value} title={title} />
          </>
        )}
      </div>
    </div>
  );
};

/** Form that collects shares from text and pictures and brings the secret back. */
const CombineForm = () => {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  /** Counts jobs, so pictures read after Clear are dropped. */
  const turn = useRef(0);
  const collected = useMemo(() => collectShares(text), [text]);
  const { shares, needed, damaged, problem } = collected;
  const result =
    !problem && shares.length > 0 && shares.length >= needed
      ? combineShares(collected)
      : undefined;
  const missing = needed - shares.length;

  /** Adds the shares found in pictures of printed pages. */
  const readPictures = async (files: File[]) => {
    const mine = ++turn.current;
    setNote("Looking for codes…");
    const found: string[] = [];
    const failed: string[] = [];
    for (const file of files) {
      let code: string | undefined;
      try {
        code = await (await loadDecoder()).readImage(file);
      } catch {
        // Not a picture; it is listed with the ones that hold no share.
      }
      if (code && /^TRS1/i.test(code)) found.push(code);
      else failed.push(file.name);
    }
    if (mine !== turn.current) return;
    if (found.length)
      setText((current) =>
        [current.trim(), ...found].filter(Boolean).join("\n\n"),
      );
    setNote(failed.length ? `No share found in ${failed.join(", ")}.` : "");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-4">
        <KeyField
          label="Shares"
          value={text}
          onChange={setText}
          rows={8}
          placeholder={"TRS1-…\nTRS1-…\nTRS1-…"}
          hint="Paste or type them one after another, in any order. Capital letters and dashes don't matter."
          error={problem}
        />
        <FileDrop
          accept="image/*"
          multiple
          onFiles={(files) => void readPictures(files)}
          title="Or drop photos of the printed QR codes"
          hint="One share per picture. They are read on this device."
          className="py-6"
        />
        {note && (
          <p role="status" className="text-sm">
            {note}
          </p>
        )}
        <Button
          variant="ghost"
          size="sm"
          disabled={!text}
          onClick={() => {
            turn.current++;
            setText("");
            setNote("");
          }}
        >
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>

      <div className="min-w-0 space-y-4" aria-live="polite">
        {damaged.length > 0 && (
          <p className="text-sm text-warning">
            {damaged.length === 1
              ? `Share number ${damaged[0]} in the box has a typing mistake or is incomplete.`
              : `Shares number ${damaged.join(", ")} in the box have typing mistakes or are incomplete.`}
          </p>
        )}
        {result?.ok ? (
          <div className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4">
            <p className="text-sm text-muted">Secret</p>
            <p
              data-testid="secret"
              className="font-mono break-words whitespace-pre-wrap"
            >
              {result.value}
            </p>
            <CopyButton value={result.value} label="Copy secret" />
          </div>
        ) : result ? (
          <p className="text-sm text-danger">{result.error}</p>
        ) : (
          <ResultEmpty>
            {shares.length > 0 && !problem
              ? `${shares.length} of ${needed} shares found. ${missing} more to go.`
              : "The secret appears here once there are enough shares"}
          </ResultEmpty>
        )}
      </div>
    </div>
  );
};

/** Secret splitter: turns a secret into shares and brings it back from enough of them. */
const SecretSplitter = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("split");
  return (
    <div className="space-y-5">
      <SegmentedControl
        label="What to do"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {mode === "split" ? <SplitForm /> : <CombineForm />}
    </div>
  );
};

export default SecretSplitter;
