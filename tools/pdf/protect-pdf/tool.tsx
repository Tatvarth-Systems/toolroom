"use client";

import { useMemo, useState } from "react";
import { TriangleAlert } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect } from "@/tools/data/_table/controls";
import {
  EMPTY_PASSWORD,
  isConfirmed,
  NewPasswordFields,
} from "@/tools/security/_kit/new-password";
import { SecretField } from "@/tools/security/_kit/secret-field";

import { ChoiceCards } from "../_kit/choice-cards";
import { FileList, makeUnique } from "../_kit/file-list";
import { outputName } from "../_kit/file-name";
import type { JobInput } from "../_kit/jobs";
import { PdfDrop } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import { usePdfs } from "../_kit/use-pdfs";
import { checkPassword, isFree, USUAL_LIMITS, type Limits } from "./limits";

const WAYS = [
  {
    value: "open",
    label: "Ask for a password to open",
    hint: "The content is encrypted. Without the password nobody can read it.",
  },
  {
    value: "limit",
    label: "Only limit what people may do",
    hint: "Anyone can open and read it. Programs are asked not to print, copy or change it.",
  },
] as const;

type Way = (typeof WAYS)[number]["value"];

const PRINTING = [
  { value: "high", label: "allowed" },
  { value: "low", label: "only in low quality" },
  { value: "none", label: "not allowed" },
] as const satisfies readonly { value: Limits["printing"]; label: string }[];

const RIGHTS = [
  { key: "copying", label: "Copy text and pictures" },
  { key: "changing", label: "Change, add or take out pages" },
  { key: "commenting", label: "Add comments" },
  { key: "filling", label: "Fill in form fields" },
] as const;

/** Lets the author choose what others may do. */
const LimitFields = ({
  limits,
  onChange,
}: {
  limits: Limits;
  onChange: (limits: Limits) => void;
}) => (
  <fieldset className="space-y-3">
    <legend className="mb-2 text-sm font-medium">What people may do</legend>
    <InlineSelect
      label="Printing is"
      value={limits.printing}
      options={PRINTING}
      onChange={(printing) => onChange({ ...limits, printing })}
    />
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {RIGHTS.map(({ key, label }) => (
        <Checkbox
          key={key}
          label={label}
          checked={limits[key]}
          onChange={(event) =>
            onChange({ ...limits, [key]: event.target.checked })
          }
        />
      ))}
    </div>
    {limits.commenting && !limits.filling && (
      <p className="text-sm text-muted">
        In PDF, the right to add comments includes filling in fields. Untick it
        too, or this limit has no effect.
      </p>
    )}
  </fieldset>
);

/** Protect PDF: encrypts files with a password, or limits printing, copying and changing. */
const ProtectPdf = () => {
  const pdfs = usePdfs({ multiple: true, sample: "agreement" });
  const { entries } = pdfs;
  const [way, setWay] = useState<Way>("open");
  const [value, setValue] = useState(EMPTY_PASSWORD);
  const [owner, setOwner] = useState("");
  const [hasLimits, setHasLimits] = useState(false);
  const [limits, setLimits] = useState(USUAL_LIMITS);

  const opened = useMemo(
    () =>
      entries.flatMap((entry) => (entry.state === "open" ? [entry.pdf] : [])),
    [entries],
  );
  const waiting = entries.find(
    ({ state }) => state !== "open" && state !== "failed",
  );
  const asks = way === "open";
  const isLimited = !asks || hasLimits;
  const { password } = value;
  const [checked, checkedOwner] = [
    checkPassword(password),
    checkPassword(owner),
  ];
  const isSame =
    asks &&
    isLimited &&
    owner !== "" &&
    owner.normalize("NFKC") === password.normalize("NFKC");
  /** Says what is still missing, or nothing when the button can be pressed. */
  const missing = !opened.length
    ? "Add a file first."
    : waiting
      ? `${waiting.file.name} isn't ready yet.`
      : asks && !password
        ? "Type a password first."
        : asks && !isConfirmed(value)
          ? "Type the password a second time."
          : (asks && checked.error) || (isLimited && checkedOwner.error)
            ? "The password is too long."
            : isSame
              ? "Choose another password for lifting the limits."
              : isLimited && isFree(limits)
                ? "Everything is allowed, so there is nothing to limit."
                : "";

  const input = useMemo((): JobInput<"protect"> | null => {
    if (missing) return null;
    const names = makeUnique(
      opened.map(({ name }) => outputName(name, "protected")),
    );
    return {
      files: opened.map(({ file, password: old }, index) => ({
        source: { file, password: old },
        name: names[index],
      })),
      password: asks ? password : undefined,
      owner: isLimited ? owner : undefined,
      limits: isLimited ? limits : undefined,
    };
  }, [missing, opened, asks, password, isLimited, owner, limits]);

  if (!entries.length)
    return <PdfDrop pdfs={pdfs} multiple title="Drop the PDFs to protect" />;
  return (
    <div className="space-y-5">
      <FileList
        pdfs={pdfs}
        note={(pdf) =>
          (pdf.password || pdf.signed) && (
            <p className="text-warning">
              {pdf.signed
                ? "Digitally signed. Protecting it ends the signature."
                : "Its old password is replaced by the new one."}
            </p>
          )
        }
      >
        <p className="text-sm text-muted">
          All files in the list get the same password.
        </p>
      </FileList>
      <ChoiceCards
        label="How to protect it"
        value={way}
        options={WAYS}
        onChange={setWay}
      />
      {asks && (
        <div className="max-w-md space-y-3">
          <NewPasswordFields value={value} onChange={setValue} />
          {checked.error ? (
            <p className="text-sm text-danger">{checked.error}</p>
          ) : (
            checked.note && (
              <p className="text-sm text-warning">{checked.note}</p>
            )
          )}
          <p className="flex items-start gap-1.5 text-sm text-muted">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            Keep the password somewhere. Nobody can open the file without it,
            and we can&apos;t reset it.
          </p>
        </div>
      )}
      {asks && (
        <Checkbox
          label="Also limit printing, copying and changing"
          checked={hasLimits}
          onChange={(event) => setHasLimits(event.target.checked)}
        />
      )}
      {isLimited && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <LimitFields limits={limits} onChange={setLimits} />
          <div className="max-w-md">
            <SecretField
              label="Password to lift the limits (optional)"
              value={owner}
              onChange={setOwner}
              error={
                isSame
                  ? "Use another password here, or everyone who opens the file can lift the limits."
                  : checkedOwner.error
              }
              hint="Acrobat and similar programs ask for it before they change the limits. If you leave it empty, a random one is used that nobody knows."
            />
          </div>
          <p className="text-sm text-muted">
            Limits are a request. Common PDF programs follow them, but others
            ignore them, and nobody can stop a screenshot. To keep people from
            reading a file, ask for a password to open it.
          </p>
        </div>
      )}
      <RunBar
        job="protect"
        input={input}
        label={opened.length > 1 ? "Protect PDFs" : "Protect PDF"}
        busyLabel="Encrypting"
        zipName="protected-pdfs.zip"
        hint={missing || "Uses AES with 256 bits."}
        summary={() =>
          asks
            ? "Tested: it opens with your password."
            : "It opens without a password, with the limits you chose."
        }
      />
    </div>
  );
};

export default ProtectPdf;
