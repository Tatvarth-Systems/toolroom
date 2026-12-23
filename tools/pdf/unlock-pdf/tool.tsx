"use client";

import { useMemo, useState } from "react";
import { KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import { SecretField } from "@/tools/security/_kit/secret-field";

import { FileList, makeUnique } from "../_kit/file-list";
import { outputName } from "../_kit/file-name";
import type { JobInput } from "../_kit/jobs";
import { PdfDrop } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { usePdfs, type PdfsState } from "../_kit/use-pdfs";

/** One box for the password that several files share. */
const SharedPassword = ({
  count,
  onSubmit,
}: {
  count: number;
  onSubmit: (password: string) => void;
}) => {
  const [password, setPassword] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (password) onSubmit(password);
      }}
      className="max-w-md space-y-3 rounded-lg border border-border p-4"
    >
      <SecretField
        label={`Do all ${count} files have the same password?`}
        value={password}
        onChange={setPassword}
        hint="Type it once here, or one by one in the list."
      />
      <Button type="submit" variant="secondary" disabled={!password}>
        <KeyRound aria-hidden="true" />
        Try it on all
      </Button>
    </form>
  );
};

/** Whether a file has something to take off. */
const isGuarded = ({ password, restricted }: OpenPdf): boolean =>
  Boolean(password) || restricted;

/** Says what is taken off a file. */
const describe = (pdf: OpenPdf): string => {
  if (!isGuarded(pdf)) return "It has no password and no limits.";
  if (!pdf.restricted) return "Its password will be taken off.";
  return pdf.password
    ? "Its password and its limits will be taken off."
    : "Its limits on printing, copying or changing will be taken off.";
};

/** Tries a password on every locked file. */
const unlockAll = (pdfs: PdfsState, password: string) => {
  for (const entry of pdfs.entries)
    if (entry.state === "locked") pdfs.unlock(entry.id, password);
};

/** Unlock PDF: saves files without the password and the limits that they had. */
const UnlockPdf = () => {
  const pdfs = usePdfs({ multiple: true, sample: "locked" });
  const { entries } = pdfs;
  const guarded = useMemo(
    () =>
      entries.flatMap((entry) =>
        entry.state === "open" && isGuarded(entry.pdf) ? [entry.pdf] : [],
      ),
    [entries],
  );
  const locked = entries.filter(({ state }) => state === "locked").length;
  const waiting = entries.find(
    ({ state }) => state !== "open" && state !== "failed",
  );
  const input = useMemo((): JobInput<"unlock"> | null => {
    if (!guarded.length || waiting) return null;
    const names = makeUnique(
      guarded.map(({ name }) => outputName(name, "unlocked")),
    );
    return {
      files: guarded.map(({ file, password }, index) => ({
        source: { file, password },
        name: names[index],
      })),
    };
  }, [guarded, waiting]);

  if (!entries.length)
    return <PdfDrop pdfs={pdfs} multiple title="Drop the locked PDFs here" />;
  return (
    <div className="space-y-4">
      {entries[0].isSample && (
        <p className="text-sm text-muted">
          The password of the sample is <strong>sample</strong>.
        </p>
      )}
      {locked > 1 && (
        <SharedPassword
          count={locked}
          onSubmit={(password) => unlockAll(pdfs, password)}
        />
      )}
      <FileList
        pdfs={pdfs}
        note={(pdf) => (
          <>
            <p className="text-muted">{describe(pdf)}</p>
            {pdf.signed && isGuarded(pdf) && (
              <p className="text-warning">
                Digitally signed. Unlocking it ends the signature.
              </p>
            )}
          </>
        )}
      />
      <RunBar
        job="unlock"
        input={input}
        label={guarded.length > 1 ? "Save unlocked PDFs" : "Save unlocked PDF"}
        busyLabel="Unlocking"
        zipName="unlocked-pdfs.zip"
        hint={
          waiting
            ? `${waiting.file.name} isn't ready yet.`
            : guarded.length
              ? `${pluralize(guarded.length, "file")} to unlock`
              : "None of these files is locked, so there is nothing to do."
        }
      />
    </div>
  );
};

export default UnlockPdf;
