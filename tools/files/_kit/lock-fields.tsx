"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  NewPasswordFields,
  type NewPassword,
} from "@/tools/security/_kit/new-password";

import type { Lock } from "./zip-write";

const METHODS = [
  { value: "aes", label: "Strong (AES-256)" },
  { value: "old", label: "Old (ZipCrypto)" },
] as const;

export type LockChoice = {
  password: NewPassword;
  method: Lock["method"];
  hideNames: boolean;
};

/** Asks for the password of a new ZIP and how it is locked. */
export const LockFields = ({
  value,
  onChange,
}: {
  value: LockChoice;
  onChange: (value: LockChoice) => void;
}) => (
  <div className="space-y-4">
    <NewPasswordFields
      value={value.password}
      onChange={(password) => onChange({ ...value, password })}
    />
    <div className="space-y-1.5">
      <p className="text-sm font-medium">Kind of lock</p>
      <SegmentedControl
        label="Kind of lock"
        options={METHODS}
        value={value.method}
        onChange={(method) => onChange({ ...value, method })}
      />
      <p className="text-xs leading-relaxed text-muted">
        {value.method === "aes"
          ? "The right choice for anything private. On Windows, the other person needs a free program such as 7-Zip to open it."
          : "Weak: with the right tools it can be broken without knowing the password. Use it only when the other person's software can't open the strong kind."}
      </p>
      {value.method === "old" &&
        /[^\u0020-\u007e]/.test(value.password.password) && (
          <p className="text-xs leading-relaxed text-warning">
            Use only English letters, digits and signs with this lock. Programs
            read other letters differently, so the password may be refused.
          </p>
        )}
    </div>
    <div className="space-y-1">
      <Checkbox
        label="Hide the file names too"
        checked={value.hideNames}
        onChange={() => onChange({ ...value, hideNames: !value.hideNames })}
      />
      <p className="text-xs leading-relaxed text-muted">
        {value.hideNames
          ? "Your files go into a ZIP inside the locked ZIP. Gmail refuses such attachments, so share it by a cloud link."
          : "Without this, anyone can see the names of the files, but not open them."}
      </p>
    </div>
  </div>
);
