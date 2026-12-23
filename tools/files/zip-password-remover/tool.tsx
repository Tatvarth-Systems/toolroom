"use client";

import { useMemo, useState } from "react";
import { LockOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { SecretField } from "@/tools/security/_kit/secret-field";

import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { MadeFiles } from "../_kit/made-files";
import { Progress } from "../_kit/progress";
import { runJob } from "../_kit/run-job";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";

const SAMPLE_PASSWORD = "goa2026";

/** ZIP Password Remover: saves ZIPs without the password that the visitor knows. */
const ZipPasswordRemover = () => {
  const state = useFiles();
  const { files } = state;
  const [password, setPassword] = useState("");
  const { run, cancel, read } = useJob("unlock");
  const input = useMemo(
    () =>
      files.length && password
        ? { files: files.map(({ file }) => file), password }
        : null,
    [files, password],
  );
  const { busy, progress, output, error } = read(input);

  /** Unlocks the ZIPs and saves the result when there is only one. */
  const start = async () => {
    if (!input) return;
    const result = await run(input);
    if (result?.made.length === 1)
      downloadBlob(result.made[0].data, result.made[0].name);
  };

  /** Makes a locked ZIP to try, with its password filled in. */
  const openSample = async () => {
    const made = await runJob("zip", {
      files: sampleFiles(),
      name: "goa-trip.zip",
      compress: true,
      lock: { password: SAMPLE_PASSWORD, method: "aes", hideNames: false },
    });
    state.add([{ path: made.name, file: new File([made.data], made.name) }]);
    setPassword(SAMPLE_PASSWORD);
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
        accept=".zip,application/zip"
        onFiles={state.add}
        title={
          state.empty
            ? "Drop locked ZIP files here"
            : "Drop more with the same password"
        }
        hint="Neither the files nor the password leave this device."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && <SampleButton onClick={() => void openSample()} />}
      </FolderDrop>
      {!state.empty && (
        <>
          <GatheredFiles state={state} />
          <div className="max-w-md">
            <SecretField
              label="Password"
              value={password}
              onChange={setPassword}
              hint="The one that opens the ZIP now. It can't be found out here."
            />
          </div>
          {busy ? (
            <Progress
              label="Removing the password"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button type="submit" size="lg" disabled={!input}>
              <LockOpen aria-hidden="true" />
              Remove password
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && output.failed.length > 0 && (
            <ul role="alert" className="space-y-1 text-sm">
              {output.failed.map(({ name, reason }, index) => (
                <li key={index}>
                  <span className="font-medium break-all">{name}:</span>{" "}
                  <span className="text-danger">{reason}</span>
                </li>
              ))}
            </ul>
          )}
          {output && output.made.length > 0 && (
            <MadeFiles
              files={output.made}
              saved={output.made.length === 1}
              summary="Anyone can open these copies. Your locked originals are unchanged."
            />
          )}
        </>
      )}
    </form>
  );
};

export default ZipPasswordRemover;
