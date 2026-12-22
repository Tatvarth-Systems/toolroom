"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eraser, Lock, LockOpen, Square } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes } from "@/tools/data/_table/format";

import { readHeader } from "../_kit/encryption";
import {
  EMPTY_PASSWORD,
  isConfirmed,
  NewPasswordFields,
} from "../_kit/new-password";
import { SecretField } from "../_kit/secret-field";
import { decryptFile, encryptFile, type NamedBlob } from "./logic";

const MODES = [
  { value: "encrypt", label: "Encrypt files" },
  { value: "decrypt", label: "Decrypt files" },
] as const;

type Mode = (typeof MODES)[number]["value"];

type Entry = {
  id: number;
  file: File;
  /** Bytes finished, while the file is being worked on. */
  done?: number;
  result?: NamedBlob;
  error?: string;
};

/** One file with its progress, its result to save, or what went wrong. */
const FileRow = ({ entry }: { entry: Entry }) => {
  const { file, done, result, error } = entry;
  const percent =
    done === undefined || !file.size
      ? 0
      : Math.min(100, Math.floor((done / file.size) * 100));
  return (
    <li className="space-y-2 rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-sm">
          <span className="font-medium break-all">
            {result?.name ?? file.name}
          </span>{" "}
          <span className="text-muted">
            · {formatBytes(result?.data.size ?? file.size)}
          </span>
        </p>
        {result && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => downloadBlob(result.data, result.name)}
          >
            <Download aria-hidden="true" />
            Save
          </Button>
        )}
      </div>
      {done !== undefined && (
        <div className="flex items-center gap-3 text-xs text-muted tabular-nums">
          <div
            role="progressbar"
            aria-label={`Working on ${file.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-border-strong"
          >
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${percent}%` }}
            />
          </div>
          {percent}%
        </div>
      )}
      {error && <p className="text-sm text-danger">{error}</p>}
    </li>
  );
};

/** File encryption with a password for files of any type, both ways on one page. */
const FileEncryption = () => {
  const [mode, setMode] = useState<Mode>("encrypt");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [chosen, setChosen] = useState(EMPTY_PASSWORD);
  const [password, setPassword] = useState("");
  const [hideNames, setHideNames] = useState(false);
  const [busy, setBusy] = useState(false);
  const job = useRef<AbortController | null>(null);
  const nextId = useRef(0);

  const encrypting = mode === "encrypt";
  const waiting = entries.filter(({ result }) => !result);
  const finished = entries.flatMap(({ result }) => (result ? [result] : []));
  const ready =
    waiting.length > 0 && (encrypting ? isConfirmed(chosen) : password !== "");

  // Stops working when the visitor leaves the page.
  useEffect(() => () => job.current?.abort(), []);

  /** Forgets results and messages, for example because the password changed. */
  const reset = () => {
    job.current?.abort();
    setBusy(false);
    setEntries((current) => current.map(({ id, file }) => ({ id, file })));
  };

  /** Adds files, and switches to decrypting when the first ones are all encrypted. */
  const add = async (files: File[]) => {
    const encrypted = await Promise.all(
      files.map((file) =>
        readHeader(file).then(
          (header) => header !== undefined,
          () => false,
        ),
      ),
    );
    if (!entries.length)
      setMode(encrypted.every(Boolean) ? "decrypt" : "encrypt");
    setEntries((current) => [
      ...current,
      ...files.map((file) => ({ id: nextId.current++, file })),
    ]);
  };

  /** Works through the files that aren't finished, one after another. */
  const run = async () => {
    const controller = new AbortController();
    job.current = controller;
    setBusy(true);
    let number = finished.length;
    for (const { id, file } of waiting) {
      /** Changes this file's entry unless the job was stopped. */
      const update = (change: Partial<Entry>) => {
        if (!controller.signal.aborted)
          setEntries((current) =>
            current.map((item) =>
              item.id === id ? { ...item, ...change } : item,
            ),
          );
      };
      update({ done: 0, error: undefined });
      number++;
      const options = {
        signal: controller.signal,
        onProgress: (done: number) => update({ done }),
      };
      const outcome = encrypting
        ? await encryptFile(
            { name: file.name, data: file },
            chosen.password,
            hideNames ? `file-${number}` : undefined,
            options,
          )
        : await decryptFile(file, password, options);
      if (controller.signal.aborted) return;
      update({
        done: undefined,
        ...(outcome.ok ? { result: outcome.value } : { error: outcome.error }),
      });
    }
    setBusy(false);
  };

  /** Stops the job; finished files stay. */
  const stop = () => {
    job.current?.abort();
    setBusy(false);
    setEntries((current) =>
      current.map((entry) => ({ ...entry, done: undefined })),
    );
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
        <FileDrop
          accept=""
          multiple
          onFiles={(files) => void add(files)}
          title={
            encrypting ? "Drop files to encrypt" : "Drop encrypted files here"
          }
          hint={
            encrypting
              ? "Any type. Files are encrypted on this device, not uploaded."
              : "Files that end in .encrypted, made with this tool."
          }
          className="py-6"
        />
        {encrypting ? (
          <>
            <NewPasswordFields
              value={chosen}
              onChange={(next) => {
                setChosen(next);
                reset();
              }}
            />
            <Checkbox
              label="Hide the file names too"
              checked={hideNames}
              onChange={() => {
                setHideNames(!hideNames);
                reset();
              }}
            />
          </>
        ) : (
          <SecretField
            label="Password"
            value={password}
            onChange={(next) => {
              setPassword(next);
              reset();
            }}
          />
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="lg" disabled={!ready || busy}>
            {encrypting ? (
              <Lock aria-hidden="true" />
            ) : (
              <LockOpen aria-hidden="true" />
            )}
            {encrypting ? "Encrypt" : "Decrypt"}
          </Button>
          {busy && (
            <Button variant="secondary" size="lg" onClick={stop}>
              <Square aria-hidden="true" />
              Stop
            </Button>
          )}
        </div>
      </form>

      <div className="min-w-0 space-y-4">
        {entries.length > 0 ? (
          <>
            <ul className="space-y-3" aria-live="polite">
              {entries.map((entry) => (
                <FileRow key={entry.id} entry={entry} />
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              {finished.length > 1 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    finished.forEach(({ data, name }) =>
                      downloadBlob(data, name),
                    )
                  }
                >
                  <Download aria-hidden="true" />
                  Save all {finished.length}
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  job.current?.abort();
                  setBusy(false);
                  setEntries([]);
                }}
              >
                <Eraser aria-hidden="true" />
                Clear files
              </Button>
            </div>
            {encrypting && finished.length > 0 && (
              <p className="text-sm text-muted">
                Before you delete an original, decrypt the saved copy once.
                Without the password, nobody can open it, and it can&apos;t be
                reset.
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>Your files appear here</ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default FileEncryption;
