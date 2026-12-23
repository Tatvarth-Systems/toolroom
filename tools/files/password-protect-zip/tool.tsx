"use client";

import { useMemo, useState } from "react";
import { FileLock2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { useTask } from "@/tools/pdf/_kit/use-task";
import {
  EMPTY_PASSWORD,
  isConfirmed,
} from "@/tools/security/_kit/new-password";
import { SecretField } from "@/tools/security/_kit/secret-field";

import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { LockFields, type LockChoice } from "../_kit/lock-fields";
import { MadeFiles } from "../_kit/made-files";
import { NameField } from "../_kit/name-field";
import { Progress } from "../_kit/progress";
import { runJob } from "../_kit/run-job";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import type { MadeFile, PlacedFile } from "../_kit/types";
import { useFiles } from "../_kit/use-files";
import { suggestName, zipName } from "../_kit/zip-name";
import type { Lock } from "../_kit/zip-write";

type Work = {
  files: readonly PlacedFile[];
  name: string;
  lock: Lock;
  /** Password that a dropped ZIP has now. */
  current: string;
};

/** Whether the visitor dropped one ZIP, whose files then get the password. */
const isOneZip = (files: readonly PlacedFile[]): boolean =>
  files.length === 1 && /\.zip$/i.test(files[0].path);

/** Password Protect ZIP: packs files into a locked ZIP, or locks a ZIP that exists. */
const PasswordProtectZip = () => {
  const state = useFiles();
  const { files } = state;
  const [typed, setTyped] = useState("");
  const [current, setCurrent] = useState("");
  const [choice, setChoice] = useState<LockChoice>({
    password: EMPTY_PASSWORD,
    method: "aes",
    hideNames: false,
  });
  const { run, cancel, read } = useTask<Work, MadeFile>(
    ({ files: chosen, name, lock, current: now }, options) =>
      isOneZip(chosen)
        ? runJob(
            "rewrite",
            {
              source: { file: chosen[0].file, password: now || undefined },
              name,
              lock,
            },
            options,
          )
        : runJob("zip", { files: chosen, name, compress: true, lock }, options),
  );

  const oneZip = isOneZip(files);
  const suggested = `${suggestName(files)}-locked`;
  const ready = files.length > 0 && isConfirmed(choice.password);
  const input = useMemo<Work | null>(
    () =>
      ready
        ? {
            files,
            current,
            name: zipName(typed, suggested),
            lock: {
              password: choice.password.password,
              method: choice.method,
              hideNames: choice.hideNames,
            },
          }
        : null,
    [ready, files, current, typed, suggested, choice],
  );
  const { busy, progress, output, error } = read(input);

  /** Makes the locked ZIP and saves it. */
  const start = async () => {
    if (!input) return;
    const made = await run(input);
    if (made) downloadBlob(made.data, made.name);
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={state.add}
        title={
          state.empty
            ? "Drop files, folders or a ZIP here"
            : "Drop more to add them"
        }
        hint="They are locked on this device, not uploaded."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton onClick={() => state.add(sampleFiles())} />
        )}
      </FolderDrop>
      {!state.empty && (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy) void start();
          }}
        >
          <GatheredFiles state={state} />
          <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
            <LockFields value={choice} onChange={setChoice} />
            <div className="space-y-4">
              <NameField
                value={typed}
                placeholder={suggested}
                onChange={setTyped}
              />
              {oneZip && (
                <SecretField
                  label="Password it has now, if any"
                  value={current}
                  onChange={setCurrent}
                  hint="The files in this ZIP get the new password. They aren't packed twice."
                />
              )}
            </div>
          </div>
          {busy ? (
            <Progress
              label="Locking your files"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button type="submit" size="lg" disabled={!input}>
                <FileLock2 aria-hidden="true" />
                Create locked ZIP
              </Button>
              {!input && (
                <p className="text-sm text-muted">
                  {files.length
                    ? "Enter the password twice first."
                    : "Add a file first."}
                </p>
              )}
            </div>
          )}
          {error && <StatusLine error={error} />}
          {output && (
            <MadeFiles
              saved
              files={[output]}
              summary="Open it once with the password before you delete anything. A forgotten password can't be recovered."
            />
          )}
        </form>
      )}
    </div>
  );
};

export default PasswordProtectZip;
