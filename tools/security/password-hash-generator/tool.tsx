"use client";

import { useState } from "react";
import { CircleCheck, CircleX, Hash, LoaderCircle } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { KeyField } from "@/tools/developer/_kit/key-field";

import { isCutByBcrypt, type HashReport } from "../_kit/password-hash-types";
import { SecretField } from "../_kit/secret-field";
import { useHashJob } from "../_kit/use-hash-job";
import {
  CHOICES,
  DEFAULT_CHOICE,
  describeTime,
  settingsFor,
  type Method,
} from "./logic";

const MODES = [
  { value: "create", label: "Create a hash" },
  { value: "check", label: "Check a password" },
] as const;

const METHODS = [
  { value: "bcrypt", label: "bcrypt" },
  { value: "argon2id", label: "Argon2id" },
  { value: "scrypt", label: "scrypt" },
] as const satisfies readonly { value: Method; label: string }[];

/** Shows a new hash, or whether a password fits a hash. */
const ReportView = ({ report }: { report: HashReport }) => {
  if (report.kind === "created")
    return (
      <div
        role="status"
        className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
      >
        <p className="text-sm text-muted">Hash</p>
        <p data-testid="hash" className="font-mono text-sm break-all">
          {report.hashes[0]}
        </p>
        <CopyButton value={report.hashes[0]} label="Copy hash" />
        <p className="text-sm text-muted">
          Made in {describeTime(report.milliseconds)} on this device. A server
          with native code is usually faster, so measure there before you raise
          the settings.
        </p>
      </div>
    );
  if (report.error)
    return (
      <p role="alert" className="text-sm text-danger">
        {report.error}
      </p>
    );
  return (
    <div
      role="status"
      className="space-y-2 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
    >
      <p
        className={`flex items-center gap-2 text-lg font-semibold ${report.match ? "text-success" : "text-danger"}`}
      >
        {report.match ? (
          <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
        ) : (
          <CircleX className="size-5 shrink-0" aria-hidden="true" />
        )}
        {report.match
          ? "The password fits this hash"
          : "The password doesn't fit this hash"}
      </p>
      <p className="text-sm text-muted">
        {report.method}. {report.details}.
      </p>
    </div>
  );
};

/** Password hash generator and checker for bcrypt, Argon2id and scrypt. */
const PasswordHashGenerator = () => {
  const [mode, setMode] = useState<"create" | "check">("create");
  const [password, setPassword] = useState("");
  const [method, setMethod] = useState<Method>("bcrypt");
  const [choice, setChoice] = useState(DEFAULT_CHOICE.bcrypt);
  const [hash, setHash] = useState("");
  const { busy, failed, report, run, clear } = useHashJob();

  const creating = mode === "create";
  const ready = creating ? password !== "" : Boolean(password && hash.trim());

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!ready) return;
          run(
            creating
              ? {
                  kind: "create",
                  passwords: [password],
                  settings: settingsFor(method, choice),
                }
              : { kind: "check", password, hash },
          );
        }}
      >
        <SegmentedControl
          label="What to do"
          options={MODES}
          value={mode}
          onChange={(next) => {
            setMode(next);
            clear();
          }}
        />
        <SecretField
          label="Password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            clear();
          }}
        />
        {creating ? (
          <>
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Method</p>
              <SegmentedControl
                label="Method"
                options={METHODS}
                value={method}
                onChange={(next) => {
                  setMethod(next);
                  setChoice(DEFAULT_CHOICE[next]);
                  clear();
                }}
              />
            </div>
            <SelectField
              label="Settings"
              value={choice}
              options={CHOICES[method]}
              onChange={(next) => {
                setChoice(next);
                clear();
              }}
            />
            {method === "bcrypt" && isCutByBcrypt(password) && (
              <p className="text-sm text-warning">
                bcrypt reads only the first 72 bytes and ignores the rest of
                this password. Use Argon2id, or limit the length in your app.
              </p>
            )}
          </>
        ) : (
          <KeyField
            label="Hash"
            value={hash}
            onChange={(value) => {
              setHash(value);
              clear();
            }}
            rows={3}
            placeholder="$2b$12$… or $argon2id$v=19$…"
            hint="Reads bcrypt, Argon2, scrypt, SHA-crypt, Apache MD5 and {SHA} entries."
          />
        )}
        <Button type="submit" size="lg" disabled={!ready || busy}>
          {busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Hash aria-hidden="true" />
          )}
          {busy ? "Working…" : creating ? "Create hash" : "Check password"}
        </Button>
      </form>

      <div className="min-w-0">
        {report ? (
          <ReportView report={report} />
        ) : failed ? (
          <p role="alert" className="text-sm text-danger">
            This didn&apos;t work. Your device may be short of memory; try
            settings that need less.
          </p>
        ) : (
          <ResultEmpty>
            {busy
              ? "This is slow on purpose…"
              : creating
                ? "The hash appears here"
                : "The answer appears here"}
          </ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default PasswordHashGenerator;
