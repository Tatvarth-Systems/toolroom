"use client";

import { useMemo, useState } from "react";
import { ArrowRightLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import {
  EMPTY_PASSWORD,
  isConfirmed,
  NewPasswordFields,
} from "@/tools/security/_kit/new-password";
import { SecretField } from "@/tools/security/_kit/secret-field";

import type { Target } from "./archive-write";
import { Failures } from "./failures";
import { FolderDrop } from "./folder-drop";
import { GatheredFiles } from "./gathered-files";
import { MadeFiles } from "./made-files";
import { Progress } from "./progress";
import { runJob } from "./run-job";
import { sampleFiles } from "./sample";
import { SampleButton } from "./sample-button";
import { useFiles } from "./use-files";
import { useJob } from "./use-job";
import { groupParts, missingParts } from "./volumes";

const TARGET_OPTIONS: readonly { value: Target; label: string }[] = [
  { value: "zip", label: "ZIP" },
  { value: "7z", label: "7z" },
  { value: "tar.gz", label: "TAR.GZ" },
];

/** What each kind is good for. */
const TARGET_HINTS: Record<Target, string> = {
  zip: "Opens on every computer and phone without extra software.",
  "7z": "Usually the smallest, but many devices need an app to open it.",
  "tar.gz": "The usual kind on Linux and servers.",
};

/** Converts archives to another kind, several at once. */
export const ConvertForm = ({
  what,
  choose = false,
}: {
  /** What to drop, e.g. "RAR files". */
  what: string;
  /** Lets the visitor choose the new kind; otherwise it is ZIP. */
  choose?: boolean;
}) => {
  const state = useFiles();
  const { files } = state;
  const [password, setPassword] = useState("");
  const [to, setTo] = useState<Target>("zip");
  const [lock, setLock] = useState(false);
  const [newPassword, setNewPassword] = useState(EMPTY_PASSWORD);
  const { run, cancel, read } = useJob("convert");

  const sets = useMemo(
    () => groupParts(files.map(({ file }) => file)),
    [files],
  );
  const problem = sets.map(missingParts).find(Boolean);
  const locks = lock && to !== "tar.gz";
  const input = useMemo(
    () =>
      sets.length && !problem && (!locks || isConfirmed(newPassword))
        ? {
            archives: sets.map(({ stem, files: parts }) => ({
              stem,
              files: parts,
            })),
            password: password || undefined,
            to,
            newPassword: locks ? newPassword.password : undefined,
          }
        : null,
    [sets, problem, password, to, locks, newPassword],
  );
  const { busy, progress, output, error } = read(input);

  /** Converts everything and saves the result when there is only one. */
  const start = async () => {
    if (!input) return;
    const result = await run(input);
    if (result?.made.length === 1)
      downloadBlob(result.made[0].data, result.made[0].name);
  };

  /** Makes a small 7z to try. */
  const addSample = async () => {
    const made = await runJob("packArchive", {
      files: sampleFiles(),
      name: "goa-trip.7z",
      to: "7z",
    });
    state.add([{ path: made.name, file: new File([made.data], made.name) }]);
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy) void start();
      }}
    >
      <FolderDrop
        folders={false}
        archives
        onFiles={state.add}
        title={state.empty ? `Drop ${what} here` : "Drop more to add them"}
        hint="They are converted on this device, not uploaded. Add all parts of an archive together."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && choose && (
          <SampleButton onClick={() => void addSample()} />
        )}
      </FolderDrop>
      {!state.empty && (
        <>
          <GatheredFiles state={state} />
          {problem && <StatusLine error={problem} />}
          <div className="grid items-start gap-5 md:grid-cols-2">
            {choose && (
              <div className="space-y-1.5">
                <p className="text-sm font-medium">Convert to</p>
                <SegmentedControl
                  label="Convert to"
                  options={TARGET_OPTIONS}
                  value={to}
                  onChange={setTo}
                />
                <p className="text-xs leading-relaxed text-muted">
                  {TARGET_HINTS[to]}
                </p>
              </div>
            )}
            <SecretField
              label="Password, if they are locked"
              value={password}
              onChange={setPassword}
              hint="Leave it empty for archives without a password."
            />
          </div>
          {to !== "tar.gz" && (
            <div className="max-w-md space-y-3">
              <Checkbox
                label={`Put a password on the new ${to === "zip" ? "ZIP" : "7z"}`}
                checked={lock}
                onChange={() => setLock(!lock)}
              />
              {lock ? (
                <NewPasswordFields
                  value={newPassword}
                  onChange={setNewPassword}
                />
              ) : (
                password && (
                  <p className="text-xs leading-relaxed text-warning">
                    The new files won&apos;t have a password.
                  </p>
                )
              )}
            </div>
          )}
          {busy ? (
            <Progress
              label={`Converting ${pluralize(sets.length, "archive")}`}
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button type="submit" size="lg" disabled={!input}>
              <ArrowRightLeft aria-hidden="true" />
              Convert {pluralize(sets.length, "archive")}
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && <Failures items={output.failed} />}
          {output && output.made.length > 0 && (
            <MadeFiles
              files={output.made}
              saved={output.made.length === 1}
              summary="Your original archives are unchanged."
            />
          )}
        </>
      )}
    </form>
  );
};
