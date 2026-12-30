"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eraser, KeyRound } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { QrCode } from "@/components/ui/qr-code";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";
import { toBase32 } from "@/tools/developer/_kit/bytes";
import type { hmacBytes } from "@/tools/developer/_kit/hashing";
import { KeyField } from "@/tools/developer/_kit/key-field";
import { randomBytes } from "@/tools/developer/_kit/random";
import { useNow } from "@/tools/developer/_kit/use-now";

import {
  codeFor,
  readSetup,
  spaceCode,
  spaceKey,
  writeLink,
  type Account,
  type Algorithm,
} from "./logic";

/** Loads the hash functions in the browser only. */
const loadHashing = () =>
  import.meta.env.SSR ? null : import("@/tools/developer/_kit/hashing");
/** Loads the QR reader when a picture is opened. */
const loadDecoder = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Browser only"))
    : import("@/tools/business/qr-code-scanner/decode");

const ALGORITHMS = [
  { value: "SHA-1", label: "SHA-1 (usual)" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-512", label: "SHA-512" },
] as const satisfies readonly { value: Algorithm; label: string }[];
const DIGITS = [
  { value: "6", label: "6 (usual)" },
  { value: "8", label: "8" },
] as const;
const PERIODS = [
  { value: "30", label: "30 seconds (usual)" },
  { value: "60", label: "60 seconds" },
] as const;

/** One account with its current code, the time left and a setup QR code. */
const AccountCard = ({
  account,
  mac,
  now,
}: {
  account: Account;
  mac: typeof hmacBytes;
  now: number;
}) => {
  const [step, setStep] = useState(0);
  const [issuer, setIssuer] = useState(account.issuer);
  const [name, setName] = useState(account.name);
  const [opened, setOpened] = useState(false);
  const { period } = account;
  const code = codeFor(mac, account, now, step);
  const left = period === null ? 0 : period - (now % period);
  const title = [account.issuer, account.name].filter(Boolean).join(" · ");

  return (
    <li className="space-y-4 rounded-card border border-border-strong bg-surface-muted px-5 py-4">
      <div>
        <p className="text-sm break-words text-muted">
          {title || "Current code"}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p
            data-testid="code"
            className="font-mono text-4xl font-semibold tracking-tight tabular-nums"
          >
            {spaceCode(code)}
          </p>
          <CopyButton value={code} label="Copy code" />
        </div>
      </div>
      {period === null ? (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setStep(step + 1)}
          >
            Next code
          </Button>
          <span className="text-muted">
            Code number {account.counter + step}. This account counts codes
            instead of following the clock.
          </span>
        </div>
      ) : (
        <div className="space-y-1.5">
          <div
            role="progressbar"
            aria-label="Time left for this code"
            aria-valuemin={0}
            aria-valuemax={period}
            aria-valuenow={left}
            className="h-1.5 overflow-hidden rounded-full bg-border-strong"
          >
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${(left / period) * 100}%` }}
            />
          </div>
          <p className="text-sm text-muted tabular-nums">
            {left} second{left === 1 ? "" : "s"} left, then{" "}
            <span className="font-mono">
              {spaceCode(codeFor(mac, account, now, 1))}
            </span>
          </p>
        </div>
      )}
      <details onToggle={(event) => setOpened(event.currentTarget.open)}>
        <summary className="cursor-pointer text-sm font-medium">
          Add it to a phone
        </summary>
        {opened && (
          <div className="mt-3 grid gap-4 sm:grid-cols-[10rem_1fr]">
            <QrCode
              value={writeLink({ ...account, issuer, name })}
              label="Setup code for an authenticator app"
              className="w-40 rounded-lg border border-border"
            />
            <div className="space-y-3">
              <TextField
                label="Website or company"
                value={issuer}
                onChange={setIssuer}
              />
              <TextField label="Account name" value={name} onChange={setName} />
              <p className="text-xs leading-relaxed text-muted">
                Key:{" "}
                <span className="font-mono break-words">
                  {spaceKey(account.key)}
                </span>
              </p>
            </div>
          </div>
        )}
      </details>
    </li>
  );
};

/** 2FA code generator: codes from a key, a setup link, a QR picture or a Google Authenticator export. */
const TotpGenerator = () => {
  const now = useNow();
  const hashing = useBrowserModule(loadHashing);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [algorithm, setAlgorithm] = useState<Algorithm>("SHA-1");
  const [digits, setDigits] = useState<(typeof DIGITS)[number]["value"]>("6");
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("30");
  /** Counts pictures, so a slow one can't replace a newer one. */
  const turn = useRef(0);

  const setup = useMemo(
    () => (text.trim() ? readSetup(text) : undefined),
    [text],
  );
  const isPlainKey = !/^\s*otpauth/i.test(text);
  const accounts = useMemo(
    () =>
      setup?.ok
        ? setup.value.map((account) =>
            isPlainKey
              ? {
                  ...account,
                  algorithm,
                  digits: Number(digits),
                  period: Number(period),
                }
              : account,
          )
        : [],
    [setup, isPlainKey, algorithm, digits, period],
  );

  /** Reads the setup link out of a picture of a QR code. */
  const readPicture = async (file: File) => {
    const mine = ++turn.current;
    setNote("Looking for a code…");
    let found: string | undefined;
    let problem = "No QR code found. Crop the picture close to the code.";
    try {
      found = await (await loadDecoder()).readImage(file);
      if (found && !/^otpauth/i.test(found))
        problem = "This QR code isn't for setting up two-step login.";
    } catch {
      problem = "This file couldn't be opened as a picture.";
    }
    if (mine !== turn.current) return;
    if (found && /^otpauth/i.test(found)) {
      setText(found);
      setNote("");
    } else setNote(problem);
  };

  useEffect(() => {
    /** Reads a picture pasted anywhere on the page. */
    const paste = (event: ClipboardEvent) => {
      const picture = [...(event.clipboardData?.files ?? [])].find((file) =>
        file.type.startsWith("image/"),
      );
      if (!picture) return;
      event.preventDefault();
      void readPicture(picture);
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-4">
        <KeyField
          label="Setup key or otpauth:// link"
          value={text}
          onChange={(value) => {
            turn.current++;
            setText(value);
            setNote("");
          }}
          rows={3}
          placeholder="e.g. JBSW Y3DP EHPK 3PXP"
          error={setup && !setup.ok ? setup.error : undefined}
          hint="The key stays on this page and is forgotten when you close it."
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              turn.current++;
              setText(spaceKey(toBase32(randomBytes(20))));
              setNote("");
            }}
          >
            <KeyRound aria-hidden="true" />
            New random key
          </Button>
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
        <FileDrop
          accept="image/*"
          title="Or drop a picture of the setup QR code"
          hint="Also reads the export code of Google Authenticator. You can paste a screenshot too."
          onFiles={([file]) => void readPicture(file)}
          className="py-6"
        />
        {note && (
          <p role="status" className="text-sm">
            {note}
          </p>
        )}
        {isPlainKey && (
          <details>
            <summary className="cursor-pointer text-sm font-medium">
              Settings for unusual keys
            </summary>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
              <InlineSelect
                label="Digits"
                value={digits}
                options={DIGITS}
                onChange={setDigits}
              />
              <InlineSelect
                label="New code every"
                value={period}
                options={PERIODS}
                onChange={setPeriod}
              />
              <InlineSelect
                label="Hash"
                value={algorithm}
                options={ALGORITHMS}
                onChange={setAlgorithm}
              />
            </div>
          </details>
        )}
      </div>

      <div className="min-w-0 space-y-4">
        {accounts.length > 0 && hashing ? (
          <>
            <ul className="space-y-4">
              {accounts.map((account, index) => (
                <AccountCard
                  key={`${index}-${writeLink(account)}`}
                  account={account}
                  mac={hashing.hmacBytes}
                  now={now}
                />
              ))}
            </ul>
            <p className="text-sm text-muted tabular-nums">
              Your device says it is{" "}
              {new Date(now * 1000).toLocaleTimeString("en-IN")}. If codes are
              rejected, set its clock to automatic.
            </p>
          </>
        ) : (
          <ResultEmpty>Codes appear here</ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default TotpGenerator;
