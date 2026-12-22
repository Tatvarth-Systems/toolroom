"use client";

import { useId, useRef, useState } from "react";
import { FileLock, LoaderCircle, Lock, LockOpen } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { downloadText } from "@/lib/download";
import { KeyField } from "@/tools/developer/_kit/key-field";
import type { Result } from "@/tools/developer/_kit/result";

import {
  EMPTY_PASSWORD,
  isConfirmed,
  NewPasswordFields,
} from "../_kit/new-password";
import { SecretField } from "../_kit/secret-field";
import { decryptText, encryptText } from "./logic";
import { writeOpener } from "./opener";

const MODES = [
  { value: "encrypt", label: "Encrypt" },
  { value: "decrypt", label: "Decrypt" },
] as const;

type Mode = (typeof MODES)[number]["value"];

/** The encrypted text, to copy or to save as a page that opens itself. */
const EncryptedResult = ({ encrypted }: { encrypted: string }) => {
  const [note, setNote] = useState("");
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <KeyField
          label="Encrypted text"
          value={encrypted}
          rows={6}
          readOnly
          hint="Send it by email or chat. Tell the other person the password another way, such as in a call."
        />
        <CopyButton value={encrypted} label="Copy encrypted text" />
      </div>
      <div className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4">
        <p className="font-semibold">Or send a page that opens itself</p>
        <p className="text-sm text-muted">
          The file holds the encrypted message and asks for the password. It
          opens in a browser on a computer, even offline, so the other person
          doesn&apos;t need this site.
        </p>
        <TextField
          label="Note above the password box (optional, not encrypted)"
          value={note}
          onChange={setNote}
          placeholder="e.g. Ravi, use the password I gave you on the phone"
        />
        <Button
          variant="secondary"
          onClick={() =>
            downloadText(
              writeOpener(encrypted, note),
              "encrypted-message.html",
              "text/html",
            )
          }
        >
          <FileLock aria-hidden="true" />
          Save as a web page
        </Button>
      </div>
    </div>
  );
};

/** Text encryption with a password, both ways on one page. */
const TextEncryption = () => {
  const id = useId();
  const [mode, setMode] = useState<Mode>("encrypt");
  const [message, setMessage] = useState("");
  const [chosen, setChosen] = useState(EMPTY_PASSWORD);
  const [pasted, setPasted] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result<string>>();
  /** Counts jobs, so a result that comes after a change is dropped. */
  const turn = useRef(0);

  const encrypting = mode === "encrypt";
  const ready = encrypting
    ? message !== "" && isConfirmed(chosen)
    : Boolean(pasted.trim() && password);

  /** Drops the result once what it was made from has changed. */
  const reset = () => {
    turn.current++;
    setBusy(false);
    setResult(undefined);
  };

  /** Encrypts or decrypts what is typed. */
  const run = async () => {
    const mine = ++turn.current;
    setBusy(true);
    setResult(undefined);
    const next = encrypting
      ? await encryptText(message, chosen.password)
      : await decryptText(pasted, password);
    if (mine !== turn.current) return;
    setBusy(false);
    setResult(next);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready && !busy) void run();
        }}
      >
        <SegmentedControl
          label="What to do"
          options={MODES}
          value={mode}
          onChange={(next) => {
            setMode(next);
            reset();
          }}
        />
        {encrypting ? (
          <>
            <Field id={id} label="Message">
              <Textarea
                id={id}
                value={message}
                rows={6}
                onChange={(event) => {
                  setMessage(event.target.value);
                  reset();
                }}
                placeholder="Type or paste what only the other person should read"
                // Some browsers send text to an online spelling service.
                spellCheck={false}
                autoComplete="off"
              />
            </Field>
            <NewPasswordFields
              value={chosen}
              onChange={(next) => {
                setChosen(next);
                reset();
              }}
            />
          </>
        ) : (
          <>
            <KeyField
              label="Encrypted text"
              value={pasted}
              onChange={(next) => {
                setPasted(next);
                reset();
              }}
              rows={6}
              placeholder="VFJFM…"
            />
            <SecretField
              label="Password"
              value={password}
              onChange={(next) => {
                setPassword(next);
                reset();
              }}
            />
          </>
        )}
        <Button type="submit" size="lg" disabled={!ready || busy}>
          {busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : encrypting ? (
            <Lock aria-hidden="true" />
          ) : (
            <LockOpen aria-hidden="true" />
          )}
          {encrypting ? "Encrypt message" : "Decrypt message"}
        </Button>
      </form>

      <div className="min-w-0" aria-live="polite">
        {!result ? (
          <ResultEmpty>
            {encrypting
              ? "The encrypted text appears here"
              : "The message appears here"}
          </ResultEmpty>
        ) : !result.ok ? (
          <p className="text-sm text-danger">{result.error}</p>
        ) : encrypting ? (
          <EncryptedResult encrypted={result.value} />
        ) : (
          <div className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4">
            <p className="text-sm text-muted">Message</p>
            <p
              data-testid="message"
              className="break-words whitespace-pre-wrap"
            >
              {result.value}
            </p>
            <CopyButton value={result.value} label="Copy message" />
          </div>
        )}
      </div>
    </div>
  );
};

export default TextEncryption;
