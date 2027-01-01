"use client";

import { useDeferredValue, useMemo } from "react";
import { Dices } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";
import { randomString } from "@/tools/developer/_kit/random";

import { SecretField } from "./secret-field";
import { StrengthMeter } from "./strength-meter";
import { useEarlyStrength } from "./use-early-strength";

/** Letters and digits that can't be mistaken for each other when read aloud or copied by hand. */
const LETTERS = [..."abcdefghjkmnpqrstuvwxyz23456789"];
const NO_WORDS: readonly string[] = [];

/** Loads the strength checker in the browser only. */
const loadStrength = () => (import.meta.env.SSR ? null : import("./strength"));
/** Loads nothing while the box is empty. */
const loadNothing = () => null;

export type NewPassword = { password: string; repeated: string };

export const EMPTY_PASSWORD: NewPassword = { password: "", repeated: "" };

/** Makes a random password in groups that are easy to read out, with about 99 bits. */
const suggest = (): string =>
  Array.from({ length: 4 }, () => randomString(LETTERS, 5)).join("-");

/** Returns whether a new password is filled in and typed the same way twice. */
export const isConfirmed = ({ password, repeated }: NewPassword): boolean =>
  password !== "" && password === repeated;

/** Asks for a new password twice, since a typing mistake would lock the data for good, and rates it. */
export const NewPasswordFields = ({
  value,
  onChange,
}: {
  value: NewPassword;
  onChange: (value: NewPassword) => void;
}) => {
  const { password, repeated } = value;
  const typed = useDeferredValue(password);
  useEarlyStrength();
  const checker = useBrowserModule(password ? loadStrength : loadNothing);
  const strength = useMemo(
    () => (typed ? checker?.checkStrength(typed, NO_WORDS) : undefined),
    [checker, typed],
  );

  return (
    <div className="space-y-4">
      <SecretField
        label="Password"
        value={password}
        onChange={(next) => onChange({ password: next, repeated })}
      />
      {strength && (
        <StrengthMeter
          level={strength.level}
          note={
            strength.level < 3
              ? "use a longer one, since anyone who gets the result can keep guessing"
              : undefined
          }
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const next = suggest();
            onChange({ password: next, repeated: next });
          }}
        >
          <Dices aria-hidden="true" />
          Suggest a password
        </Button>
        {password && <CopyButton value={password} label="Copy password" />}
      </div>
      <SecretField
        label="Password again"
        value={repeated}
        onChange={(next) => onChange({ password, repeated: next })}
        error={
          repeated && !password.startsWith(repeated)
            ? "The two passwords are different."
            : undefined
        }
      />
    </div>
  );
};
